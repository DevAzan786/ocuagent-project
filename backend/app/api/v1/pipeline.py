import asyncio
import json
import uuid

from fastapi import APIRouter, Depends, Request, status
from fastapi.responses import StreamingResponse
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import AppException, NotFoundException
from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import AsyncSessionLocal, get_db
from app.models.entities import AgentTask, AnalysisRun, Encounter, StageRun
from app.modules.workflows.pipeline_runner import (
    create_analysis_pipeline,
    execute_pipeline_worker,
)
from app.schemas.pipeline import (
    AnalysisRunResponse,
    PipelineAgentStepDto,
    StartAnalysisResponse,
)

router = APIRouter(tags=["Pipeline"])


@router.post(
    "/encounters/{id}/analysis",
    response_model=StartAnalysisResponse,
    status_code=status.HTTP_202_ACCEPTED,
)
async def start_encounter_analysis(
    id: uuid.UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await db.execute(
        update(Encounter)
        .where(Encounter.id == id, Encounter.tenant_id == user.tenant_id)
        .values(version=Encounter.version)
    )
    res = await db.execute(
        select(Encounter).where(
            Encounter.tenant_id == user.tenant_id,
            Encounter.id == id,
        )
    )
    encounter = res.scalar_one_or_none()
    if not encounter:
        raise NotFoundException("Encounter", str(id))
    if encounter.status == "approved":
        raise AppException(409, "ENCOUNTER_APPROVED", "Approved encounter cannot be analysed again")
    active = await db.scalar(
        select(AnalysisRun.id)
        .where(
            AnalysisRun.encounter_id == id,
            AnalysisRun.status.in_(["queued", "running", "waiting_for_input"]),
        )
        .limit(1)
    )
    if active:
        raise AppException(
            409, "ANALYSIS_ACTIVE", "An analysis is already active for this encounter"
        )
    active_agent = await db.scalar(
        select(AgentTask.id)
        .where(AgentTask.encounter_id == id, AgentTask.status.in_(["running", "waiting_for_input"]))
        .limit(1)
    )
    if active_agent:
        raise AppException(409, "AGENT_ACTIVE", "Resume the active web agent task")

    run = await create_analysis_pipeline(db, user.tenant_id, id, user.user_id)
    encounter.status = "processing"
    await db.commit()

    # Trigger async execution with injected session factory
    session_factory = getattr(request.app.state, "session_factory", AsyncSessionLocal)
    task = asyncio.create_task(
        execute_pipeline_worker(session_factory, run.id, delay_per_stage_seconds=0.03)
    )
    request.app.state.background_tasks.add(task)
    task.add_done_callback(request.app.state.background_tasks.discard)

    return StartAnalysisResponse(
        run_id=run.id,
        status="queued",
        message="Analysis pipeline queued and outbox dispatched.",
    )


@router.get("/encounters/{id}/analysis", response_model=AnalysisRunResponse)
async def get_encounter_analysis(
    id: uuid.UUID,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(AnalysisRun)
        .where(
            AnalysisRun.tenant_id == user.tenant_id,
            AnalysisRun.encounter_id == id,
        )
        .order_by(AnalysisRun.created_at.desc())
        .limit(1)
    )
    run = res.scalar_one_or_none()
    if not run:
        raise NotFoundException("AnalysisRun", str(id))

    stages_res = await db.execute(
        select(StageRun).where(StageRun.run_id == run.id).order_by(StageRun.order.asc())
    )
    stages = list(stages_res.scalars().all())

    completed_count = sum(1 for s in stages if s.status == "completed")
    total_stages = len(stages) or 6
    progress_percent = int((completed_count / total_stages) * 100)
    estimated_seconds = max(0, (total_stages - completed_count) * 2)

    return AnalysisRunResponse(
        agent_task_id=next(
            (s.output_payload.get("agent_task_id") for s in stages if s.output_payload), None
        ),
        run_id=run.id,
        encounter_id=run.encounter_id,
        status=run.status,
        progress_percent=progress_percent,
        completed_count=completed_count,
        estimated_seconds_remaining=estimated_seconds,
        steps=[
            PipelineAgentStepDto(
                id=s.stage_id,
                name=s.stage_name,
                description=s.description,
                status=s.status,
                activeMessage=s.active_message,
                executionTime=s.execution_time,
                order=s.order,
            )
            for s in stages
        ],
    )


@router.get("/encounters/{id}/events")
async def stream_encounter_events(
    id: uuid.UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Server-Sent Events (SSE) endpoint delivering real-time pipeline execution progress."""
    # Verify encounter exists and belongs to current tenant
    enc_res = await db.execute(
        select(Encounter).where(
            Encounter.tenant_id == user.tenant_id,
            Encounter.id == id,
        )
    )
    if not enc_res.scalar_one_or_none():
        raise NotFoundException("Encounter", str(id))

    async def event_generator():
        last_progress = -1
        iterations = 0
        max_idle_iterations = 600  # 60s max idle/timeout
        while iterations < max_idle_iterations:
            iterations += 1
            if await request.is_disconnected():
                break

            async with getattr(
                request.app.state, "session_factory", AsyncSessionLocal
            )() as session:
                res = await session.execute(
                    select(AnalysisRun)
                    .where(
                        AnalysisRun.tenant_id == user.tenant_id,
                        AnalysisRun.encounter_id == id,
                    )
                    .order_by(AnalysisRun.created_at.desc())
                    .limit(1)
                )
                run = res.scalar_one_or_none()
                if run:
                    stages_res = await session.execute(
                        select(StageRun)
                        .where(StageRun.run_id == run.id)
                        .order_by(StageRun.order.asc())
                    )
                    stages = list(stages_res.scalars().all())
                    completed = sum(1 for s in stages if s.status == "completed")
                    percent = int((completed / max(1, len(stages))) * 100)

                    if percent != last_progress:
                        last_progress = percent
                        payload = {
                            "run_id": str(run.id),
                            "status": run.status,
                            "progress_percent": percent,
                            "completed_count": completed,
                            "current_stage": run.current_stage,
                        }
                        yield f"data: {json.dumps(payload)}\n\n"

                    if run.status in ["completed", "failed", "waiting_for_input"]:
                        yield f"event: complete\ndata: {json.dumps({'status': run.status})}\n\n"
                        break

            await asyncio.sleep(0.1)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )

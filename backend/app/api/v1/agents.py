import uuid

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import AppException, ForbiddenException, NotFoundException
from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_db
from app.models.entities import AgentTask, AnalysisRun, Encounter, StageRun
from app.modules.workflows.agent import advance
from app.modules.workflows.clinical_tools import encounter_for

router = APIRouter(prefix="/web", tags=["Web clinical agent"])


class TaskRequest(BaseModel):
    goal: str = Field(
        default="Prepare the encounter for ophthalmologist review.", min_length=1, max_length=2000
    )


class ResumeRequest(BaseModel):
    answer: str = Field(min_length=1, max_length=2000)


def staff_agent(user):
    if user.role.value not in {"RECEPTION", "OPHTHALMOLOGIST"}:
        raise ForbiddenException("Clinical staff access required.")


def present(task):
    return {
        "id": str(task.id),
        "encounter_id": str(task.encounter_id),
        "status": task.status,
        "result": task.result,
        "trace": task.trace,
    }


@router.post("/encounters/{id}/agent")
async def start(
    id: uuid.UUID,
    req: TaskRequest,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    staff_agent(user)
    await db.execute(
        update(Encounter)
        .where(Encounter.id == id, Encounter.tenant_id == user.tenant_id)
        .values(version=Encounter.version)
    )
    encounter = await encounter_for(db, user.tenant_id, id)
    if encounter.status == "approved":
        raise AppException(409, "ENCOUNTER_APPROVED", "Approved encounter cannot be rewritten")
    existing = await db.scalar(
        select(AgentTask)
        .where(
            AgentTask.encounter_id == id,
            AgentTask.tenant_id == user.tenant_id,
            AgentTask.status.in_(["running", "waiting_for_input"]),
        )
        .limit(1)
    )
    if existing:
        raise AppException(409, "AGENT_ACTIVE", "Resume the existing task before starting another")
    pipeline = await db.scalar(
        select(AnalysisRun.id)
        .where(
            AnalysisRun.encounter_id == id,
            AnalysisRun.status.in_(["queued", "running", "waiting_for_input"]),
        )
        .limit(1)
    )
    if pipeline:
        raise AppException(409, "ANALYSIS_ACTIVE", "An analysis pipeline is already active")
    task = AgentTask(
        id=uuid.uuid4(),
        tenant_id=user.tenant_id,
        encounter_id=id,
        actor_id=user.user_id,
        goal=req.goal,
        trace=[],
        result={},
        status="running",
    )
    db.add(task)
    await db.commit()
    return present(await advance(db, task))


async def owned_task(db, user, id):
    staff_agent(user)
    task = await db.scalar(
        select(AgentTask).where(AgentTask.id == id, AgentTask.tenant_id == user.tenant_id)
    )
    if not task:
        raise NotFoundException("Agent task", str(id))
    return task


@router.get("/agent-tasks/{id}")
async def inspect(
    id: uuid.UUID,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return present(await owned_task(db, user, id))


@router.post("/agent-tasks/{id}/resume")
async def resume(
    id: uuid.UUID,
    req: ResumeRequest,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    task = await owned_task(db, user, id)
    changed = await db.execute(
        update(AgentTask)
        .where(AgentTask.id == id, AgentTask.status == "waiting_for_input")
        .values(status="running")
    )
    if changed.rowcount != 1:
        raise AppException(409, "AGENT_NOT_WAITING", "Task is not waiting for input")
    task.status = "running"
    task.trace = [*task.trace, {"action": "human_answer", "answer": req.answer}]
    await db.commit()
    task = await advance(db, task)
    stages = (await db.scalars(select(StageRun).where(StageRun.tenant_id == user.tenant_id))).all()
    for stage in stages:
        if (stage.output_payload or {}).get("agent_task_id") == str(task.id):
            run = await db.get(AnalysisRun, stage.run_id)
            run.status = task.status
            stage.status = (
                "completed"
                if task.status == "completed"
                else "failed"
                if task.status == "failed"
                else stage.status
            )
    await db.commit()
    return present(task)


@router.post("/agent-tasks/{id}/cancel")
async def cancel(
    id: uuid.UUID,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    task = await owned_task(db, user, id)
    if task.status != "waiting_for_input":
        raise AppException(409, "AGENT_NOT_WAITING", "Only a waiting task can be cancelled")
    task.status = "cancelled"
    stages = (
        await db.scalars(
            select(StageRun)
            .join(AnalysisRun, StageRun.run_id == AnalysisRun.id)
            .where(
                AnalysisRun.encounter_id == task.encounter_id, StageRun.tenant_id == user.tenant_id
            )
        )
    ).all()
    for stage in stages:
        if (stage.output_payload or {}).get("agent_task_id") == str(task.id):
            run = await db.get(AnalysisRun, stage.run_id)
            run.status = "cancelled"
    encounter = await db.get(Encounter, task.encounter_id)
    if encounter.status == "processing":
        encounter.status = "draft"
    await db.commit()
    return present(task)

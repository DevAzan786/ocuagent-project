import uuid
from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities import (
    AnalysisRun,
    Encounter,
    OutboxEvent,
    StageRun,
)

PIPELINE_STAGES_CONFIG = [
    {"stage_id": "step-" + key, "stage_name": title, "description": description, "order": i}
    for i, (key, title, description) in enumerate(
        [
            ("intake", "Intake", "Read recorded symptoms and history"),
            ("memory", "History", "Retrieve approved previous reports"),
            ("imaging", "Retinal inference", "Analyse saved retinal images"),
            ("diagnosis", "Case summary", "Prepare evidence for clinician review"),
            ("triage", "Priority rules", "Apply configured reviewed rules, if available"),
            ("report", "Review draft", "Prepare draft; doctor approval is required"),
        ],
        1,
    )
]


async def create_analysis_pipeline(
    session: AsyncSession,
    tenant_id: uuid.UUID,
    encounter_id: uuid.UUID,
    actor_id: uuid.UUID | None = None,
) -> AnalysisRun:
    """Initializes analysis run and stages in the database within caller's transaction."""
    run = AnalysisRun(
        id=uuid.uuid4(),
        tenant_id=tenant_id,
        encounter_id=encounter_id,
        status="queued",
        current_stage="step-intake",
    )
    session.add(run)

    for cfg in PIPELINE_STAGES_CONFIG:
        stage = StageRun(
            id=uuid.uuid4(),
            tenant_id=tenant_id,
            run_id=run.id,
            stage_id=cfg["stage_id"],
            stage_name=cfg["stage_name"],
            description=cfg["description"],
            status="queued",
            order=cfg["order"],
        )
        session.add(stage)

    outbox = OutboxEvent(
        id=uuid.uuid4(),
        tenant_id=tenant_id,
        event_type="analysis.requested.v1",
        aggregate_id=str(run.id),
        aggregate_type="analysis_run",
        payload={
            "encounter_id": str(encounter_id),
            "run_id": str(run.id),
            "actor_id": str(actor_id or uuid.UUID(int=0)),
        },
        status="pending",
    )
    session.add(outbox)
    await session.flush()
    return run


async def execute_pipeline_worker(session_factory, run_id, delay_per_stage_seconds=0):
    """Execute real services. Missing model/provider causes failure, never sample findings."""
    from sqlalchemy import update

    from app.models.entities import AgentTask
    from app.modules.workflows.agent import advance

    async with session_factory() as session:
        claimed = await session.execute(
            update(AnalysisRun)
            .where(AnalysisRun.id == run_id, AnalysisRun.status == "queued")
            .values(status="running")
        )
        await session.commit()
        if claimed.rowcount != 1:
            return
        run = await session.get(AnalysisRun, run_id)
        event = await session.scalar(
            select(OutboxEvent).where(OutboxEvent.aggregate_id == str(run_id)).limit(1)
        )
        task = AgentTask(
            id=uuid.uuid4(),
            tenant_id=run.tenant_id,
            encounter_id=run.encounter_id,
            actor_id=uuid.UUID(event.payload.get("actor_id", str(uuid.UUID(int=0))))
            if event
            else uuid.UUID(int=0),
            goal="Prepare this encounter for doctor review.",
            status="running",
            trace=[],
            result={},
        )
        session.add(task)
        await session.commit()
        try:
            task = await advance(session, task)
            stages = (
                await session.scalars(
                    select(StageRun).where(StageRun.run_id == run_id).order_by(StageRun.order)
                )
            ).all()
            mapping = {
                "step-intake": "get_intake",
                "step-memory": "get_history",
                "step-imaging": "analyse_images",
                "step-diagnosis": "finish",
                "step-triage": "evaluate_priority",
                "step-report": "finish",
            }
            for stage in stages:
                matches = [t for t in task.trace if t.get("action") == mapping[stage.stage_id]]
                if stage.stage_id == "step-imaging" and not matches:
                    matches = [t for t in task.trace if t.get("action") == "get_results"]
                stage.status = (
                    "completed" if matches else ("failed" if task.status == "failed" else "queued")
                )
                stage.output_payload = {"agent_task_id": str(task.id), "observations": matches}
            run.status = task.status
            run.current_stage = task.trace[-1].get("action", "agent") if task.trace else "agent"
            if task.status in {"completed", "failed"}:
                run.completed_at = datetime.now(UTC)
            events = (
                await session.scalars(
                    select(OutboxEvent).where(OutboxEvent.aggregate_id == str(run_id))
                )
            ).all()
            for event in events:
                event.status = "dispatched" if task.status != "failed" else "failed"
            if task.status == "failed":
                encounter = await session.get(Encounter, run.encounter_id)
                if encounter and encounter.status == "processing":
                    encounter.status = "draft"
            await session.commit()
        except Exception:  # noqa: BLE001 - worker boundary must persist failure
            await session.rollback()
            await session.execute(
                update(AnalysisRun).where(AnalysisRun.id == run_id).values(status="failed")
            )
            await session.commit()

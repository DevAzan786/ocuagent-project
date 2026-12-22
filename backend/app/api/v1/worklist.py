from datetime import UTC, datetime

from fastapi import APIRouter, Depends
from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_db
from app.models.entities import Appointment, Encounter, Patient, ReviewDraft
from app.schemas.common import EncounterStatus, Gender, Priority
from app.schemas.worklist import DashboardSummaryResponse, WorklistItemResponse

router = APIRouter(tags=["Worklist"])


@router.get("/worklist", response_model=list[WorklistItemResponse])
async def get_worklist(
    status: EncounterStatus | None = None,
    priority: Priority | None = None,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Encounter, Patient, ReviewDraft)
        .join(Patient, Encounter.patient_id == Patient.id)
        .join(ReviewDraft, Encounter.id == ReviewDraft.encounter_id)
        .where(
            Encounter.tenant_id == user.tenant_id,
        )
    )

    if status:
        stmt = stmt.where(Encounter.status == status.value)
    else:
        # Default: pending cases only (exclude approved and rejected)
        stmt = stmt.where(Encounter.status.notin_(["approved", "rejected"]))

    if priority:
        stmt = stmt.where(Encounter.priority == priority.value)

    # Order by priority: URGENT (1), MODERATE (2), ROUTINE (3), then oldest started_at
    priority_order = case(
        (Encounter.priority == "URGENT", 1),
        (Encounter.priority == "MODERATE", 2),
        (Encounter.priority == "ROUTINE", 3),
        else_=4,
    )
    stmt = stmt.order_by(priority_order, Encounter.started_at.asc())

    res = await db.execute(stmt)
    items = []
    for enc, pat, draft in res.all():
        # calculate approximate wait minutes from start time
        wait_minutes = max(
            0, int((datetime.now(UTC) - enc.started_at.replace(tzinfo=UTC)).total_seconds() / 60)
        )
        items.append(
            WorklistItemResponse(
                id=enc.id,
                mrn=pat.mrn,
                patient_name=pat.name,
                age=pat.age,
                gender=Gender(pat.gender),
                priority=Priority(enc.priority),
                wait_minutes=wait_minutes,
                status=EncounterStatus(enc.status),
                stage="Awaiting Review"
                if enc.status == "awaiting_review"
                else enc.status.capitalize(),
            )
        )
    return items


@router.get("/dashboard/summary", response_model=DashboardSummaryResponse)
async def get_dashboard_summary(
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    overdue_appointments = (
        select(func.count(Appointment.id))
        .where(
            Appointment.tenant_id == user.tenant_id,
            Appointment.status == "scheduled",
            Appointment.end_time <= datetime.now(UTC),
        )
        .scalar_subquery()
    )
    res = await db.execute(
        select(
            func.count(Encounter.id)
            .filter(Encounter.status.notin_(["approved", "rejected"]))
            .label("total_active"),
            func.count(Encounter.id)
            .filter(
                Encounter.priority == "URGENT", Encounter.status.notin_(["approved", "rejected"])
            )
            .label("urgent"),
            func.count(Encounter.id)
            .filter(
                Encounter.priority == "MODERATE", Encounter.status.notin_(["approved", "rejected"])
            )
            .label("moderate"),
            func.count(Encounter.id)
            .filter(
                Encounter.priority == "ROUTINE", Encounter.status.notin_(["approved", "rejected"])
            )
            .label("routine"),
            func.count(Encounter.id)
            .filter(Encounter.status == "awaiting_review")
            .label("awaiting_review"),
            overdue_appointments.label("overdue_appointments_count"),
        ).where(Encounter.tenant_id == user.tenant_id)
    )
    row = res.one()
    return DashboardSummaryResponse(
        total_active=row[0] or 0,
        urgent_count=row[1] or 0,
        moderate_count=row[2] or 0,
        routine_count=row[3] or 0,
        awaiting_review_count=row[4] or 0,
        overdue_appointments_count=row[5] or 0,
    )

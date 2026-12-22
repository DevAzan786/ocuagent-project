import uuid
from datetime import datetime, timedelta
from typing import Literal

from fastapi import APIRouter, Depends, status
from pydantic import BaseModel
from sqlalchemy import or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import (
    AppException,
    NotFoundException,
    ValidationException,
    VersionConflictException,
)
from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_db
from app.models.entities import Appointment, AvailabilitySlot, Patient
from app.modules.scheduling import appointment_time_utc, check_conflict
from app.schemas.appointment import AppointmentCreate, AppointmentResponse

router = APIRouter(tags=["Scheduling"])


@router.get("/appointments", response_model=list[AppointmentResponse])
async def list_appointments(
    date: str | None = None,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Appointment, Patient)
        .join(Patient, Appointment.patient_id == Patient.id)
        .where(Appointment.tenant_id == user.tenant_id)
        .order_by(Appointment.start_time.asc())
    )
    if date:
        try:
            beginning = datetime.fromisoformat(date)
        except ValueError as exc:
            raise ValidationException("Use an ISO date.") from exc
        stmt = stmt.where(
            Appointment.start_time >= beginning,
            Appointment.start_time < beginning + timedelta(days=1),
        )
    res = await db.execute(stmt)
    results = []
    for appt, pat in res.all():
        results.append(
            AppointmentResponse(
                id=appt.id,
                patient_id=pat.id,
                patient_name=pat.name,
                mrn=pat.mrn,
                age=pat.age,
                gender=pat.gender,
                start_time=appt.start_time,
                end_time=appt.end_time,
                resource=appt.resource,
                status=appt.status,
                version=appt.version,
            )
        )
    return results


@router.post(
    "/appointments", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED
)
async def create_appointment(
    req: AppointmentCreate,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    start = appointment_time_utc(req.start_time)
    end = appointment_time_utc(req.end_time)
    if end <= start:
        raise ValidationException("Appointment end_time must be strictly after start_time.")
    await check_conflict(
        db, user.tenant_id, req.resource or "Dr. Ayesha Khan (Retina)", start, end
    )

    # Verify patient exists
    pat_res = await db.execute(
        select(Patient).where(Patient.tenant_id == user.tenant_id, Patient.id == req.patient_id)
    )
    patient = pat_res.scalar_one_or_none()
    if not patient:
        raise NotFoundException("Patient", str(req.patient_id))

    # Check for overlapping appointment for same resource
    conflict_res = await db.execute(
        select(Appointment).where(
            Appointment.tenant_id == user.tenant_id,
            Appointment.resource == (req.resource or "Dr. Ayesha Khan (Retina)"),
            Appointment.status.in_(["requested", "scheduled"]),
            or_(
                (Appointment.start_time < end) & (Appointment.end_time > start),
            ),
        )
    )
    conflict = conflict_res.scalars().first()
    if conflict:
        raise AppException(
            status_code=status.HTTP_409_CONFLICT,
            code="CONFLICT",
            title="Appointment overlap conflict",
            detail=f"Resource '{conflict.resource}' already has a conflicting booking during this timeslot.",
        )

    appt = Appointment(
        id=uuid.uuid4(),
        tenant_id=user.tenant_id,
        patient_id=patient.id,
        clinic_id=user.clinic_id,
        resource=req.resource or "Dr. Ayesha Khan (Retina)",
        start_time=start,
        end_time=end,
        status="scheduled",
        version=1,
    )
    db.add(appt)
    await db.commit()
    await db.refresh(appt)

    return AppointmentResponse(
        id=appt.id,
        patient_id=patient.id,
        patient_name=patient.name,
        mrn=patient.mrn,
        age=patient.age,
        gender=patient.gender,
        start_time=appt.start_time,
        end_time=appt.end_time,
        resource=appt.resource,
        status=appt.status,
        version=appt.version,
    )


class AppointmentUpdate(BaseModel):
    expected_version: int
    status: Literal["scheduled", "cancelled", "completed"]
    start_time: datetime | None = None
    end_time: datetime | None = None


@router.patch("/appointments/{id}")
async def update_appointment(
    id: uuid.UUID,
    req: AppointmentUpdate,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    appt = await db.scalar(
        select(Appointment).where(Appointment.id == id, Appointment.tenant_id == user.tenant_id)
    )
    if not appt:
        raise NotFoundException("Appointment", str(id))
    if appt.status in {"completed", "cancelled"}:
        raise ValidationException("Closed appointments cannot be changed.")
    start = appointment_time_utc(req.start_time or appt.start_time)
    end = appointment_time_utc(req.end_time or appt.end_time)
    if bool(req.start_time) != bool(req.end_time) or end <= start:
        raise ValidationException("Supply a valid start and end together.")
    if req.status == "scheduled":
        await check_conflict(db, user.tenant_id, appt.resource, start, end, exclude=id)
    changed = await db.execute(
        update(Appointment)
        .where(Appointment.id == id, Appointment.version == req.expected_version)
        .values(status=req.status, start_time=start, end_time=end, version=Appointment.version + 1)
    )
    if changed.rowcount != 1:
        raise VersionConflictException("Appointment", appt.version)
    if req.status == "cancelled" or req.start_time:
        await db.execute(
            update(AvailabilitySlot)
            .where(AvailabilitySlot.appointment_id == id)
            .values(appointment_id=None)
        )
    await db.commit()
    return {"id": str(id), "status": req.status, "version": req.expected_version + 1}

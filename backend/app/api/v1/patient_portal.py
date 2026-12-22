import io
import json
import logging
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, Header, Request, Response
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import NotFoundException, ValidationException
from app.core.phone import normalize_patient_phone, patient_phone_lookup_values
from app.db.session import get_db
from app.models.entities import Appointment, Patient
from app.modules.reports.assistant import retinal_prediction_source
from app.modules.reports.pdf_generator import generate_clinical_report_pdf
from app.modules.scheduling import appointment_time_utc

router = APIRouter(tags=["Patient Portal Mobile"])
_patient_security_log = logging.getLogger("uvicorn.error").getChild("patient_security")


# ==============================================================================
# SCHEMAS
# ==============================================================================


class PatientOtpRequest(BaseModel):
    phone: str = Field(min_length=1, max_length=64)
    mrn: str | None = Field(default=None, max_length=128)


class PatientOtpResponse(BaseModel):
    status: str
    message: str


class VerifyOtpRequest(BaseModel):
    phone: str = Field(min_length=1, max_length=64)
    otp: str = Field(min_length=1, max_length=32)


class VerifyOtpResponse(BaseModel):
    access_token: str
    refresh_token: str
    patient_id: str
    mrn: str


class BookSlotRequest(BaseModel):
    mrn: str
    slot_id: str
    type: str | None = "Physician Review & OCT Assessment"


class BookSlotResponse(BaseModel):
    status: str
    appointment_id: str
    scheduled_at: str


import secrets
from datetime import UTC, timedelta

import httpx
from sqlalchemy import update

from app.core.config import settings
from app.core.errors import AppException, ForbiddenException, UnauthorizedException
from app.core.passwords import hash_password, token_hash, verify_password
from app.core.patient_security import get_current_patient
from app.core.security import AuthenticatedUser, get_current_user
from app.models.entities import AvailabilitySlot, PatientChallenge, PatientSession, ReportVersion


def check_mrn(patient, mrn):
    if patient.mrn != mrn:
        raise ForbiddenException("This record does not belong to the authenticated patient.")


@router.post("/auth/patient-otp")
async def request_patient_otp(
    payload: PatientOtpRequest, request: Request, db: AsyncSession = Depends(get_db)
):
    if not settings.SMS_GATEWAY_URL and not (
        settings.ENV == "development" and settings.PATIENT_OTP_TEST_MODE
    ):
        raise AppException(
            503, "SMS_NOT_CONFIGURED", "Patient verification delivery is not configured"
        )
    try:
        phone = normalize_patient_phone(payload.phone)
    except ValueError as exc:
        raise ValidationException("A valid registered phone number is required.") from exc
    stmt = select(Patient).where(Patient.phone.in_(patient_phone_lookup_values(phone)))
    if payload.mrn:
        stmt = stmt.where(Patient.mrn == payload.mrn)
    patients = (await db.scalars(stmt.limit(2))).all()
    result = {
        "status": "accepted",
        "message": "If a unique matching record exists, a verification code will be sent.",
    }
    if len(patients) != 1:
        return result
    existing = await db.get(PatientChallenge, phone)
    now = datetime.now(UTC)
    if existing and existing.expires_at.replace(tzinfo=UTC) > now + timedelta(minutes=4):
        if settings.ENV.lower() in {"production", "prod"}:
            return result
        raise AppException(429, "OTP_COOLDOWN", "Wait before requesting another code")
    code = f"{secrets.randbelow(1000000):06d}"
    if settings.ENV == "development" and settings.PATIENT_OTP_TEST_MODE:
        result["development_otp"] = code
    else:
        try:
            async with httpx.AsyncClient(timeout=15) as client:
                response = await client.post(
                    settings.SMS_GATEWAY_URL,
                    headers={"Authorization": f"Bearer {settings.SMS_GATEWAY_TOKEN}"},
                    json={
                        "phone": phone,
                        "message": f"OcuAgent verification code: {code}. Expires in 5 minutes.",
                    },
                )
                response.raise_for_status()
        except httpx.HTTPError as exc:
            if settings.ENV.lower() in {"production", "prod"}:
                _patient_security_log.warning(json.dumps({
                    "timestamp": datetime.now(UTC).isoformat(),
                    "event": "otp_delivery_failed",
                    "request_id": request.state.request_id,
                }, separators=(",", ":")))
                return result
            raise AppException(503, "SMS_UNAVAILABLE", "Verification delivery failed") from exc
    if existing:
        existing.patient_id = patients[0].id
        existing.code_hash, existing.attempts = hash_password(code), 0
        existing.expires_at = now + timedelta(minutes=5)
    else:
        db.add(
            PatientChallenge(
                phone=phone,
                patient_id=patients[0].id,
                code_hash=hash_password(code),
                attempts=0,
                expires_at=now + timedelta(minutes=5),
            )
        )
    await db.commit()
    return result


async def issue_patient_session(db, patient):
    access, refresh = secrets.token_urlsafe(48), secrets.token_urlsafe(48)
    now = datetime.now(UTC)
    db.add_all(
        [
            PatientSession(
                token_hash=token_hash(access),
                patient_id=patient.id,
                kind="access",
                expires_at=now + timedelta(hours=1),
            ),
            PatientSession(
                token_hash=token_hash(refresh),
                patient_id=patient.id,
                kind="refresh",
                expires_at=now + timedelta(days=7),
            ),
        ]
    )
    await db.commit()
    return VerifyOtpResponse(
        access_token=access, refresh_token=refresh, patient_id=str(patient.id), mrn=patient.mrn
    )


@router.post("/auth/verify-otp", response_model=VerifyOtpResponse)
async def verify_patient_otp(payload: VerifyOtpRequest, db: AsyncSession = Depends(get_db)):
    try:
        phone = normalize_patient_phone(payload.phone)
    except ValueError as exc:
        raise UnauthorizedException("Invalid or expired verification code.") from exc
    challenge = await db.get(PatientChallenge, phone)
    now = datetime.now(UTC)
    if not challenge or challenge.attempts >= 5 or challenge.expires_at.replace(tzinfo=UTC) <= now:
        raise UnauthorizedException("Invalid or expired verification code.")
    changed = await db.execute(
        update(PatientChallenge)
        .where(
            PatientChallenge.phone == challenge.phone,
            PatientChallenge.attempts == challenge.attempts,
            PatientChallenge.code_hash == challenge.code_hash,
            PatientChallenge.expires_at > now,
        )
        .values(attempts=challenge.attempts + 1)
        .execution_options(synchronize_session=False)
    )
    if changed.rowcount != 1:
        raise UnauthorizedException("Please retry verification.")
    valid = verify_password(payload.otp.strip(), challenge.code_hash)
    patient_id = challenge.patient_id
    if valid:
        # Atomic single use: concurrent verification cannot consume the code twice.
        consumed = await db.execute(
            update(PatientChallenge)
            .where(PatientChallenge.phone == challenge.phone, PatientChallenge.expires_at > now)
            .values(expires_at=now)
            .execution_options(synchronize_session=False)
        )
        valid = consumed.rowcount == 1
    await db.commit()
    if not valid:
        raise UnauthorizedException("Invalid or expired verification code.")
    return await issue_patient_session(db, await db.get(Patient, patient_id))


class RefreshRequest(BaseModel):
    refresh_token: str = Field(min_length=1, max_length=128)


class PatientLogoutRequest(BaseModel):
    refresh_token: str | None = Field(default=None, max_length=128)


@router.post("/auth/patient-refresh")
async def refresh_patient(req: RefreshRequest, db: AsyncSession = Depends(get_db)):
    session = await db.get(PatientSession, token_hash(req.refresh_token))
    if (
        not session
        or session.kind != "refresh"
        or session.expires_at.replace(tzinfo=UTC) <= datetime.now(UTC)
    ):
        raise UnauthorizedException()
    patient = await db.get(Patient, session.patient_id)
    consumed = await db.execute(
        delete(PatientSession).where(
            PatientSession.token_hash == token_hash(req.refresh_token),
            PatientSession.kind == "refresh",
        )
    )
    if consumed.rowcount != 1:
        raise UnauthorizedException()
    return await issue_patient_session(db, patient)


@router.post("/auth/patient-logout", status_code=204)
async def logout_patient(
    payload: PatientLogoutRequest | None = None,
    authorization: str | None = Header(None),
    db: AsyncSession = Depends(get_db),
):
    now = datetime.now(UTC)
    patient_id = None
    access_token = (
        authorization.removeprefix("Bearer ")
        if authorization and authorization.startswith("Bearer ")
        else None
    )
    if access_token:
        access = await db.get(PatientSession, token_hash(access_token))
        if (
            access
            and access.kind == "access"
            and access.expires_at.replace(tzinfo=UTC) > now
        ):
            patient_id = access.patient_id
    if patient_id is None and payload and payload.refresh_token:
        refresh = await db.get(PatientSession, token_hash(payload.refresh_token))
        if (
            refresh
            and refresh.kind == "refresh"
            and refresh.expires_at.replace(tzinfo=UTC) > now
        ):
            patient_id = refresh.patient_id
    if patient_id is None:
        raise UnauthorizedException()
    await db.execute(delete(PatientSession).where(PatientSession.patient_id == patient_id))
    await db.commit()
    return Response(status_code=204)


@router.get("/patient/{mrn}/profile")
async def profile(mrn: str, patient: Patient = Depends(get_current_patient)):
    check_mrn(patient, mrn)
    return {
        "mrn": patient.mrn,
        "name": patient.name,
        "age": patient.age,
        "gender": patient.gender,
        "phone": patient.phone or "",
        "systemic_history": {
            "diabetes_type": "Not recorded",
            "duration_years": None,
            "blood_pressure": "Not recorded",
            "hba1c": "Not recorded",
        },
        "clinical_risk_tags": [],
    }


async def patient_reports(db, patient):
    return (
        await db.scalars(
            select(ReportVersion)
            .where(
                ReportVersion.patient_id == patient.id,
                ReportVersion.tenant_id == patient.tenant_id,
                ReportVersion.status == "approved",
            )
            .order_by(ReportVersion.approved_at.desc())
        )
    ).all()


def patient_report_payload(report: ReportVersion) -> dict:
    source = retinal_prediction_source(report.clinical_snapshot)
    return {
        "report_id": str(report.id),
        "case_ref": str(report.encounter_id),
        "approved_at": report.approved_at.isoformat(),
        "version": report.version,
        "clinical_snapshot": report.clinical_snapshot,
        "retinal_prediction_source": source.model_dump() if source else None,
    }


@router.get("/patient/{mrn}/latest-report")
async def latest_report(
    mrn: str, patient: Patient = Depends(get_current_patient), db: AsyncSession = Depends(get_db)
):
    check_mrn(patient, mrn)
    reports = await patient_reports(db, patient)
    if not reports:
        raise NotFoundException("Approved report", mrn)
    return patient_report_payload(reports[0])


@router.get("/patient/{mrn}/history")
async def history(
    mrn: str, patient: Patient = Depends(get_current_patient), db: AsyncSession = Depends(get_db)
):
    check_mrn(patient, mrn)
    return [
        {
            "report_id": str(r.id),
            "encounter_id": str(r.encounter_id),
            "date": r.approved_at.isoformat(),
            "version": r.version,
            "notes": r.clinical_snapshot.get("notes", ""),
            "priority": r.clinical_snapshot.get("priority"),
            "measurements": r.clinical_snapshot.get("measurements", {}),
        }
        for r in await patient_reports(db, patient)
    ]


@router.get("/patient/{mrn}/reports/{report_id}/pdf")
async def patient_report_pdf(
    mrn: str,
    report_id: uuid.UUID,
    patient: Patient = Depends(get_current_patient),
    db: AsyncSession = Depends(get_db),
):
    check_mrn(patient, mrn)
    report = await db.scalar(
        select(ReportVersion).where(
            ReportVersion.id == report_id,
            ReportVersion.patient_id == patient.id,
            ReportVersion.tenant_id == patient.tenant_id,
            ReportVersion.status == "approved",
        )
    )
    if not report:
        raise NotFoundException("Approved report", str(report_id))
    content, checksum = generate_clinical_report_pdf(report.clinical_snapshot)
    return StreamingResponse(
        io.BytesIO(content),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="report-{report.id}.pdf"',
            "X-Report-Checksum": checksum,
        },
    )


@router.get("/patient/{mrn}/reports/{report_id}")
async def patient_report_details(
    mrn: str,
    report_id: uuid.UUID,
    patient: Patient = Depends(get_current_patient),
    db: AsyncSession = Depends(get_db),
):
    check_mrn(patient, mrn)
    report = await db.scalar(
        select(ReportVersion).where(
            ReportVersion.id == report_id,
            ReportVersion.patient_id == patient.id,
            ReportVersion.tenant_id == patient.tenant_id,
            ReportVersion.status == "approved",
        )
    )
    if not report:
        raise NotFoundException("Approved report", str(report_id))
    return patient_report_payload(report)
@router.get("/patient/{mrn}/appointments")
async def patient_appointments(
    mrn: str, patient: Patient = Depends(get_current_patient), db: AsyncSession = Depends(get_db)
):
    check_mrn(patient, mrn)
    appointments = (
        await db.scalars(
            select(Appointment)
            .where(Appointment.patient_id == patient.id, Appointment.tenant_id == patient.tenant_id)
            .order_by(Appointment.start_time.desc())
        )
    ).all()
    return [
        {
            "appointment_id": str(item.id),
            "resource": item.resource,
            "start_time": item.start_time.isoformat(),
            "end_time": item.end_time.isoformat(),
            "status": item.status,
        }
        for item in appointments
    ]


@router.get("/patient/{mrn}/report-pdf")
async def patient_pdf(
    mrn: str, patient: Patient = Depends(get_current_patient), db: AsyncSession = Depends(get_db)
):
    check_mrn(patient, mrn)
    reports = await patient_reports(db, patient)
    if not reports:
        raise NotFoundException("Approved report", mrn)
    content, checksum = generate_clinical_report_pdf(reports[0].clinical_snapshot)
    return StreamingResponse(
        io.BytesIO(content), media_type="application/pdf", headers={"X-Report-Checksum": checksum}
    )


class SlotCreate(BaseModel):
    resource: str = Field(min_length=1, max_length=100)
    start_time: datetime
    end_time: datetime

    @field_validator("resource")
    @classmethod
    def trim_resource(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("A room or clinician resource is required.")
        return value


class SlotResponse(BaseModel):
    slot_id: str
    resource: str
    start_time: datetime
    end_time: datetime
    appointment_id: str | None = None
    appointment_status: str | None = None
    patient_id: str | None = None
    patient_name: str | None = None
    mrn: str | None = None

    @field_validator("start_time", "end_time")
    @classmethod
    def as_utc(cls, value: datetime) -> datetime:
        return appointment_time_utc(value)


@router.get("/appointments/slots", response_model=list[SlotResponse])
async def list_staff_slots(
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if user.role.value not in {"RECEPTION", "OPHTHALMOLOGIST", "TENANT_ADMIN"}:
        raise ForbiddenException()
    rows = await db.execute(
        select(AvailabilitySlot, Appointment, Patient)
        .outerjoin(Appointment, AvailabilitySlot.appointment_id == Appointment.id)
        .outerjoin(Patient, Appointment.patient_id == Patient.id)
        .where(AvailabilitySlot.tenant_id == user.tenant_id)
        .order_by(AvailabilitySlot.start_time)
    )
    return [
        SlotResponse(
            slot_id=str(slot.id),
            resource=slot.resource,
            start_time=slot.start_time,
            end_time=slot.end_time,
            appointment_id=str(appointment.id) if appointment else None,
            appointment_status=appointment.status if appointment else None,
            patient_id=str(patient.id) if patient else None,
            patient_name=patient.name if patient else None,
            mrn=patient.mrn if patient else None,
        )
        for slot, appointment, patient in rows.all()
    ]


@router.post("/appointments/slots", status_code=201)
async def create_slot(
    req: SlotCreate,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if user.role.value not in {"RECEPTION", "OPHTHALMOLOGIST", "TENANT_ADMIN"}:
        raise ForbiddenException()
    if not req.start_time.tzinfo or not req.end_time.tzinfo or req.end_time <= req.start_time:
        raise ValidationException("A positive time interval with timezone is required.")
    from app.modules.scheduling import check_conflict

    start = appointment_time_utc(req.start_time)
    end = appointment_time_utc(req.end_time)
    await check_conflict(db, user.tenant_id, req.resource, start, end)
    overlap = await db.scalar(
        select(AvailabilitySlot.id)
        .where(
            AvailabilitySlot.tenant_id == user.tenant_id,
            AvailabilitySlot.resource == req.resource,
            AvailabilitySlot.start_time < end,
            AvailabilitySlot.end_time > start,
        )
        .limit(1)
    )
    if overlap:
        raise AppException(409, "CONFLICT", "Availability overlaps an existing slot")
    slot = AvailabilitySlot(
        id=uuid.uuid4(),
        tenant_id=user.tenant_id,
        resource=req.resource,
        start_time=start,
        end_time=end,
    )
    db.add(slot)
    await db.commit()
    return {"slot_id": str(slot.id)}


@router.get("/appointments/available-slots")
async def slots(
    patient: Patient = Depends(get_current_patient), db: AsyncSession = Depends(get_db)
):
    slots = (
        await db.scalars(
            select(AvailabilitySlot)
            .where(
                AvailabilitySlot.tenant_id == patient.tenant_id,
                AvailabilitySlot.appointment_id.is_(None),
                AvailabilitySlot.start_time > datetime.now(UTC),
            )
            .order_by(AvailabilitySlot.start_time)
        )
    ).all()
    return [
        {
            "slot_id": str(s.id),
            "doctor_id": s.resource,
            "doctor_name": s.resource,
            "date": s.start_time.date().isoformat(),
            "time": s.start_time.isoformat(),
            "day_name": s.start_time.strftime("%A"),
            "visit_type": "Clinic consultation",
            "duration_mins": int((s.end_time - s.start_time).total_seconds() / 60),
            "available": True,
        }
        for s in slots
    ]


@router.post("/appointments/book")
async def book(
    payload: BookSlotRequest,
    patient: Patient = Depends(get_current_patient),
    db: AsyncSession = Depends(get_db),
):
    check_mrn(patient, payload.mrn)
    try:
        slot_id = uuid.UUID(payload.slot_id)
    except ValueError as exc:
        raise ValidationException("Invalid slot identifier.") from exc
    slot = await db.scalar(
        select(AvailabilitySlot).where(
            AvailabilitySlot.id == slot_id, AvailabilitySlot.tenant_id == patient.tenant_id
        )
    )
    if not slot or slot.start_time.replace(tzinfo=UTC) <= datetime.now(UTC):
        raise NotFoundException("Available slot", payload.slot_id)
    appointment_id = uuid.uuid4()
    claimed = await db.execute(
        update(AvailabilitySlot)
        .where(AvailabilitySlot.id == slot_id, AvailabilitySlot.appointment_id.is_(None))
        .values(appointment_id=appointment_id)
    )
    if claimed.rowcount != 1:
        raise AppException(409, "SLOT_TAKEN", "This slot is no longer available")
    from app.modules.scheduling import check_conflict

    await check_conflict(db, patient.tenant_id, slot.resource, slot.start_time, slot.end_time)
    db.add(
        Appointment(
            id=appointment_id,
            tenant_id=patient.tenant_id,
            patient_id=patient.id,
            resource=slot.resource,
            start_time=slot.start_time,
            end_time=slot.end_time,
            status="requested",
            version=1,
        )
    )
    await db.commit()
    return {
        "status": "requested",
        "appointment_id": str(appointment_id),
        "scheduled_at": slot.start_time.isoformat(),
    }

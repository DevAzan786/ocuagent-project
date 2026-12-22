import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import aliased

from app.core.errors import ForbiddenException, NotFoundException
from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_db
from app.models.entities import Encounter, IntakeDraft, Patient, ReviewDraft
from app.schemas.common import Gender, UserRole
from app.schemas.patient import PatientIdentity, PatientResponse

router = APIRouter(tags=["Patients"])


@router.post("/patients/{id}/encounters", status_code=201)
async def new_encounter(
    id: uuid.UUID,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if user.role != UserRole.RECEPTION:
        raise ForbiddenException("Only reception staff can create a patient encounter.")

    patient = await db.scalar(
        select(Patient).where(Patient.id == id, Patient.tenant_id == user.tenant_id)
    )
    if not patient:
        raise NotFoundException("Patient", str(id))
    encounter = Encounter(
        id=uuid.uuid4(),
        patient_id=id,
        tenant_id=user.tenant_id,
        clinic_id=user.clinic_id,
        status="draft",
        priority="ROUTINE",
    )
    db.add(encounter)
    await db.flush()
    db.add_all(
        [
            ReviewDraft(
                encounter_id=encounter.id, tenant_id=user.tenant_id, notes="", directives=[]
            ),
            IntakeDraft(
                encounter_id=encounter.id, tenant_id=user.tenant_id, author_id=user.user_id, text=""
            ),
        ]
    )
    await db.commit()
    return {"encounter_id": str(encounter.id), "patient_id": str(id)}


@router.get("/patients", response_model=list[PatientIdentity])
async def list_patients(
    query: str | None = None,
    limit: int = Query(default=100, ge=1, le=500),
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    latest_encounter = aliased(Encounter)
    latest_encounter_id = (
        select(latest_encounter.id)
        .where(
            latest_encounter.patient_id == Patient.id,
            latest_encounter.tenant_id == user.tenant_id,
        )
        .order_by(
            latest_encounter.started_at.desc(),
            latest_encounter.created_at.desc(),
            latest_encounter.id.desc(),
        )
        .limit(1)
        .scalar_subquery()
    )
    stmt = (
        select(Patient, Encounter)
        .join(Encounter, Encounter.id == latest_encounter_id)
        .where(Patient.tenant_id == user.tenant_id)
        .order_by(Patient.created_at.desc(), Patient.id.asc())
        .limit(limit)
    )
    if query:
        stmt = stmt.where(
            or_(
                Patient.name.ilike(f"%{query}%"),
                Patient.mrn.ilike(f"%{query}%"),
            )
        )

    res = await db.execute(stmt)
    return [
        PatientIdentity(
            id=patient.id,
            encounterId=encounter.id,
            mrn=patient.mrn,
            name=patient.name,
            age=patient.age,
            gender=Gender(patient.gender),
        )
        for patient, encounter in res.all()
    ]


@router.get("/patients/{id}", response_model=PatientResponse)
async def get_patient(
    id: uuid.UUID,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(Patient).where(Patient.tenant_id == user.tenant_id, Patient.id == id)
    )
    patient = res.scalar_one_or_none()
    if not patient:
        raise NotFoundException("Patient", str(id))

    return PatientResponse(
        id=patient.id,
        tenant_id=patient.tenant_id,
        mrn=patient.mrn,
        name=patient.name,
        age=patient.age,
        gender=Gender(patient.gender),
        phone=patient.phone,
        created_at=patient.created_at,
    )

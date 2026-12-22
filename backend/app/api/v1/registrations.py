import json
import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import AppException, NotFoundException, VersionConflictException
from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_db
from app.models.entities import (
    Encounter,
    IntakeDraft,
    Patient,
    RegistrationDraft,
    ReviewDraft,
)
from app.schemas.patient import PatientIdentity
from app.schemas.registration import (
    PatientRegistrationRequest,
    PatientRegistrationResponse,
    RegistrationDraftPayload,
    RegistrationDraftResponse,
    RegistrationDraftUpdate,
)

router = APIRouter(tags=["Registration"])

DEFAULT_DIRECTIVES = []


@router.post(
    "/registrations",
    response_model=PatientRegistrationResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_registration(
    req: PatientRegistrationRequest,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Check if patient MRN already exists in this tenant
    res = await db.execute(
        select(Patient).where(Patient.tenant_id == user.tenant_id, Patient.mrn == req.mrn)
    )
    existing_patient = res.scalar_one_or_none()
    if existing_patient:
        raise AppException(
            status_code=status.HTTP_409_CONFLICT,
            code="CONFLICT",
            title="Patient already exists",
            detail=f"A patient with MRN '{req.mrn}' is already registered in this organization.",
        )

    # 1. Create Patient
    patient = Patient(
        id=uuid.uuid4(),
        tenant_id=user.tenant_id,
        mrn=req.mrn,
        name=req.name,
        age=req.age,
        gender=req.gender.value,
        phone=req.phone,
    )
    db.add(patient)

    # 2. Create Encounter
    encounter = Encounter(
        id=uuid.uuid4(),
        tenant_id=user.tenant_id,
        patient_id=patient.id,
        clinic_id=user.clinic_id,
        status="draft",
        priority="ROUTINE",
        version=1,
    )
    db.add(encounter)

    # 3. Create initial ReviewDraft & IntakeDraft
    review_draft = ReviewDraft(
        id=uuid.uuid4(),
        tenant_id=user.tenant_id,
        encounter_id=encounter.id,
        version=1,
        status="awaiting_review",
        priority="ROUTINE",
        notes="",
        directives=DEFAULT_DIRECTIVES,
    )
    db.add(review_draft)

    intake_draft = IntakeDraft(
        id=uuid.uuid4(),
        tenant_id=user.tenant_id,
        encounter_id=encounter.id,
        author_id=user.user_id,
        version=1,
        text=json.dumps(
            {
                "version": 1,
                "registration": {
                    **req.registration_data.model_dump(),
                    "full_name": req.name,
                    "age": str(req.age),
                    "gender": req.gender.value,
                    "phone": req.phone,
                },
                "notes": "",
            },
            ensure_ascii=False,
        ),
    )
    db.add(intake_draft)

    # 4. If draft_id was provided, clean up the registration draft
    if req.draft_id:
        draft_res = await db.execute(
            select(RegistrationDraft).where(
                RegistrationDraft.tenant_id == user.tenant_id,
                RegistrationDraft.id == req.draft_id,
                RegistrationDraft.author_id == user.user_id,
            )
        )
        draft = draft_res.scalar_one_or_none()
        if draft:
            await db.delete(draft)

    await db.commit()

    return PatientRegistrationResponse(
        patient_id=patient.id,
        encounter_id=encounter.id,
        identity=PatientIdentity(
            id=patient.id,
            encounterId=encounter.id,
            mrn=patient.mrn,
            name=patient.name,
            age=patient.age,
            gender=req.gender,
        ),
    )


@router.post(
    "/registration-drafts",
    response_model=RegistrationDraftResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_registration_draft(
    payload: RegistrationDraftPayload,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    draft = RegistrationDraft(
        id=uuid.uuid4(),
        tenant_id=user.tenant_id,
        author_id=user.user_id,
        version=1,
        payload=payload.model_dump(),
    )
    db.add(draft)
    await db.commit()
    await db.refresh(draft)

    return RegistrationDraftResponse(
        id=draft.id,
        version=draft.version,
        payload=RegistrationDraftPayload(**draft.payload),
        updated_at=draft.updated_at,
    )


@router.get("/registration-drafts/{id}", response_model=RegistrationDraftResponse)
async def get_registration_draft(
    id: uuid.UUID,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(RegistrationDraft).where(
            RegistrationDraft.tenant_id == user.tenant_id,
            RegistrationDraft.id == id,
            RegistrationDraft.author_id == user.user_id,
        )
    )
    draft = res.scalar_one_or_none()
    if not draft:
        raise NotFoundException("RegistrationDraft", str(id))

    return RegistrationDraftResponse(
        id=draft.id,
        version=draft.version,
        payload=RegistrationDraftPayload(**draft.payload),
        updated_at=draft.updated_at,
    )


@router.patch("/registration-drafts/{id}", response_model=RegistrationDraftResponse)
async def update_registration_draft(
    id: uuid.UUID,
    req: RegistrationDraftUpdate,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(RegistrationDraft).where(
            RegistrationDraft.tenant_id == user.tenant_id,
            RegistrationDraft.id == id,
            RegistrationDraft.author_id == user.user_id,
        )
    )
    draft = res.scalar_one_or_none()
    if not draft:
        raise NotFoundException("RegistrationDraft", str(id))

    if draft.version != req.expected_version:
        raise VersionConflictException(
            resource="Registration draft",
            current_version=draft.version,
        )

    draft.payload = req.payload.model_dump()
    draft.version += 1
    await db.commit()
    await db.refresh(draft)

    return RegistrationDraftResponse(
        id=draft.id,
        version=draft.version,
        payload=RegistrationDraftPayload(**draft.payload),
        updated_at=draft.updated_at,
    )

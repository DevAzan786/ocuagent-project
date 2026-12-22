import uuid

import pytest
from httpx import AsyncClient
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser, get_current_user
from app.main import app
from app.models.entities import Encounter, IntakeDraft, Patient, ReviewDraft
from app.schemas.common import UserRole


def staff(role: UserRole, tenant_id: uuid.UUID | None = None) -> AuthenticatedUser:
    return AuthenticatedUser(
        user_id=uuid.uuid4(),
        tenant_id=tenant_id or uuid.UUID("11111111-1111-1111-1111-111111111111"),
        clinic_id=uuid.UUID("22222222-2222-2222-2222-222222222222"),
        email=f"{role.value.lower()}@example.test",
        name=f"Synthetic {role.value}",
        role=role,
        tenant_name="Synthetic Clinic",
    )


@pytest.mark.asyncio
async def test_reception_repeat_visit_creates_separate_encounter_for_same_patient(
    client: AsyncClient, db_session: AsyncSession
):
    registration = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Repeat Visit Patient",
            "age": 51,
            "gender": "F",
            "mrn": "MRN-REPEAT-001",
            "phone": "03001234567",
        },
    )
    assert registration.status_code == 201
    patient_id = registration.json()["patient_id"]
    first_encounter_id = registration.json()["encounter_id"]

    first_draft = await client.put(
        f"/api/v1/encounters/{first_encounter_id}/intake/draft",
        json={"expected_version": 1, "text": "Previous visit notes remain attached to the first visit."},
    )
    assert first_draft.status_code == 200

    # Creating an encounter is a reception action, not an ophthalmologist action.
    doctor = await client.post(f"/api/v1/patients/{patient_id}/encounters")
    assert doctor.status_code == 403
    assert await db_session.scalar(select(func.count()).select_from(Encounter)) == 1

    reception_user = staff(UserRole.RECEPTION)
    app.dependency_overrides[get_current_user] = lambda: reception_user
    try:
        created = await client.post(f"/api/v1/patients/{patient_id}/encounters")
        assert created.status_code == 201
        created_body = created.json()
        second_encounter_id = created_body["encounter_id"]
        assert created_body["patient_id"] == patient_id
        assert second_encounter_id != first_encounter_id

        patients = await client.get("/api/v1/patients")
        assert patients.status_code == 200
        assert len(patients.json()) == 1
        assert patients.json()[0]["id"] == patient_id
        assert patients.json()[0]["encounterId"] == second_encounter_id

        old_draft = await client.get(f"/api/v1/encounters/{first_encounter_id}/intake/draft")
        new_draft = await client.get(f"/api/v1/encounters/{second_encounter_id}/intake/draft")
        assert old_draft.status_code == 200
        assert "Previous visit notes" in old_draft.json()["text"]
        assert new_draft.status_code == 200
        assert new_draft.json()["text"] == ""

        assert await db_session.scalar(select(func.count()).select_from(Patient)) == 1
        assert await db_session.scalar(select(func.count()).select_from(Encounter)) == 2
        assert await db_session.scalar(select(func.count()).select_from(ReviewDraft)) == 2
        assert await db_session.scalar(select(func.count()).select_from(IntakeDraft)) == 2
    finally:
        app.dependency_overrides.pop(get_current_user, None)


@pytest.mark.asyncio
async def test_reception_cannot_create_encounter_for_another_tenant_patient(client: AsyncClient):
    registration = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Tenant Boundary Patient",
            "age": 29,
            "gender": "M",
            "mrn": "MRN-TENANT-BOUNDARY",
            "phone": "+923001234568",
        },
    )
    assert registration.status_code == 201

    other_tenant = staff(UserRole.RECEPTION, uuid.uuid4())
    app.dependency_overrides[get_current_user] = lambda: other_tenant
    try:
        response = await client.post(
            f"/api/v1/patients/{registration.json()['patient_id']}/encounters"
        )
        assert response.status_code == 404
    finally:
        app.dependency_overrides.pop(get_current_user, None)

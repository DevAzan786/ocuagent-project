import pytest
from httpx import AsyncClient
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities import Encounter, Patient


@pytest.mark.asyncio
async def test_create_and_update_registration_draft(client: AsyncClient):
    # 1. Create a draft
    create_res = await client.post(
        "/api/v1/registration-drafts",
        json={"name": "Ahmed Raza", "age": 52, "gender": "M"},
    )
    assert create_res.status_code == 201
    draft = create_res.json()
    draft_id = draft["id"]
    assert draft["version"] == 1
    assert draft["payload"]["name"] == "Ahmed Raza"

    # 2. Update with correct version
    update_res = await client.patch(
        f"/api/v1/registration-drafts/{draft_id}",
        json={
            "expected_version": 1,
            "payload": {"name": "Ahmed Raza", "age": 53, "gender": "M", "phone": "03001234567"},
        },
    )
    assert update_res.status_code == 200
    updated_draft = update_res.json()
    assert updated_draft["version"] == 2
    assert updated_draft["payload"]["age"] == 53

    # 3. Update with stale version (expect 409 Conflict)
    stale_res = await client.patch(
        f"/api/v1/registration-drafts/{draft_id}",
        json={
            "expected_version": 1,
            "payload": {"name": "Ahmed Raza", "age": 54},
        },
    )
    assert stale_res.status_code == 409
    error_data = stale_res.json()
    assert error_data["code"] == "CONFLICT"
    assert error_data["current_version"] == 2


@pytest.mark.asyncio
async def test_atomic_patient_registration(client: AsyncClient):
    reg_res = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Fatima Bibi",
            "age": 64,
            "gender": "F",
            "mrn": "MRN-PK-98214",
            "phone": "03129876543",
            "registration_data": {
                "symptoms_description": "Blurred vision for two weeks",
                "duration": "2 weeks",
                "eye_affected": "OD",
                "diabetes_status": "Type 2 diabetes",
            },
        },
    )
    assert reg_res.status_code == 201
    body = reg_res.json()
    assert "patient_id" in body
    assert "encounter_id" in body
    assert body["identity"]["mrn"] == "MRN-PK-98214"
    assert body["identity"]["name"] == "Fatima Bibi"
    assert body["identity"]["gender"] == "F"
    patient_res = await client.get(f"/api/v1/patients/{body['patient_id']}")
    assert patient_res.status_code == 200
    assert patient_res.json()["phone"] == "+923129876543"
    intake = await client.get(f"/api/v1/encounters/{body['encounter_id']}/intake/draft")
    assert intake.status_code == 200
    assert "Blurred vision for two weeks" in intake.json()["text"]

    # Verify duplicate registration returns 409 Conflict
    dup_res = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Fatima Bibi Duplicate",
            "age": 64,
            "gender": "F",
            "mrn": "MRN-PK-98214",
            "phone": "03129876543",
        },
    )
    assert dup_res.status_code == 409
    assert dup_res.json()["code"] == "CONFLICT"


@pytest.mark.asyncio
async def test_registration_rejects_missing_or_invalid_phone_without_partial_records(
    client: AsyncClient, db_session: AsyncSession
):
    base_payload = {
        "name": "Phone Validation Patient",
        "age": 34,
        "gender": "F",
        "mrn": "MRN-PHONE-VALIDATION",
    }
    invalid_payloads = [
        base_payload,
        {**base_payload, "phone": None},
        {**base_payload, "phone": ""},
        {**base_payload, "phone": "1234567"},
        {**base_payload, "phone": "not-a-phone"},
    ]

    for payload in invalid_payloads:
        response = await client.post("/api/v1/registrations", json=payload)
        assert response.status_code == 422
        assert await db_session.scalar(select(func.count()).select_from(Patient)) == 0
        assert await db_session.scalar(select(func.count()).select_from(Encounter)) == 0

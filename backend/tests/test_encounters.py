import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_encounter_review_flow(client: AsyncClient):
    # 1. Register a patient
    reg_res = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Zubair Tariq",
            "age": 48,
            "gender": "M",
            "mrn": "MRN-PK-10293",
            "phone": "+923001234567",
        },
    )
    assert reg_res.status_code == 201
    enc_id = reg_res.json()["encounter_id"]

    # 2. Get review draft
    rev_res = await client.get(f"/api/v1/encounters/{enc_id}/review")
    assert rev_res.status_code == 200
    rev = rev_res.json()
    assert rev["version"] == 1
    assert rev["status"] == "awaiting_review"
    assert rev["priority"] == "ROUTINE"

    # 3. Modify review draft
    missing_reason = await client.patch(
        f"/api/v1/encounters/{enc_id}/review",
        json={
            "expected_version": 1,
            "notes": "Severe diabetic macular edema confirmed OD.",
            "priority": "URGENT",
            "directives": rev["directives"],
        },
    )
    assert missing_reason.status_code == 400
    update_res = await client.patch(
        f"/api/v1/encounters/{enc_id}/review",
        json={
            "expected_version": 1,
            "notes": "Severe diabetic macular edema confirmed OD.",
            "priority": "URGENT",
            "directives": rev["directives"],
            "override_reason": "Clinician changed triage after review.",
        },
    )
    assert update_res.status_code == 200
    updated = update_res.json()
    assert updated["version"] == 2
    assert updated["priority"] == "URGENT"

    # 4. Reject with stale version
    stale_app_res = await client.post(
        f"/api/v1/encounters/{enc_id}/approve",
        json={
            "expected_version": 1,
            "notes": updated["notes"],
            "priority": updated["priority"],
            "directives": updated["directives"],
        },
    )
    assert stale_app_res.status_code == 409

    # 5. Approve with correct version
    app_res = await client.post(
        f"/api/v1/encounters/{enc_id}/approve",
        json={
            "expected_version": 2,
            "notes": updated["notes"],
            "priority": updated["priority"],
            "directives": updated["directives"],
        },
    )
    assert app_res.status_code == 200
    approved = app_res.json()
    assert approved["status"] == "approved"
    assert approved["version"] == 3


@pytest.mark.asyncio
async def test_intake_chat_and_draft_flow(client: AsyncClient):
    reg_res = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Maryam Nawaz",
            "age": 35,
            "gender": "F",
            "mrn": "MRN-PK-44812",
            "phone": "+923001234567",
        },
    )
    assert reg_res.status_code == 201
    enc_id = reg_res.json()["encounter_id"]

    # Save intake draft text
    draft_res = await client.put(
        f"/api/v1/encounters/{enc_id}/intake/draft",
        json={"expected_version": 1, "text": "Patient mentions pain in right eye."},
    )
    assert draft_res.status_code == 200
    assert draft_res.json()["text"] == "Patient mentions pain in right eye."
    assert draft_res.json()["version"] == 2

    # Post message
    msg_res = await client.post(
        f"/api/v1/encounters/{enc_id}/intake/messages",
        json={"text": "When did the blurred vision start?"},
    )
    assert msg_res.status_code == 201
    msg = msg_res.json()
    assert msg["sequence"] == 1
    assert msg["text"] == "When did the blurred vision start?"

    # List messages
    list_res = await client.get(f"/api/v1/encounters/{enc_id}/intake/messages")
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1

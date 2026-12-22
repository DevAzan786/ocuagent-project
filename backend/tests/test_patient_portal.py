import json
import uuid

import pytest

from app.core.config import settings
from app.models.entities import ClinicalData, Encounter
from app.modules.reports import assistant


async def patient_login(client, monkeypatch):
    monkeypatch.setattr(settings, "PATIENT_OTP_TEST_MODE", True)
    registered = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Patient test",
            "age": 45,
            "gender": "F",
            "mrn": "PAT-001",
            "phone": "+923001234567",
        },
    )
    assert registered.status_code == 201
    request = await client.post(
        "/api/v1/auth/patient-otp", json={"phone": "+923001234567", "mrn": "PAT-001"}
    )
    assert request.status_code == 200
    code = request.json()["development_otp"]
    verified = await client.post(
        "/api/v1/auth/verify-otp", json={"phone": "+923001234567", "otp": code}
    )
    assert verified.status_code == 200
    headers = {"Authorization": "Bearer " + verified.json()["access_token"]}
    return registered.json(), headers, code, verified.json()["refresh_token"]


@pytest.mark.asyncio
async def test_patient_records_require_authentication(client):
    for path in ["profile", "latest-report", "history", "report-pdf"]:
        assert (await client.get(f"/api/v1/patient/PAT-001/{path}")).status_code == 401
    assert (
        await client.post("/api/v1/auth/verify-otp", json={"phone": "unknown", "otp": "123456"})
    ).status_code == 401


@pytest.mark.asyncio
async def test_patient_otp_ownership_and_approved_report(client, monkeypatch):
    registration, headers, code, _refresh = await patient_login(client, monkeypatch)
    assert (
        await client.post("/api/v1/auth/verify-otp", json={"phone": "+923001234567", "otp": code})
    ).status_code == 401
    assert (await client.get("/api/v1/patient/PAT-001/profile", headers=headers)).json()[
        "name"
    ] == "Patient test"
    assert (await client.get("/api/v1/patient/OTHER/profile", headers=headers)).status_code == 403
    assert (
        await client.get("/api/v1/patient/PAT-001/latest-report", headers=headers)
    ).status_code == 404
    enc = registration["encounter_id"]
    approved = await client.post(
        f"/api/v1/encounters/{enc}/approve",
        json={
            "expected_version": 1,
            "notes": "Recorded clinical findings",
            "priority": "ROUTINE",
            "directives": [],
        },
    )
    assert approved.status_code == 200
    latest = await client.get("/api/v1/patient/PAT-001/latest-report", headers=headers)
    assert latest.json()["clinical_snapshot"]["notes"] == "Recorded clinical findings"
    assert len((await client.get("/api/v1/patient/PAT-001/history", headers=headers)).json()) == 1
    assert (
        await client.get("/api/v1/patient/PAT-001/report-pdf", headers=headers)
    ).content.startswith(b"%PDF")
    # Patient credentials must never authorize the staff agent.
    assert (
        await client.post(f"/api/v1/web/encounters/{enc}/agent", headers=headers, json={})
    ).status_code == 401


@pytest.mark.asyncio
async def test_approved_retinal_predictions_reach_patient_and_assistant(client, db_session, monkeypatch):
    registration, headers, _, _ = await patient_login(client, monkeypatch)
    encounter_id = uuid.UUID(registration["encounter_id"])
    record = await db_session.get(ClinicalData, encounter_id)
    imaging = [{
        "eye": "OS",
        "dr_grade": 2,
        "dr_probabilities": [0.1, 0.1, 0.7, 0.05, 0.05],
        "glaucoma_probability": 0.25,
        "odir_probabilities": {"Normal": 0.2, "AMD": 0.01, "internal_label": 1},
        "model_sha256": "internal_model_fingerprint",
        "overlay_url": "/api/v1/images/internal_asset/overlay",
    }]
    if record is None:
        encounter = await db_session.get(Encounter, encounter_id)
        record = ClinicalData(encounter_id=encounter_id, tenant_id=encounter.tenant_id, payload={})
        db_session.add(record)
    record.payload = {**record.payload, "imaging": imaging}
    await db_session.commit()

    latest_route = "/api/v1/patient/PAT-001/latest-report"
    assert (await client.get(latest_route, headers=headers)).status_code == 404
    approved = await client.post(
        f"/api/v1/encounters/{encounter_id}/approve",
        json={"expected_version": 1, "notes": "", "priority": "ROUTINE", "directives": []},
    )
    assert approved.status_code == 200
    latest = (await client.get(latest_route, headers=headers)).json()
    assert latest["clinical_snapshot"]["imaging"] == imaging
    detail_route = f"/api/v1/patient/PAT-001/reports/{latest['report_id']}"
    details = await client.get(detail_route, headers=headers)
    assert details.json() == latest
    source = latest["retinal_prediction_source"]
    assert "Left eye (OS): Diabetic retinopathy model grade 2 (model score 70.0%)" in source["text"]
    assert "Glaucoma model score 25.0%" in source["text"]
    assert "Normal 20.0%" in source["text"]
    assert "internal" not in source["text"]

    from app.modules.llm import provider

    monkeypatch.setattr(provider, "configured", lambda: True)

    async def fake_model(payload):
        assert json.loads(payload["input"])["report_sections"] == [source]
        return json.dumps({
            "status": "answered",
            "answer": "The model predicted grade 2 for the left eye.",
            "citations": [{"section_id": source["id"], "quote": "Diabetic retinopathy model grade 2"}],
        })

    monkeypatch.setattr(assistant, "request_model", fake_model)
    answer = await client.post(
        "/api/v1/report-assistant/answers",
        headers=headers,
        json={"report_id": latest["report_id"], "question": "What did the retinal model predict?"},
    )
    assert answer.status_code == 200
    assert answer.json()["citations"][0]["title"] == source["title"]


@pytest.mark.asyncio
async def test_patient_booking_request_staff_confirmation_and_cancel(client, monkeypatch):
    _registration, headers, _, _refresh = await patient_login(client, monkeypatch)
    slot = await client.post(
        "/api/v1/appointments/slots",
        json={
            "resource": "Doctor A",
            "start_time": "2030-01-01T09:00:00Z",
            "end_time": "2030-01-01T09:30:00Z",
        },
    )
    assert slot.status_code == 201
    slot_id = slot.json()["slot_id"]
    staff_slots = await client.get("/api/v1/appointments/slots")
    assert staff_slots.status_code == 200
    assert staff_slots.json()[0]["slot_id"] == slot_id
    assert staff_slots.json()[0]["appointment_id"] is None
    overlap = await client.post(
        "/api/v1/appointments/slots",
        json={
            "resource": "Doctor A",
            "start_time": "2030-01-01T09:15:00Z",
            "end_time": "2030-01-01T09:45:00Z",
        },
    )
    assert overlap.status_code == 409
    available = await client.get("/api/v1/appointments/available-slots", headers=headers)
    assert available.json()[0]["slot_id"] == slot_id
    body = {"mrn": "PAT-001", "slot_id": slot_id}
    booked = await client.post("/api/v1/appointments/book", headers=headers, json=body)
    assert booked.status_code == 200
    assert booked.json()["status"] == "requested"
    assert (await client.get("/api/v1/appointments/slots")).json()[0]["appointment_status"] == "requested"
    assert (
        await client.post("/api/v1/appointments/book", headers=headers, json=body)
    ).status_code == 409
    appt = booked.json()["appointment_id"]
    assert (
        await client.patch(
            f"/api/v1/appointments/{appt}", json={"expected_version": 1, "status": "scheduled"}
        )
    ).status_code == 200
    assert (
        await client.patch(
            f"/api/v1/appointments/{appt}", json={"expected_version": 2, "status": "cancelled"}
        )
    ).status_code == 200
    assert (
        len((await client.get("/api/v1/appointments/available-slots", headers=headers)).json()) == 1
    )


@pytest.mark.asyncio
async def test_patient_logout_revokes_access(client, monkeypatch):
    _, headers, _, refresh = await patient_login(client, monkeypatch)
    assert (
        await client.post("/api/v1/auth/patient-logout", headers=headers)
    ).status_code == 204
    assert (await client.get("/api/v1/patient/PAT-001/profile", headers=headers)).status_code == 401
    assert (
        await client.post("/api/v1/auth/patient-refresh", json={"refresh_token": refresh})
    ).status_code == 401


@pytest.mark.asyncio
async def test_patient_logout_revokes_refresh_if_access_token_is_expired(client, monkeypatch):
    _, headers, _, refresh = await patient_login(client, monkeypatch)
    expired_access = {"Authorization": "Bearer expired-access-token"}
    assert (
        await client.post(
            "/api/v1/auth/patient-logout",
            headers=expired_access,
            json={"refresh_token": refresh},
        )
    ).status_code == 204
    assert (await client.get("/api/v1/patient/PAT-001/profile", headers=headers)).status_code == 401
    assert (
        await client.post("/api/v1/auth/patient-refresh", json={"refresh_token": refresh})
    ).status_code == 401

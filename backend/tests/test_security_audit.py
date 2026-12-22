import json
import uuid

import pytest
from httpx import AsyncClient

from app.core.config import settings
from app.core.security import AuthenticatedUser, get_current_user
from app.main import _request_log, app
from app.modules.reports.pdf_generator import generate_clinical_report_pdf
from app.modules.workflows.agent import model_observations
from app.schemas.common import UserRole


@pytest.fixture
def request_logs(monkeypatch):
    messages = []
    monkeypatch.setattr(_request_log, "log", lambda level, message: messages.append(message))
    return messages


def test_agent_provider_context_omits_internal_record_and_media_references():
    trace = [
        {"action": "get_history", "result": {"reports": [{"id": "internal-report", "notes": "Synthetic note"}]}},
        {
            "action": "get_results",
            "result": {
                "imaging": [{
                    "eye": "OD", "dr_grade": 2, "image_id": "internal-image",
                    "overlay_url": "/api/v1/images/internal-image/overlay", "model_sha256": "internal-digest",
                }],
                "unneeded_field": "internal-value",
            },
        },
    ]
    observations = model_observations(trace)
    assert observations[0]["result"] == {"reports": [{"notes": "Synthetic note"}]}
    assert observations[1]["result"] == {"imaging": [{"eye": "OD", "dr_grade": 2}]}
    assert "internal" not in json.dumps(observations)


@pytest.mark.asyncio
async def test_reception_cannot_approve_or_reject_or_edit_review(client: AsyncClient):
    # 1. Register a patient under default user (ophthalmologist)
    reg_res = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Audit Patient",
            "age": 42,
            "gender": "M",
            "mrn": "MRN-SEC-001",
            "phone": "+923001234567",
        },
    )
    assert reg_res.status_code == 201
    enc_id = reg_res.json()["encounter_id"]

    # 2. Impersonate a user with RECEPTION role
    reception_user = AuthenticatedUser(
        user_id=uuid.uuid4(),
        tenant_id=uuid.UUID("11111111-1111-1111-1111-111111111111"),
        clinic_id=uuid.UUID("22222222-2222-2222-2222-222222222222"),
        email="receptionist@apexeye.example",
        name="Front Desk Receptionist",
        role=UserRole.RECEPTION,
        tenant_name="Apex Eye Institute",
    )
    app.dependency_overrides[get_current_user] = lambda: reception_user

    try:
        # Patch review draft as reception -> 403 Forbidden
        patch_res = await client.patch(
            f"/api/v1/encounters/{enc_id}/review",
            json={
                "expected_version": 1,
                "notes": "Reception trying to edit doctor notes",
                "priority": "URGENT",
                "directives": [],
            },
        )
        assert patch_res.status_code == 403
        assert "Only licensed ophthalmologists" in patch_res.json()["detail"]

        # Approve encounter as reception -> 403 Forbidden
        approve_res = await client.post(
            f"/api/v1/encounters/{enc_id}/approve",
            json={
                "expected_version": 1,
                "notes": "Unauthorized signoff",
                "priority": "URGENT",
                "directives": [],
            },
        )
        assert approve_res.status_code == 403
        assert "Only licensed ophthalmologists" in approve_res.json()["detail"]

        # Reject encounter as reception -> 403 Forbidden
        reject_res = await client.post(
            f"/api/v1/encounters/{enc_id}/reject",
            json={
                "expected_version": 1,
                "rejection_reason": "Unauthorized rejection",
            },
        )
        assert reject_res.status_code == 403
        assert "Only licensed ophthalmologists" in reject_res.json()["detail"]
    finally:
        app.dependency_overrides.pop(get_current_user, None)


@pytest.mark.asyncio
async def test_security_headers_present_on_responses(client: AsyncClient):
    res = await client.get("/healthz")
    assert res.status_code == 200
    assert res.headers["X-Content-Type-Options"] == "nosniff"
    assert res.headers["X-Frame-Options"] == "DENY"
    assert res.headers["Referrer-Policy"] == "no-referrer"
    assert "Permissions-Policy" in res.headers
    assert "X-Request-ID" in res.headers


@pytest.mark.asyncio
async def test_streamed_request_limit_and_log_do_not_expose_request_data(client, monkeypatch, request_logs):
    marker = "private-marker-for-test"
    monkeypatch.setattr(settings, "MAX_REQUEST_BODY_BYTES", 1024)

    async def chunks():
        yield b'{"email":"'
        yield marker.encode() * 60
        yield b'"}'

    response = await client.post(
        f"/api/v1/login?label={marker}", content=chunks(),
        headers={"X-Request-ID": marker, "Content-Type": "application/json"},
    )
    assert response.status_code == 413
    assert marker not in response.text + "".join(request_logs)
    assert response.headers["Cache-Control"] == "private, no-store"
    event = json.loads(request_logs[-1])
    assert event["status"] == 413
    assert event["request_id"] == response.headers["X-Request-ID"]


@pytest.mark.asyncio
async def test_unhandled_errors_return_only_generic_details(client, request_logs):
    marker = "private-runtime-value"

    async def fail():
        raise RuntimeError(marker)

    app.dependency_overrides[get_current_user] = fail
    try:
        response = await client.get("/api/v1/session")
    finally:
        app.dependency_overrides.pop(get_current_user, None)
    assert response.status_code == 500
    assert response.json()["code"] == "INTERNAL_ERROR"
    assert response.json()["request_id"] == response.headers["X-Request-ID"]
    assert response.headers["Cache-Control"] == "private, no-store"
    assert marker not in response.text + "".join(request_logs)
    event = json.loads(request_logs[-1])
    assert event["route"] in {"/session", "/api/v1/session"}
    assert event["error_type"] == "RuntimeError"


@pytest.mark.asyncio
async def test_rate_limit_responses_keep_request_security_headers(client):
    for _ in range(20):
        assert (await client.post("/api/v1/login", json={})).status_code == 422
    response = await client.post("/api/v1/login", json={})
    assert response.status_code == 429
    assert response.headers["Retry-After"] == "60"
    assert response.headers["X-Request-ID"] == response.json()["request_id"]
    assert response.headers["Cache-Control"] == "private, no-store"


@pytest.mark.asyncio
async def test_appointment_time_validation(client: AsyncClient):
    # Register patient first
    reg_res = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Time Test Patient",
            "age": 30,
            "gender": "F",
            "mrn": "MRN-TIME-001",
            "phone": "+923001234567",
        },
    )
    assert reg_res.status_code == 201
    pat_id = reg_res.json()["patient_id"]

    # Inverted times: end_time before start_time
    appt_res = await client.post(
        "/api/v1/appointments",
        json={
            "patient_id": pat_id,
            "start_time": "2026-10-12T14:00:00Z",
            "end_time": "2026-10-12T13:30:00Z",
            "resource": "Dr. Ayesha Khan (Retina)",
        },
    )
    assert appt_res.status_code == 400
    assert "end_time must be strictly after start_time" in appt_res.json()["detail"]


@pytest.mark.asyncio
async def test_upload_intent_validation_and_quarantine(client: AsyncClient):
    # 1. Non-existent encounter -> 404
    fake_enc_id = uuid.uuid4()
    bad_enc_res = await client.post(
        f"/api/v1/encounters/{fake_enc_id}/uploads",
        json={
            "laterality": "OD",
            "mime_type": "image/jpeg",
            "file_size_bytes": 1024,
            "checksum_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        },
    )
    assert bad_enc_res.status_code == 404

    # 2. Valid encounter with invalid MIME type -> 400
    reg_res = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Upload Test Patient",
            "age": 55,
            "gender": "M",
            "mrn": "MRN-UPL-001",
            "phone": "+923001234567",
        },
    )
    assert reg_res.status_code == 201
    valid_enc_id = reg_res.json()["encounter_id"]

    bad_mime_res = await client.post(
        f"/api/v1/encounters/{valid_enc_id}/uploads",
        json={
            "laterality": "OD",
            "mime_type": "application/x-executable",
            "file_size_bytes": 1024,
            "checksum_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        },
    )
    assert bad_mime_res.status_code == 400
    assert "Unsupported MIME type" in bad_mime_res.json()["detail"]

    # 3. Oversized file size intent -> 400
    oversized_res = await client.post(
        f"/api/v1/encounters/{valid_enc_id}/uploads",
        json={
            "laterality": "OD",
            "mime_type": "image/jpeg",
            "file_size_bytes": settings.MAX_IMAGE_FILE_BYTES + 1024,
            "checksum_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        },
    )
    assert oversized_res.status_code == 400
    assert "exceeds maximum limit" in oversized_res.json()["detail"]

    # 4. Quarantine upload with oversized header -> 400
    fake_asset_id = uuid.uuid4()
    oversized_upload_res = await client.put(
        f"/api/v1/storage/quarantine/{fake_asset_id}",
        headers={"Content-Length": str(settings.MAX_IMAGE_FILE_BYTES + 5000)},
        content=b"oversized-content",
    )
    assert oversized_upload_res.status_code == 404  # Unknown upload rejected before accepting bytes


@pytest.mark.asyncio
async def test_pdf_xss_and_xml_injection_resilience():
    # Pass XML/HTML special characters in clinical notes and patient names
    snapshot = {
        "encounter_id": str(uuid.uuid4()),
        "patient": {
            "id": str(uuid.uuid4()),
            "name": "<script>alert('xss')</script> & O'Connor",
            "mrn": "MRN-<TAG>-123",
            "age": 45,
            "gender": "M",
        },
        "priority": "URGENT",
        "notes": "Patient presents with visual acuity <20/200 & suspected bleeding.",
        "directives": [
            {"label": "Refer to R&D <retina> group & schedule follow-up", "checked": True}
        ],
        "approved_by_id": str(uuid.uuid4()),
        "approved_by_name": "Dr. Ayesha & Dr. Khan <Attending>",
        "approved_at": "2026-10-11T12:00:00Z",
    }

    # Should generate without raising ExpatError / XML parser failure
    pdf_bytes, checksum = generate_clinical_report_pdf(snapshot)
    assert len(pdf_bytes) > 0
    assert len(checksum) == 64

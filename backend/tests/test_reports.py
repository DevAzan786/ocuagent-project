import hashlib
import uuid

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_report_generation_and_retrieval(client: AsyncClient):
    # 1. Register a patient and create an encounter
    reg_res = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Fatima Zahra",
            "age": 52,
            "gender": "F",
            "mrn": "MRN-REP-001",
            "phone": "+923001234567",
        },
    )
    assert reg_res.status_code == 201
    enc_id = reg_res.json()["encounter_id"]
    pat_id = reg_res.json()["patient_id"]

    # 2. Approve the encounter
    app_res = await client.post(
        f"/api/v1/encounters/{enc_id}/approve",
        json={
            "expected_version": 1,
            "notes": "Bilateral fundus screening completed. Stage 2 NPDR OS.",
            "priority": "MODERATE",
            "directives": [
                {"id": "d1", "label": "Anti-VEGF Referral", "checked": True},
                {"id": "d2", "label": "3-Month Follow-up", "checked": True},
            ],
            "override_reason": "Clinical confirmation of biomarker findings",
        },
    )
    assert app_res.status_code == 200
    assert app_res.json()["status"] == "approved"

    # 3. List reports
    list_res = await client.get("/api/v1/reports")
    assert list_res.status_code == 200
    reports = list_res.json()
    assert len(reports) >= 1
    target_report = next(r for r in reports if r["encounter_id"] == enc_id)
    assert target_report["patient_name"] == "Fatima Zahra"
    assert target_report["mrn"] == "MRN-REP-001"
    assert target_report["version"] == 1
    assert target_report["status"] == "approved"
    rep_id = target_report["id"]

    # 4. Get report details & snapshot
    detail_res = await client.get(f"/api/v1/reports/{rep_id}")
    assert detail_res.status_code == 200
    detail = detail_res.json()
    assert detail["id"] == rep_id
    assert detail["patient_id"] == pat_id
    assert detail["version"] == 1
    assert "checksum_sha256" in detail
    assert len(detail["checksum_sha256"]) == 64
    snap = detail["clinical_snapshot"]
    assert snap["patient"]["name"] == "Fatima Zahra"
    assert snap["priority"] == "MODERATE"
    assert snap["notes"] == "Bilateral fundus screening completed. Stage 2 NPDR OS."
    assert len(snap["directives"]) == 2

    # 5. Download generated PDF
    pdf_res = await client.get(f"/api/v1/reports/{rep_id}/pdf")
    assert pdf_res.status_code == 200
    assert pdf_res.headers["content-type"] == "application/pdf"
    pdf_bytes = pdf_res.content
    assert pdf_bytes.startswith(b"%PDF-")
    # Verify deterministic SHA-256 matches stored checksum
    computed_sha = hashlib.sha256(pdf_bytes).hexdigest()
    assert computed_sha == detail["checksum_sha256"]

    # 6. Check patient longitudinal history
    hist_res = await client.get(f"/api/v1/patients/{pat_id}/history")
    assert hist_res.status_code == 200
    history = hist_res.json()
    assert len(history) >= 1
    hist_item = next(h for h in history if h["encounter_id"] == enc_id)
    assert hist_item["report_id"] == rep_id
    assert hist_item["status"] == "approved"
    assert hist_item["priority"] == "MODERATE"
    assert "Signed report v1" in hist_item["summary"]


@pytest.mark.asyncio
async def test_report_not_found(client: AsyncClient):
    random_id = uuid.uuid4()
    res = await client.get(f"/api/v1/reports/{random_id}")
    assert res.status_code == 404

    pdf_res = await client.get(f"/api/v1/reports/{random_id}/pdf")
    assert pdf_res.status_code == 404

    hist_res = await client.get(f"/api/v1/patients/{random_id}/history")
    assert hist_res.status_code == 404

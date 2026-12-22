import uuid

import pytest
from httpx import AsyncClient

from app.core.security import AuthenticatedUser, get_current_user
from app.main import app
from app.schemas.common import UserRole


@pytest.mark.asyncio
async def test_cross_tenant_isolation(client: AsyncClient):
    tenant_a_id = uuid.UUID("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa")
    tenant_b_id = uuid.UUID("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb")

    user_a = AuthenticatedUser(
        user_id=uuid.uuid4(),
        tenant_id=tenant_a_id,
        clinic_id=uuid.uuid4(),
        email="doctor.a@tenant-a.com",
        name="Dr. Alice",
        role=UserRole.OPHTHALMOLOGIST,
        tenant_name="Hospital Alpha",
    )

    user_b = AuthenticatedUser(
        user_id=uuid.uuid4(),
        tenant_id=tenant_b_id,
        clinic_id=uuid.uuid4(),
        email="doctor.b@tenant-b.com",
        name="Dr. Bob",
        role=UserRole.OPHTHALMOLOGIST,
        tenant_name="Hospital Beta",
    )

    # 1. As Tenant A: Create a patient and encounter
    app.dependency_overrides[get_current_user] = lambda: user_a
    reg_res = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Alpha Patient",
            "age": 45,
            "gender": "M",
            "mrn": "MRN-ALPHA-001",
            "phone": "+923001234567",
        },
    )
    assert reg_res.status_code == 201
    enc_a_id = reg_res.json()["encounter_id"]
    pat_a_id = reg_res.json()["patient_id"]

    # Tenant A approves encounter -> generates report
    app_res = await client.post(
        f"/api/v1/encounters/{enc_a_id}/approve",
        json={
            "expected_version": 1,
            "notes": "Alpha findings",
            "priority": "URGENT",
            "directives": [],
            "override_reason": "Urgent triage confirmed by clinician.",
        },
    )
    assert app_res.status_code == 200

    # Tenant A gets reports list and finds their report
    reports_res = await client.get("/api/v1/reports")
    assert reports_res.status_code == 200
    assert len(reports_res.json()) >= 1
    rep_a_id = reports_res.json()[0]["id"]

    # 2. Switch context to Tenant B
    app.dependency_overrides[get_current_user] = lambda: user_b

    # Tenant B tries to access Tenant A's patient -> 404
    p_res = await client.get(f"/api/v1/patients/{pat_a_id}")
    assert p_res.status_code == 404

    # Tenant B lists patients -> cannot see Tenant A's patient
    pat_list = await client.get("/api/v1/patients")
    assert pat_list.status_code == 200
    assert all(p["id"] != pat_a_id for p in pat_list.json())

    # Tenant B tries to access Tenant A's review draft -> 404
    rev_res = await client.get(f"/api/v1/encounters/{enc_a_id}/review")
    assert rev_res.status_code == 404

    # Tenant B tries to approve Tenant A's encounter -> 404
    hack_approve = await client.post(
        f"/api/v1/encounters/{enc_a_id}/approve",
        json={
            "expected_version": 2,
            "notes": "Malicious edit",
            "priority": "ROUTINE",
            "directives": [],
        },
    )
    assert hack_approve.status_code == 404

    # Tenant B lists worklist -> empty (cannot see Tenant A's encounter)
    wl_res = await client.get("/api/v1/worklist")
    assert wl_res.status_code == 200
    assert all(item["id"] != enc_a_id for item in wl_res.json())

    # Tenant B tries to access Tenant A's report details -> 404
    rep_detail = await client.get(f"/api/v1/reports/{rep_a_id}")
    assert rep_detail.status_code == 404

    # Tenant B tries to download Tenant A's PDF -> 404
    rep_pdf = await client.get(f"/api/v1/reports/{rep_a_id}/pdf")
    assert rep_pdf.status_code == 404

    # Tenant B lists reports -> empty
    b_reports = await client.get("/api/v1/reports")
    assert b_reports.status_code == 200
    assert all(r["id"] != rep_a_id for r in b_reports.json())

    # Tenant B tries to access Tenant A's longitudinal history -> 404
    hist_res = await client.get(f"/api/v1/patients/{pat_a_id}/history")
    assert hist_res.status_code == 404

    # Reset dependency overrides
    app.dependency_overrides.pop(get_current_user, None)

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_tenant_usage_ledger(client: AsyncClient):
    # 1. Initial usage
    usage_res = await client.get("/api/v1/tenant/usage")
    assert usage_res.status_code == 200
    usage_data = usage_res.json()
    assert "total_approved_encounters" in usage_data
    initial_count = usage_data["total_approved_encounters"]
    assert usage_data["scan_quota"] == 500

    # 2. Register & approve an encounter
    reg_res = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Usage Test Patient",
            "age": 40,
            "gender": "M",
            "mrn": "MRN-USAGE-101",
            "phone": "+923001234567",
        },
    )
    assert reg_res.status_code == 201
    enc_id = reg_res.json()["encounter_id"]

    app_res = await client.post(
        f"/api/v1/encounters/{enc_id}/approve",
        json={
            "expected_version": 1,
            "notes": "Billable encounter approved",
            "priority": "ROUTINE",
            "directives": [],
        },
    )
    assert app_res.status_code == 200

    # 3. Usage ledger increments
    new_usage_res = await client.get("/api/v1/tenant/usage")
    assert new_usage_res.status_code == 200
    new_usage_data = new_usage_res.json()
    assert new_usage_data["total_approved_encounters"] == initial_count + 1
    assert new_usage_data["usage_percent"] > 0

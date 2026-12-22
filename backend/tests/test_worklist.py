from datetime import UTC, datetime, timedelta, timezone

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_worklist_and_dashboard_summary(client: AsyncClient):
    # Register urgent patient
    u_res = await client.post(
        "/api/v1/registrations",
        json={"name": "Urgent Patient", "age": 60, "gender": "M", "mrn": "MRN-URG-01", "phone": "+923001234567"},
    )
    assert u_res.status_code == 201
    u_enc_id = u_res.json()["encounter_id"]

    # Set priority to URGENT
    await client.patch(
        f"/api/v1/encounters/{u_enc_id}/review",
        json={
            "expected_version": 1,
            "notes": "Emergency retinal tear suspected",
            "priority": "URGENT",
            "directives": [],
            "override_reason": "Clinician confirms urgent retinal concern.",
        },
    )

    # Register routine patient
    r_res = await client.post(
        "/api/v1/registrations",
        json={"name": "Routine Patient", "age": 30, "gender": "F", "mrn": "MRN-ROU-01", "phone": "+923001234567"},
    )
    assert r_res.status_code == 201

    # Check worklist ordering: URGENT should be first
    wl_res = await client.get("/api/v1/worklist")
    assert wl_res.status_code == 200
    items = wl_res.json()
    assert len(items) >= 2
    assert items[0]["priority"] == "URGENT"

    # Check dashboard summary
    dash_res = await client.get("/api/v1/dashboard/summary")
    assert dash_res.status_code == 200
    dash = dash_res.json()
    assert dash["total_active"] >= 2
    assert dash["urgent_count"] >= 1

    # Sign off (approve) urgent patient -> should leave pending worklist
    app_res = await client.post(
        f"/api/v1/encounters/{u_enc_id}/approve",
        json={
            "expected_version": 2,
            "notes": "Emergency retinal tear suspected",
            "priority": "URGENT",
            "directives": [],
        },
    )
    assert app_res.status_code == 200

    # Verify urgent patient left pending queue
    wl_after = await client.get("/api/v1/worklist")
    pending_ids = [it["id"] for it in wl_after.json()]
    assert u_enc_id not in pending_ids


@pytest.mark.asyncio
async def test_dashboard_counts_only_elapsed_scheduled_appointments_for_its_tenant(client, db_session):
    from app.models.entities import Appointment, Patient, Tenant

    registered = await client.post(
        "/api/v1/registrations",
        json={"name": "Schedule Test", "age": 40, "gender": "F", "mrn": "OVERDUE-TEST", "phone": "+12025550123"},
    )
    assert registered.status_code == 201
    from uuid import UUID

    patient = await db_session.get(Patient, UUID(registered.json()["patient_id"]))
    now = datetime.now(UTC)
    offset = timezone(timedelta(hours=5))
    scheduled = await client.post(
        "/api/v1/appointments",
        json={
            "patient_id": str(patient.id),
            "start_time": (now - timedelta(hours=2)).astimezone(offset).isoformat(),
            "end_time": (now - timedelta(hours=1)).astimezone(offset).isoformat(),
        },
    )
    assert scheduled.status_code == 201

    tenant = Tenant(name="Unrelated clinic")
    db_session.add(tenant)
    await db_session.flush()
    other = Patient(tenant_id=tenant.id, mrn="OTHER", name="Other Test", age=40, gender="F")
    db_session.add(other)
    await db_session.flush()
    for person, status, end in [
        (patient, "scheduled", now + timedelta(minutes=15)),
        (patient, "requested", now - timedelta(minutes=15)),
        (patient, "completed", now - timedelta(minutes=15)),
        (patient, "cancelled", now - timedelta(minutes=15)),
        (other, "scheduled", now - timedelta(minutes=15)),
    ]:
        db_session.add(Appointment(
            tenant_id=person.tenant_id, patient_id=person.id, status=status,
            start_time=end - timedelta(minutes=30), end_time=end,
        ))
    await db_session.commit()

    result = await client.get("/api/v1/dashboard/summary")
    assert result.json()["overdue_appointments_count"] == 1
    closed = await client.patch(
        f"/api/v1/appointments/{scheduled.json()['id']}",
        json={"expected_version": 1, "status": "completed"},
    )
    assert closed.status_code == 200
    result = await client.get("/api/v1/dashboard/summary")
    assert result.json()["overdue_appointments_count"] == 0

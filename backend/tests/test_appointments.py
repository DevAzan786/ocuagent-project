from datetime import UTC, datetime, timedelta

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_appointment_booking_and_conflict(client: AsyncClient):
    # 1. Register a patient
    reg_res = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Kamran Akmal",
            "age": 42,
            "gender": "M",
            "mrn": "MRN-PK-55611",
            "phone": "+923001234567",
        },
    )
    assert reg_res.status_code == 201
    pat_id = reg_res.json()["patient_id"]

    start = datetime.now(UTC) + timedelta(days=1)
    end = start + timedelta(minutes=30)

    # 2. Book appointment
    booking_res = await client.post(
        "/api/v1/appointments",
        json={
            "patient_id": pat_id,
            "start_time": start.isoformat(),
            "end_time": end.isoformat(),
            "resource": "Dr. Ayesha Khan (Retina)",
        },
    )
    assert booking_res.status_code == 201
    appt = booking_res.json()
    assert appt["patient_name"] == "Kamran Akmal"
    assert appt["resource"] == "Dr. Ayesha Khan (Retina)"

    # 3. Attempt overlapping booking for the same resource
    conflict_res = await client.post(
        "/api/v1/appointments",
        json={
            "patient_id": pat_id,
            "start_time": (start + timedelta(minutes=10)).isoformat(),
            "end_time": (end + timedelta(minutes=10)).isoformat(),
            "resource": "Dr. Ayesha Khan (Retina)",
        },
    )
    assert conflict_res.status_code == 409
    assert conflict_res.json()["code"] == "CONFLICT"

    # 4. List appointments
    list_res = await client.get("/api/v1/appointments")
    assert list_res.status_code == 200
    assert len(list_res.json()) >= 1

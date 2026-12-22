import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_session_and_memberships(client: AsyncClient):
    # Session details
    ses_res = await client.get("/api/v1/session")
    assert ses_res.status_code == 200
    session_data = ses_res.json()
    assert session_data["email"] == "dr.ayesha@apexeye.example"
    assert session_data["role"] == "OPHTHALMOLOGIST"
    assert session_data["active_tenant_name"] == "Apex Eye Institute"

    # Memberships
    mem_res = await client.get("/api/v1/memberships")
    assert mem_res.status_code == 200
    memberships = mem_res.json()
    assert len(memberships) >= 1
    assert memberships[0]["tenant_name"] == "Apex Eye Institute"

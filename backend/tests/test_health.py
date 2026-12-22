import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_healthz(client: AsyncClient):
    response = await client.get("/healthz")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_api_v1_health(client: AsyncClient):
    response = await client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "timestamp" in data
    assert "version" in data


@pytest.mark.asyncio
async def test_acceleration_status(client: AsyncClient):
    response = await client.get("/api/v1/system/acceleration")
    assert response.status_code == 200
    data = response.json()
    assert "torch_version" in data
    assert "cuda_available" in data
    assert "device" in data
    assert "device_count" in data

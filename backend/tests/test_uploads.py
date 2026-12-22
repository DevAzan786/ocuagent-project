import hashlib
import io

import pytest
from httpx import AsyncClient
from PIL import Image


@pytest.mark.asyncio
async def test_full_image_upload_lifecycle(client: AsyncClient):
    # 1. Register a patient to create an encounter
    reg_res = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Nadia Jameel",
            "age": 51,
            "gender": "F",
            "mrn": "MRN-IMG-8821",
            "phone": "+923001234567",
        },
    )
    assert reg_res.status_code == 201
    enc_id = reg_res.json()["encounter_id"]

    # 2. Check upload policy
    pol_res = await client.get("/api/v1/upload-policy")
    assert pol_res.status_code == 200
    assert pol_res.json()["max_bytes"] == 25 * 1024 * 1024
    assert "image/jpeg" in pol_res.json()["allowed_mime_types"]

    image_buffer = io.BytesIO()
    Image.new("RGB", (32, 24), "red").save(image_buffer, format="JPEG")
    fake_jpeg_bytes = image_buffer.getvalue()

    # 3. Request upload intent for OD (Right eye)
    intent_res = await client.post(
        f"/api/v1/encounters/{enc_id}/uploads",
        json={
            "laterality": "OD",
            "mime_type": "image/jpeg",
            "file_size_bytes": len(fake_jpeg_bytes),
            "checksum_sha256": hashlib.sha256(fake_jpeg_bytes).hexdigest(),
        },
    )
    assert intent_res.status_code == 201
    intent = intent_res.json()
    asset_id = intent["asset_id"]
    upload_url = intent["upload_url"]

    # 4. Upload raw bytes to storage quarantine endpoint
    upload_res = await client.put(upload_url, content=fake_jpeg_bytes)
    assert upload_res.status_code == 200
    assert upload_res.json()["status"] == "uploaded"

    # 5. Complete upload
    comp_res = await client.post(
        f"/api/v1/uploads/{asset_id}/complete?encounter_id={enc_id}&laterality=OD"
    )
    assert comp_res.status_code == 200
    asset = comp_res.json()
    assert asset["id"] == asset_id
    assert asset["laterality"] == "OD"
    assert asset["status"] == "valid"

    content = await client.get(f"/api/v1/images/{asset_id}/content")
    assert content.content == fake_jpeg_bytes
    assert asset["dimensions"] == {"width": 32, "height": 24}


@pytest.mark.asyncio
async def test_upload_rejects_corruption_and_eye_mismatch_before_marking_asset_valid(
    client: AsyncClient,
):
    registration = await client.post(
        "/api/v1/registrations",
        json={
            "name": "Image Integrity Patient",
            "age": 47,
            "gender": "F",
            "mrn": "MRN-IMG-INTEGRITY",
            "phone": "+923001234567",
        },
    )
    assert registration.status_code == 201
    encounter_id = registration.json()["encounter_id"]

    image_buffer = io.BytesIO()
    Image.new("RGB", (40, 32), "blue").save(image_buffer, format="JPEG")
    image_bytes = image_buffer.getvalue()
    intent_response = await client.post(
        f"/api/v1/encounters/{encounter_id}/uploads",
        json={
            "laterality": "OD",
            "mime_type": "image/jpeg",
            "file_size_bytes": len(image_bytes),
            "checksum_sha256": hashlib.sha256(image_bytes).hexdigest(),
        },
    )
    assert intent_response.status_code == 201
    intent = intent_response.json()

    corrupted_bytes = bytearray(image_bytes)
    corrupted_bytes[-1] ^= 0x01
    rejected_upload = await client.put(intent["upload_url"], content=bytes(corrupted_bytes))
    assert rejected_upload.status_code == 400
    assert "checksum" in rejected_upload.json()["detail"].lower()

    accepted_upload = await client.put(intent["upload_url"], content=image_bytes)
    assert accepted_upload.status_code == 200
    wrong_eye = await client.post(
        f"/api/v1/uploads/{intent['asset_id']}/complete?encounter_id={encounter_id}&laterality=OS"
    )
    assert wrong_eye.status_code == 400

    completed = await client.post(
        f"/api/v1/uploads/{intent['asset_id']}/complete?encounter_id={encounter_id}&laterality=OD"
    )
    assert completed.status_code == 200
    assert completed.json()["status"] == "valid"
    duplicate_upload = await client.put(intent["upload_url"], content=image_bytes)
    assert duplicate_upload.status_code == 400

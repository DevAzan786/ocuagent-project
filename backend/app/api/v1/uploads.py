import hashlib
import io
import uuid
from datetime import UTC, datetime, timedelta
from pathlib import Path

from fastapi import APIRouter, Depends, Request, status
from fastapi.responses import FileResponse
from PIL import Image, UnidentifiedImageError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.errors import NotFoundException, ValidationException
from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_db
from app.models.entities import Encounter, ImageAsset
from app.schemas.common import Laterality
from app.schemas.images import (
    Dimensions,
    ImageAssetResponse,
    UploadIntentRequest,
    UploadIntentResponse,
    UploadPolicyResponse,
)

router = APIRouter(tags=["Images"])


def asset_path(asset):
    return Path(settings.STORAGE_DIR).resolve() / str(asset.tenant_id) / f"{asset.id}.image"


async def owned_asset(db, user, asset_id):
    asset = await db.scalar(
        select(ImageAsset).where(ImageAsset.id == asset_id, ImageAsset.tenant_id == user.tenant_id)
    )
    if not asset:
        raise NotFoundException("Image", str(asset_id))
    return asset


@router.put("/storage/quarantine/{asset_id}", status_code=status.HTTP_200_OK)
async def upload_quarantine_asset(
    asset_id: uuid.UUID,
    request: Request,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    asset = await owned_asset(db, user, asset_id)
    if asset.status != "pending":
        raise ValidationException("This upload intent has already been used.")
    if datetime.now(UTC) - asset.created_at.replace(tzinfo=UTC) > timedelta(minutes=15):
        raise ValidationException("Upload intent expired.")
    content_length_header = request.headers.get("content-length")
    if content_length_header:
        try:
            content_length = int(content_length_header)
            if content_length > settings.MAX_IMAGE_FILE_BYTES:
                raise ValidationException(
                    f"Payload size {content_length} exceeds maximum limit of {settings.MAX_IMAGE_FILE_BYTES} bytes."
                )
        except ValueError:
            raise ValidationException("Invalid Content-Length header.")

    body = bytearray()
    async for chunk in request.stream():
        body.extend(chunk)
        if len(body) > settings.MAX_IMAGE_FILE_BYTES:
            raise ValidationException("Image exceeds upload limit.")
    if len(body) > settings.MAX_IMAGE_FILE_BYTES:
        raise ValidationException(
            f"Uploaded payload {len(body)} bytes exceeds maximum limit of {settings.MAX_IMAGE_FILE_BYTES} bytes."
        )

    if (
        len(body) != asset.file_size_bytes
        or hashlib.sha256(body).hexdigest() != asset.checksum_sha256
    ):
        raise ValidationException("Image length or checksum does not match upload intent.")
    try:
        with Image.open(io.BytesIO(body)) as image:
            width, height = image.size
            actual_mime = Image.MIME.get(image.format)
            if width * height > 40_000_000 or min(width, height) < 16:
                raise ValueError("Unsupported image dimensions")
            image.verify()
        if actual_mime != asset.mime_type:
            raise ValueError("MIME mismatch")
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError) as exc:
        raise ValidationException("Invalid or unsupported retinal image.") from exc
    path = asset_path(asset)
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(f".{uuid.uuid4()}.tmp")
    temporary.write_bytes(body)
    temporary.replace(path)
    asset.status = "uploaded"
    asset.dimensions_width, asset.dimensions_height = width, height
    await db.commit()
    return {"status": "uploaded", "asset_id": str(asset_id), "received_bytes": len(body)}


@router.get("/upload-policy", response_model=UploadPolicyResponse)
async def get_upload_policy():
    return UploadPolicyResponse(
        max_bytes=settings.MAX_IMAGE_FILE_BYTES,
        allowed_mime_types=settings.ALLOWED_IMAGE_MIME_TYPES,
    )


@router.post(
    "/encounters/{id}/uploads",
    response_model=UploadIntentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def request_upload_intent(
    id: uuid.UUID,
    req: UploadIntentRequest,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Verify encounter exists and belongs to current tenant
    res = await db.execute(
        select(Encounter).where(
            Encounter.tenant_id == user.tenant_id,
            Encounter.id == id,
        )
    )
    encounter = res.scalar_one_or_none()
    if not encounter:
        raise NotFoundException("Encounter", str(id))

    if req.mime_type not in settings.ALLOWED_IMAGE_MIME_TYPES:
        raise ValidationException(
            f"Unsupported MIME type '{req.mime_type}'. Allowed types: {settings.ALLOWED_IMAGE_MIME_TYPES}"
        )

    if req.file_size_bytes <= 0 or req.file_size_bytes > settings.MAX_IMAGE_FILE_BYTES:
        raise ValidationException(
            f"File size {req.file_size_bytes} bytes exceeds maximum limit of {settings.MAX_IMAGE_FILE_BYTES} bytes."
        )

    if len(req.checksum_sha256) != 64 or not all(
        c in "0123456789abcdefABCDEF" for c in req.checksum_sha256
    ):
        raise ValidationException("Invalid SHA256 checksum format.")

    asset_id = uuid.uuid4()
    expires = datetime.now(UTC) + timedelta(minutes=15)
    upload_url = f"/api/v1/storage/quarantine/{asset_id}"
    db.add(
        ImageAsset(
            id=asset_id,
            tenant_id=user.tenant_id,
            encounter_id=id,
            laterality=req.laterality.value,
            mime_type=req.mime_type,
            file_size_bytes=req.file_size_bytes,
            checksum_sha256=req.checksum_sha256.lower(),
            status="pending",
        )
    )
    await db.commit()

    return UploadIntentResponse(
        asset_id=asset_id,
        upload_url=upload_url,
        method="PUT",
        headers={"Content-Type": req.mime_type},
        expires_at=expires.isoformat(),
    )


@router.post("/uploads/{id}/complete", response_model=ImageAssetResponse)
async def complete_upload(
    id: uuid.UUID,
    encounter_id: uuid.UUID,
    laterality: Laterality,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Verify encounter exists and belongs to current tenant
    res = await db.execute(
        select(Encounter).where(
            Encounter.tenant_id == user.tenant_id,
            Encounter.id == encounter_id,
        )
    )
    encounter = res.scalar_one_or_none()
    if not encounter:
        raise NotFoundException("Encounter", str(encounter_id))

    asset = await owned_asset(db, user, id)
    if asset.encounter_id != encounter_id or asset.laterality != laterality.value:
        raise ValidationException("Upload does not belong to this encounter and eye.")
    if asset.status not in {"uploaded", "valid"} or not asset_path(asset).is_file():
        raise ValidationException("Upload image bytes before completing the upload.")
    asset.status = "valid"
    await db.commit()
    await db.refresh(asset)

    return ImageAssetResponse(
        id=asset.id,
        encounter_id=asset.encounter_id,
        laterality=Laterality(asset.laterality),
        status=asset.status,
        dimensions=Dimensions(
            width=asset.dimensions_width,
            height=asset.dimensions_height,
        ),
    )


@router.get("/images/{id}/content")
async def image_content(
    id: uuid.UUID,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    asset = await owned_asset(db, user, id)
    if asset.status != "valid" or not asset_path(asset).is_file():
        raise NotFoundException("Image content", str(id))
    return FileResponse(
        asset_path(asset),
        media_type=asset.mime_type,
        headers={"Cache-Control": "private, no-store"},
    )


@router.get("/encounters/{id}/images")
async def list_images(
    id: uuid.UUID,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    assets = (
        await db.scalars(
            select(ImageAsset).where(
                ImageAsset.tenant_id == user.tenant_id, ImageAsset.encounter_id == id
            )
        )
    ).all()
    return [
        {
            "id": str(a.id),
            "laterality": a.laterality,
            "status": a.status,
            "url": f"/api/v1/images/{a.id}/content",
        }
        for a in assets
    ]


@router.get("/images/{id}/overlay")
async def overlay(
    id: uuid.UUID,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    asset = await owned_asset(db, user, id)
    path = asset_path(asset).with_suffix(".cam.png")
    if not path.is_file():
        raise NotFoundException("DR attention overlay", str(id))
    return FileResponse(
        path, media_type="image/png", headers={"Cache-Control": "private, no-store"}
    )

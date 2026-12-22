import uuid

from pydantic import BaseModel, ConfigDict

from app.schemas.common import Laterality


class UploadPolicyResponse(BaseModel):
    max_bytes: int
    allowed_mime_types: list[str]


class UploadIntentRequest(BaseModel):
    laterality: Laterality
    mime_type: str
    file_size_bytes: int
    checksum_sha256: str


class UploadIntentResponse(BaseModel):
    asset_id: uuid.UUID
    upload_url: str
    method: str = "PUT"
    headers: dict[str, str] = {}
    expires_at: str


class Dimensions(BaseModel):
    width: int | None = None
    height: int | None = None


class ImageAssetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    encounter_id: uuid.UUID
    laterality: Laterality
    status: str
    dimensions: Dimensions

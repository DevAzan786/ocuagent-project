import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.schemas.common import Gender


class PatientIdentity(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    encounterId: uuid.UUID
    mrn: str
    name: str
    age: int
    gender: Gender


class PatientResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    tenant_id: uuid.UUID
    mrn: str
    name: str
    age: int
    gender: Gender
    phone: str | None = None
    created_at: datetime

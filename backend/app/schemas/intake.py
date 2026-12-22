import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class IntakeMessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    sequence: int
    role: str
    text: str
    timestamp: datetime


class IntakeMessageCreate(BaseModel):
    client_message_id: str | None = None
    text: str


class IntakeDraftResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    encounter_id: uuid.UUID
    version: int
    text: str
    updated_at: datetime


class IntakeDraftSave(BaseModel):
    expected_version: int
    text: str


class IntakeSummaryResponse(BaseModel):
    chief_complaint: str
    onset: str
    systemic_conditions: list[str]
    extraction_revision: int

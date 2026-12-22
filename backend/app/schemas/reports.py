import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class ReportVersionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    encounter_id: uuid.UUID
    patient_id: uuid.UUID
    version: int
    status: str
    approved_by: uuid.UUID
    approved_at: datetime
    checksum_sha256: str
    clinical_snapshot: dict[str, Any]


class ReportListItem(BaseModel):
    id: uuid.UUID
    encounter_id: uuid.UUID
    patient_name: str
    mrn: str
    version: int
    status: str
    approved_at: datetime


class LongitudinalHistoryItem(BaseModel):
    encounter_id: uuid.UUID
    report_id: uuid.UUID | None = None
    date: datetime
    status: str
    priority: str
    summary: str

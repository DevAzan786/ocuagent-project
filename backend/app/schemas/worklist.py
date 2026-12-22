import uuid

from pydantic import BaseModel

from app.schemas.common import EncounterStatus, Gender, Priority


class WorklistItemResponse(BaseModel):
    id: uuid.UUID
    mrn: str
    patient_name: str
    age: int
    gender: Gender
    priority: Priority
    wait_minutes: int
    status: EncounterStatus
    stage: str


class DashboardSummaryResponse(BaseModel):
    total_active: int
    urgent_count: int
    moderate_count: int
    routine_count: int
    awaiting_review_count: int
    overdue_appointments_count: int

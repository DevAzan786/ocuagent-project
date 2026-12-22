import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, field_validator

from app.modules.scheduling import appointment_time_utc


class AppointmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    patient_id: uuid.UUID
    patient_name: str
    mrn: str
    age: int
    gender: str
    start_time: datetime
    end_time: datetime
    resource: str
    status: str
    version: int

    @field_validator("start_time", "end_time")
    @classmethod
    def as_utc(cls, value: datetime) -> datetime:
        return appointment_time_utc(value)


class AppointmentCreate(BaseModel):
    patient_id: uuid.UUID
    start_time: datetime
    end_time: datetime
    resource: str | None = "Dr. Ayesha Khan (Retina)"

import uuid
from datetime import datetime

from pydantic import BaseModel, Field, field_validator

from app.core.phone import normalize_patient_phone
from app.schemas.common import Gender
from app.schemas.patient import PatientIdentity


class RegistrationDraftPayload(BaseModel):
    name: str | None = ""
    age: int | None = None
    gender: Gender | None = None
    phone: str | None = ""
    mrn: str | None = ""
    referring_physician: str = Field(default="", max_length=255)
    symptoms_description: str = Field(default="", max_length=3000)
    duration: str = Field(default="", max_length=255)
    eye_affected: str = Field(default="", max_length=20)
    diabetes_status: str = Field(default="", max_length=255)
    blood_pressure: str = Field(default="", max_length=255)
    eye_history: str = Field(default="", max_length=3000)


class RegistrationClinicalData(BaseModel):
    referring_physician: str = Field(default="", max_length=255)
    symptoms_description: str = Field(default="", max_length=3000)
    duration: str = Field(default="", max_length=255)
    eye_affected: str = Field(default="", max_length=20)
    diabetes_status: str = Field(default="", max_length=255)
    blood_pressure: str = Field(default="", max_length=255)
    eye_history: str = Field(default="", max_length=3000)


class RegistrationDraftResponse(BaseModel):
    id: uuid.UUID
    version: int
    payload: RegistrationDraftPayload
    updated_at: datetime


class RegistrationDraftUpdate(BaseModel):
    expected_version: int
    payload: RegistrationDraftPayload


class PatientRegistrationRequest(BaseModel):
    name: str = Field(..., min_length=1)
    age: int = Field(..., ge=0, le=130)
    gender: Gender
    mrn: str = Field(..., min_length=1)
    phone: str = Field(..., min_length=7, max_length=50, pattern=r"^\+?[0-9() .-]{7,50}$")
    registration_data: RegistrationClinicalData = Field(default_factory=RegistrationClinicalData)
    draft_id: uuid.UUID | None = None

    @field_validator("phone")
    @classmethod
    def normalize_phone(cls, value: str) -> str:
        return normalize_patient_phone(value)


class PatientRegistrationResponse(BaseModel):
    patient_id: uuid.UUID
    encounter_id: uuid.UUID
    identity: PatientIdentity

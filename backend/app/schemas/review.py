from pydantic import BaseModel, Field

from app.schemas.common import EncounterStatus, Priority


class CareDirective(BaseModel):
    id: str
    label: str
    checked: bool


class ReviewDraftResponse(BaseModel):
    version: int
    status: EncounterStatus
    priority: Priority
    notes: str
    directives: list[CareDirective]


class ReviewDraftUpdate(BaseModel):
    expected_version: int
    notes: str
    priority: Priority
    directives: list[CareDirective]
    override_reason: str | None = Field(default=None, max_length=1000)


class ReviewApprovalRequest(BaseModel):
    expected_version: int
    notes: str
    priority: Priority
    directives: list[CareDirective]
    override_reason: str | None = Field(default=None, max_length=1000)


class ReviewRejectionRequest(BaseModel):
    expected_version: int
    rejection_reason: str

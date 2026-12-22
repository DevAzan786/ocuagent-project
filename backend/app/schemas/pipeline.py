import uuid
from enum import Enum

from pydantic import BaseModel, ConfigDict


class StageStatus(str, Enum):
    queued = "queued"
    active = "active"
    completed = "completed"
    failed = "failed"


class PipelineAgentStepDto(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    description: str
    status: StageStatus
    activeMessage: str | None = None
    executionTime: str | None = None
    order: int


class AnalysisRunResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    run_id: uuid.UUID
    encounter_id: uuid.UUID
    status: str
    progress_percent: int
    completed_count: int
    estimated_seconds_remaining: int
    steps: list[PipelineAgentStepDto]
    agent_task_id: uuid.UUID | None = None


class StartAnalysisResponse(BaseModel):
    run_id: uuid.UUID
    status: str
    message: str

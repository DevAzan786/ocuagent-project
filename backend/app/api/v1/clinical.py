import uuid
from pathlib import Path

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.errors import ForbiddenException
from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_db
from app.models.entities import ClinicalData
from app.modules.llm.provider import configured
from app.modules.workflows.clinical_tools import encounter_for, run_tool

router = APIRouter(tags=["Clinical data"])


class Measurements(BaseModel):
    model_config = ConfigDict(extra="forbid")
    visual_acuity_od: str | None = Field(default=None, max_length=40)
    visual_acuity_os: str | None = Field(default=None, max_length=40)
    iop_od: float | None = Field(default=None, ge=0, le=100)
    iop_os: float | None = Field(default=None, ge=0, le=100)
    systemic_history: str = Field(default="", max_length=3000)


@router.put("/encounters/{id}/measurements")
async def measurements(
    id: uuid.UUID,
    req: Measurements,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    encounter = await encounter_for(db, user.tenant_id, id)
    if user.role.value != "OPHTHALMOLOGIST" or encounter.status == "approved":
        raise ForbiddenException("An ophthalmologist can record measurements before approval.")
    record = await db.get(ClinicalData, id)
    if not record:
        record = ClinicalData(encounter_id=id, tenant_id=user.tenant_id, payload={})
        db.add(record)
    record.payload = {**record.payload, "measurements": req.model_dump()}
    await db.commit()
    return record.payload


@router.get("/encounters/{id}/results")
async def results(
    id: uuid.UUID,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await run_tool(db, user.tenant_id, id, "get_results")


@router.post("/encounters/{id}/imaging")
async def imaging(
    id: uuid.UUID,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    encounter = await encounter_for(db, user.tenant_id, id)
    if encounter.status == "approved":
        raise ForbiddenException("Approved encounter results are immutable.")
    return await run_tool(db, user.tenant_id, id, "analyse_images")


@router.get("/system/readiness")
async def readiness(user: AuthenticatedUser = Depends(get_current_user)):
    return {
        "llm_provider": settings.LLM_PROVIDER,
        "llm_model": settings.LLM_MODEL or settings.REPORT_ASSISTANT_MODEL,
        "llm_configured": configured(),
        "retinal_model_configured": bool(
            settings.RETINAL_MODEL_PATH and Path(settings.RETINAL_MODEL_PATH).is_file()
        ),
        "triage_rules_configured": bool(settings.TRIAGE_RULES_PATH),
        "development_identity": settings.DEV_AUTH_ENABLED,
        "agent_scope": "web_clinical_staff",
        "note": "Configuration presence does not establish live service quality or clinical validity.",
    }

import uuid

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_db
from app.models.entities import UsageLedger

router = APIRouter(prefix="/tenant", tags=["Tenant Operations"])


class TenantUsageResponse(BaseModel):
    tenant_id: uuid.UUID
    tenant_name: str
    total_approved_encounters: int
    scan_quota: int
    seat_quota: int
    usage_percent: float


@router.get("/usage", response_model=TenantUsageResponse)
async def get_tenant_usage(
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(func.count(UsageLedger.id)).where(
        UsageLedger.tenant_id == user.tenant_id,
        UsageLedger.event_type == "encounter.approved.v1",
    )
    res = await db.execute(stmt)
    count = res.scalar() or 0

    scan_quota = 500
    seat_quota = 10
    usage_pct = round((count / scan_quota) * 100, 2)

    return TenantUsageResponse(
        tenant_id=user.tenant_id,
        tenant_name=user.tenant_name,
        total_approved_encounters=count,
        scan_quota=scan_quota,
        seat_quota=seat_quota,
        usage_percent=usage_pct,
    )

from datetime import UTC, datetime

from fastapi import Depends, Header
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import UnauthorizedException
from app.core.passwords import token_hash
from app.db.session import get_db
from app.models.entities import Patient, PatientSession


async def get_current_patient(
    authorization: str | None = Header(None), db: AsyncSession = Depends(get_db)
):
    if not authorization or not authorization.startswith("Bearer "):
        raise UnauthorizedException()
    session = await db.get(PatientSession, token_hash(authorization[7:]))
    if (
        not session
        or session.kind != "access"
        or session.expires_at.replace(tzinfo=UTC) <= datetime.now(UTC)
    ):
        raise UnauthorizedException()
    patient = await db.get(Patient, session.patient_id)
    if not patient:
        raise UnauthorizedException()
    return patient

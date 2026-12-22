from datetime import UTC, datetime

from sqlalchemy import select, update

from app.core.errors import AppException
from app.models.entities import Appointment, Tenant


def appointment_time_utc(value: datetime) -> datetime:
    return value.replace(tzinfo=UTC) if value.tzinfo is None else value.astimezone(UTC)


async def check_conflict(db, tenant_id, resource, start, end, exclude=None):
    # Serialize scheduling writes per organization across processes, including SQLite.
    await db.execute(update(Tenant).where(Tenant.id == tenant_id).values(status=Tenant.status))
    statement = select(Appointment.id).where(
        Appointment.tenant_id == tenant_id,
        Appointment.resource == resource,
        Appointment.status.in_(["requested", "scheduled"]),
        Appointment.start_time < end,
        Appointment.end_time > start,
    )
    if exclude:
        statement = statement.where(Appointment.id != exclude)
    if await db.scalar(statement.limit(1)):
        raise AppException(409, "CONFLICT", "Appointment overlaps an existing booking")

import uuid
from datetime import UTC, datetime

from fastapi import Cookie, Depends, Header, Request
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.errors import ForbiddenException, UnauthorizedException, ValidationException
from app.core.passwords import token_hash, valid_session_csrf
from app.db.session import apply_tenant_context, get_db
from app.models.entities import Clinic, LoginSession, Membership, Tenant, User
from app.schemas.common import UserRole

# Default development tenant and user seeds for synthetic/local operation
DEV_TENANT_ID = uuid.UUID("11111111-1111-1111-1111-111111111111")
DEV_CLINIC_ID = uuid.UUID("22222222-2222-2222-2222-222222222222")
DEV_USER_ID = uuid.UUID("33333333-3333-3333-3333-333333333333")


class AuthenticatedUser(BaseModel):
    user_id: uuid.UUID
    tenant_id: uuid.UUID
    clinic_id: uuid.UUID | None
    email: str
    name: str
    role: UserRole
    tenant_name: str


async def ensure_dev_seed_data(session: AsyncSession) -> Tenant:
    """Ensures at least one tenant, clinic, user, and membership exists for dev/test."""
    result = await session.execute(select(Tenant).where(Tenant.id == DEV_TENANT_ID))
    tenant = result.scalar_one_or_none()
    if not tenant:
        tenant = Tenant(
            id=DEV_TENANT_ID,
            name="Apex Eye Institute",
            status="active",
        )
        session.add(tenant)

        clinic = Clinic(
            id=DEV_CLINIC_ID,
            tenant_id=DEV_TENANT_ID,
            name="Main Retina Clinic",
            timezone="Asia/Karachi",
        )
        session.add(clinic)

        user = User(
            id=DEV_USER_ID,
            email="dr.ayesha@apexeye.example",
            name="Dr. Ayesha Khan",
        )
        session.add(user)

        membership = Membership(
            id=uuid.uuid4(),
            user_id=DEV_USER_ID,
            tenant_id=DEV_TENANT_ID,
            clinic_id=DEV_CLINIC_ID,
            role=UserRole.OPHTHALMOLOGIST.value,
        )
        session.add(membership)
        await session.commit()
    return tenant


async def get_current_user(
    request: Request,
    ocuagent_session: str | None = Cookie(None),
    x_tenant_id: str | None = Header(None),
    db: AsyncSession = Depends(get_db),
) -> AuthenticatedUser:
    """Authenticates the session and applies the tenant context to the database transaction.
    In development/synthetic mode, provides or seeds the default authenticated user.
    """
    authorization = request.headers.get("authorization", "")
    bearer = authorization.removeprefix("Bearer ") if authorization.startswith("Bearer ") else None
    token = bearer or request.cookies.get(settings.SESSION_COOKIE_NAME)
    if token:
        login = await db.get(LoginSession, token_hash(token))
        if not login or login.expires_at.replace(tzinfo=UTC) <= datetime.now(UTC):
            raise UnauthorizedException()
        actor_id = login.user_id
        if (
            not bearer
            and request.method not in {"GET", "HEAD", "OPTIONS"}
            and not valid_session_csrf(token, settings.SECRET_KEY, request.headers.get(settings.CSRF_HEADER_NAME))
        ):
            raise ForbiddenException("Valid CSRF token required.")
    elif settings.ENV == "development" and settings.DEV_AUTH_ENABLED:
        await ensure_dev_seed_data(db)
        actor_id = DEV_USER_ID
    else:
        raise UnauthorizedException()

    # The tenant header can select only a membership of the authenticated user.
    if x_tenant_id:
        try:
            tenant_id = uuid.UUID(x_tenant_id)
        except (ValueError, AttributeError):
            raise ValidationException("Invalid X-Tenant-ID header format.")
    else:
        membership = await db.scalar(
            select(Membership).where(Membership.user_id == actor_id).limit(1)
        )
        if not membership:
            raise UnauthorizedException()
        tenant_id = membership.tenant_id

    # Verify membership
    result = await db.execute(
        select(Membership, User, Tenant)
        .join(User, Membership.user_id == User.id)
        .join(Tenant, Membership.tenant_id == Tenant.id)
        .where(
            Membership.user_id == actor_id,
            Membership.tenant_id == tenant_id,
            Tenant.status == "active",
        )
    )
    row = result.first()
    if not row:
        raise UnauthorizedException("No active membership found for user in selected tenant.")

    membership, user, tenant = row
    path = request.url.path
    if membership.role in {"TENANT_ADMIN", "PLATFORM_OPERATOR"}:
        administrative = {
            "/session", "/memberships", "/tenant/usage", "/system/readiness", "/appointments/slots",
        }
        if path not in {settings.API_V1_PREFIX + route for route in administrative}:
            raise ForbiddenException(
                "This account is for administration, not clinical record access."
            )

    # Inject PostgreSQL RLS tenant context
    await apply_tenant_context(db, tenant.id)

    return AuthenticatedUser(
        user_id=user.id,
        tenant_id=tenant.id,
        clinic_id=membership.clinic_id,
        email=user.email,
        name=user.name,
        role=UserRole(membership.role),
        tenant_name=tenant.name,
    )

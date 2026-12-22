import asyncio
import secrets
import uuid
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, Request, Response
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.errors import ForbiddenException, UnauthorizedException
from app.core.passwords import (
    hash_password,
    session_csrf,
    token_hash,
    valid_session_csrf,
    verify_password,
)
from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_db
from app.models.entities import Credential, LoginSession, Membership, Tenant, User
from app.schemas.common import UserRole
from app.schemas.session import MembershipInfo, UserSession

router = APIRouter(tags=["Auth"])
_dummy_password_hash = hash_password(secrets.token_urlsafe(32))
_password_checks = asyncio.Semaphore(4)


class LoginRequest(BaseModel):
    email: str = Field(max_length=255)
    password: str = Field(min_length=1, max_length=256)


@router.post("/login")
async def login(payload: LoginRequest, response: Response, db: AsyncSession = Depends(get_db)):
    row = (
        await db.execute(
            select(User, Credential)
            .join(Credential, Credential.user_id == User.id)
            .where(User.email == payload.email.strip().lower())
        )
    ).first()
    async with _password_checks:
        valid = await asyncio.to_thread(
            verify_password, payload.password, row[1].password_hash if row else _dummy_password_hash
        )
    if not row or not valid:
        raise UnauthorizedException("Invalid email or password.")
    token = secrets.token_urlsafe(48)
    db.add(
        LoginSession(
            token_hash=token_hash(token),
            user_id=row[0].id,
            expires_at=datetime.now(UTC) + timedelta(seconds=settings.SESSION_MAX_AGE_SECONDS),
        )
    )
    await db.commit()
    response.set_cookie(
        settings.SESSION_COOKIE_NAME,
        token,
        httponly=True,
        samesite="strict",
        secure=settings.ENV != "development",
        max_age=settings.SESSION_MAX_AGE_SECONDS,
    )
    result = {"csrf_token": session_csrf(token, settings.SECRET_KEY)}
    if settings.ENV == "development":
        result.update(access_token=token, token_type="bearer")
    return result


class SwitchTenantRequest(BaseModel):
    tenant_id: uuid.UUID


@router.get("/session", response_model=UserSession)
async def get_session(user: AuthenticatedUser = Depends(get_current_user)):
    return UserSession(
        user_id=user.user_id,
        email=user.email,
        name=user.name,
        role=user.role,
        active_tenant_id=user.tenant_id,
        active_tenant_name=user.tenant_name,
    )


@router.post("/logout", status_code=204)
async def logout(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    cookie_token = request.cookies.get(settings.SESSION_COOKIE_NAME)
    authorization = request.headers.get("authorization", "")
    bearer_token = authorization.removeprefix("Bearer ") if authorization.startswith("Bearer ") else None
    if cookie_token and not valid_session_csrf(
        cookie_token, settings.SECRET_KEY, request.headers.get(settings.CSRF_HEADER_NAME)
    ):
        raise ForbiddenException("Valid CSRF token required.")

    # Permit revocation after server-side expiry or disabled membership. Requiring a
    # live principal here would leave an expired HttpOnly cookie in the browser.
    token = cookie_token or bearer_token
    if token:
        session = await db.get(LoginSession, token_hash(token))
        if session:
            await db.delete(session)
            await db.commit()
    response.delete_cookie(
        settings.SESSION_COOKIE_NAME,
        httponly=True,
        samesite="strict",
        secure=settings.ENV != "development",
    )
    response.status_code = 204
    return response


@router.get("/memberships", response_model=list[MembershipInfo])
async def list_memberships(
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Membership, Tenant)
        .join(Tenant, Membership.tenant_id == Tenant.id)
        .where(Membership.user_id == user.user_id)
    )
    memberships = []
    for m, t in result.all():
        memberships.append(
            MembershipInfo(
                tenant_id=t.id,
                tenant_name=t.name,
                role=UserRole(m.role),
            )
        )
    return memberships

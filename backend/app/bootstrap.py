"""Provision a staff account locally: python -m app.bootstrap. No public signup."""

import asyncio
import getpass
import uuid

from sqlalchemy import select

from app.core.config import settings
from app.core.passwords import hash_password
from app.db.base import Base
from app.db.session import AsyncSessionLocal, engine
from app.models.entities import Credential, Membership, Tenant, User
from app.schemas.common import UserRole


async def main():
    email = input("Staff email: ").strip().lower()
    name = input("Staff name: ").strip()
    tenant_name = input("Clinic/organization name: ").strip()
    role = UserRole(input("Role (RECEPTION/OPHTHALMOLOGIST/TENANT_ADMIN): ").strip()).value
    password = getpass.getpass("Password (minimum 12 characters): ")
    if not email or not name or not tenant_name or len(password) < 12:
        raise ValueError("All fields and a password of at least 12 characters are required.")
    if settings.ENV.lower() not in {"production", "prod"}:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    async with AsyncSessionLocal() as db:
        if await db.scalar(select(User).where(User.email == email)):
            raise ValueError("Account already exists; this command does not overwrite it.")
        tenant = await db.scalar(select(Tenant).where(Tenant.name == tenant_name))
        if not tenant:
            tenant = Tenant(id=uuid.uuid4(), name=tenant_name)
            db.add(tenant)
            await db.flush()
        user = User(id=uuid.uuid4(), email=email, name=name)
        db.add(user)
        await db.flush()
        db.add_all(
            [
                Credential(user_id=user.id, password_hash=hash_password(password)),
                Membership(user_id=user.id, tenant_id=tenant.id, role=role),
            ]
        )
        await db.commit()
    print("Staff account created.")
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())

"""Seed an isolated temporary database for the real-browser acceptance run."""

import asyncio
import os
import uuid

from app.core.passwords import hash_password
from app.db.base import Base
from app.db.session import AsyncSessionLocal, engine
from app.models.entities import Clinic, Credential, Membership, Tenant, User
from app.schemas.common import UserRole


async def main() -> None:
    email = os.environ["BROWSER_ACCEPTANCE_EMAIL"].strip().lower()
    password = os.environ["BROWSER_ACCEPTANCE_PASSWORD"]
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)
    async with AsyncSessionLocal() as session:
        tenant_id, clinic_id, user_id = uuid.uuid4(), uuid.uuid4(), uuid.uuid4()
        tenant = Tenant(id=tenant_id, name="Synthetic Browser Acceptance Clinic")
        clinic = Clinic(
            id=clinic_id,
            tenant_id=tenant_id,
            name="Synthetic Acceptance Clinic",
            timezone="Asia/Karachi",
        )
        user = User(id=user_id, email=email, name="Synthetic Reception User")
        session.add_all(
            [
                tenant,
                clinic,
                user,
                Credential(user_id=user_id, password_hash=hash_password(password)),
                Membership(
                    id=uuid.uuid4(),
                    user_id=user_id,
                    tenant_id=tenant_id,
                    clinic_id=clinic_id,
                    role=UserRole.RECEPTION.value,
                ),
            ]
        )
        await session.commit()
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())

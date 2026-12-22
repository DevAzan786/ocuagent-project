import uuid

from pydantic import BaseModel

from app.schemas.common import UserRole


class UserSession(BaseModel):
    user_id: uuid.UUID
    email: str
    name: str
    role: UserRole
    active_tenant_id: uuid.UUID
    active_tenant_name: str


class MembershipInfo(BaseModel):
    tenant_id: uuid.UUID
    tenant_name: str
    role: UserRole

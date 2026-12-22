from enum import Enum


class Priority(str, Enum):
    URGENT = "URGENT"
    MODERATE = "MODERATE"
    ROUTINE = "ROUTINE"


class EncounterStatus(str, Enum):
    draft = "draft"
    processing = "processing"
    awaiting_review = "awaiting_review"
    approved = "approved"
    rejected = "rejected"


class Laterality(str, Enum):
    OD = "OD"
    OS = "OS"
    OU = "OU"


class Gender(str, Enum):
    M = "M"
    F = "F"
    Other = "Other"


class UserRole(str, Enum):
    RECEPTION = "RECEPTION"
    OPHTHALMOLOGIST = "OPHTHALMOLOGIST"
    TENANT_ADMIN = "TENANT_ADMIN"
    PLATFORM_OPERATOR = "PLATFORM_OPERATOR"

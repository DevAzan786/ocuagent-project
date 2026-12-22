from pathlib import Path
from typing import Literal
from urllib.parse import parse_qs, urlsplit

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    ENV: str = "development"
    DEBUG: bool = True
    API_V1_PREFIX: str = "/api/v1"
    PROJECT_NAME: str = "OcuAgent Clinical API"
    VERSION: str = "1.0.0"

    # Database: Supports asyncpg (PostgreSQL) or aiosqlite (local dev/test)
    DATABASE_URL: str = "sqlite+aiosqlite:///./ocuagent.db"
    DATABASE_ECHO: bool = False

    # Security & Sessions
    SECRET_KEY: str = "dev-secret-key-change-in-production-32charsmin"
    SESSION_COOKIE_NAME: str = "ocuagent_session"
    SESSION_MAX_AGE_SECONDS: int = 86400  # 24 hours
    CSRF_HEADER_NAME: str = "X-CSRF-Token"

    # CORS
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ]
    TRUSTED_HOSTS: list[str] = []
    MAX_REQUEST_BODY_BYTES: int = Field(default=256 * 1024, ge=1024, le=1024 * 1024)

    # Clinical & Ingestion Policies
    MAX_IMAGE_FILE_BYTES: int = 25 * 1024 * 1024  # 25 MB
    ALLOWED_IMAGE_MIME_TYPES: list[str] = ["image/jpeg", "image/png", "image/tiff"]

    # Report assistant credentials stay on the server. No automatic provider fallback.
    OPENAI_API_KEY: str = ""
    REPORT_ASSISTANT_MODEL: str = ""
    REPORT_ASSISTANT_ALLOW_LOCAL_CONTEXT: bool = False
    DEV_AUTH_ENABLED: bool = False
    LLM_PROVIDER: str = "ollama"
    ALLOW_HOSTED_CLINICAL_LLM: bool = False
    LLM_MODEL: str = ""
    OLLAMA_BASE_URL: str = "http://127.0.0.1:11434"
    ANTHROPIC_API_KEY: str = ""
    GROQ_API_KEY: str = ""
    GROQ_MAX_COMPLETION_TOKENS: int = Field(default=4096, ge=1)
    GROQ_JSON_MODE: Literal["schema", "object"] = "schema"
    LLM_TIMEOUT_SECONDS: int = 120
    AGENT_MAX_STEPS: int = 10
    STORAGE_DIR: str = "./storage"
    RETINAL_MODEL_PATH: str = ""
    RETINAL_MODEL_SHA256: str = Field(default="", pattern=r"^(?:[a-fA-F0-9]{64})?$")
    RETINAL_DEVICE: str = "cpu"
    TRIAGE_RULES_PATH: str = ""
    PATIENT_OTP_TEST_MODE: bool = False
    SMS_GATEWAY_URL: str = ""
    SMS_GATEWAY_TOKEN: str = ""

    @model_validator(mode="after")
    def validate_production_settings(self):
        if self.ENV.lower() not in {"production", "prod"}:
            return self

        problems: list[str] = []
        if self.DEBUG:
            problems.append("DEBUG must be false")
        if (
            self.SECRET_KEY == "dev-secret-key-change-in-production-32charsmin"
            or len(self.SECRET_KEY) < 32
        ):
            problems.append("SECRET_KEY must be a unique secret of at least 32 characters")
        if not self.DATABASE_URL.startswith("postgresql+asyncpg://"):
            problems.append("DATABASE_URL must use PostgreSQL with asyncpg")
        elif parse_qs(urlsplit(self.DATABASE_URL).query).get("ssl") != ["verify-full"]:
            problems.append("DATABASE_URL must require verified PostgreSQL TLS with ssl=verify-full")
        if self.DATABASE_ECHO:
            problems.append("DATABASE_ECHO must be false")
        if self.DEV_AUTH_ENABLED:
            problems.append("DEV_AUTH_ENABLED must be false")
        if self.PATIENT_OTP_TEST_MODE:
            problems.append("PATIENT_OTP_TEST_MODE must be false")
        if self.REPORT_ASSISTANT_ALLOW_LOCAL_CONTEXT:
            problems.append("REPORT_ASSISTANT_ALLOW_LOCAL_CONTEXT must be false")
        if not 300 <= self.SESSION_MAX_AGE_SECONDS <= 86400:
            problems.append("SESSION_MAX_AGE_SECONDS must be between 300 and 86400")
        if not 1 <= self.LLM_TIMEOUT_SECONDS <= 300:
            problems.append("LLM_TIMEOUT_SECONDS must be between 1 and 300")
        if not 1 <= self.AGENT_MAX_STEPS <= 10:
            problems.append("AGENT_MAX_STEPS must be between 1 and 10")

        if not self.CORS_ORIGINS:
            problems.append("CORS_ORIGINS must list the deployed web origin")
        for origin in self.CORS_ORIGINS:
            parsed = urlsplit(origin)
            if (
                parsed.scheme != "https"
                or not parsed.hostname
                or parsed.username
                or parsed.password
                or parsed.path not in {"", "/"}
                or parsed.query
                or parsed.fragment
                or parsed.hostname in {"localhost", "127.0.0.1", "::1"}
                or origin == "*"
            ):
                problems.append("CORS_ORIGINS entries must be exact HTTPS origins without local hosts")
                break
        if not self.TRUSTED_HOSTS or any(
            "." not in host
            or host != urlsplit(f"//{host}").hostname
            or any(c not in "abcdefghijklmnopqrstuvwxyz0123456789.-" for c in host)
            for host in self.TRUSTED_HOSTS
        ):
            problems.append("TRUSTED_HOSTS must list exact API hostnames")
        if self.LLM_PROVIDER in {"openai", "anthropic", "groq"} and not self.ALLOW_HOSTED_CLINICAL_LLM:
            problems.append("ALLOW_HOSTED_CLINICAL_LLM requires explicit approval for hosted clinical processing")

        model = self.LLM_MODEL or self.REPORT_ASSISTANT_MODEL
        if not model:
            problems.append("LLM_MODEL or REPORT_ASSISTANT_MODEL must identify the approved model")
        if self.LLM_PROVIDER not in {"ollama", "openai", "anthropic", "groq"}:
            problems.append("LLM_PROVIDER must be ollama, openai, anthropic, or groq")
        elif self.LLM_PROVIDER == "openai" and not self.OPENAI_API_KEY:
            problems.append("OPENAI_API_KEY is required for the selected LLM_PROVIDER")
        elif self.LLM_PROVIDER == "anthropic" and not self.ANTHROPIC_API_KEY:
            problems.append("ANTHROPIC_API_KEY is required for the selected LLM_PROVIDER")
        elif self.LLM_PROVIDER == "groq" and not self.GROQ_API_KEY.strip():
            problems.append("GROQ_API_KEY is required for the selected LLM_PROVIDER")
        elif self.LLM_PROVIDER == "ollama":
            ollama_url = urlsplit(self.OLLAMA_BASE_URL)
            if ollama_url.scheme != "https" or not ollama_url.hostname:
                problems.append("OLLAMA_BASE_URL must use HTTPS in production")

        if not self.RETINAL_MODEL_PATH or not Path(self.RETINAL_MODEL_PATH).is_file():
            problems.append("RETINAL_MODEL_PATH must point to an installed model artifact")
        if not self.RETINAL_MODEL_SHA256:
            problems.append("RETINAL_MODEL_SHA256 must identify the trusted model artifact")
        if not self.TRIAGE_RULES_PATH or not Path(self.TRIAGE_RULES_PATH).is_file():
            problems.append("TRIAGE_RULES_PATH must point to a reviewed rule catalogue")

        sms_url = urlsplit(self.SMS_GATEWAY_URL)
        if sms_url.scheme != "https" or not sms_url.hostname or not self.SMS_GATEWAY_TOKEN:
            problems.append("SMS_GATEWAY_URL (HTTPS) and SMS_GATEWAY_TOKEN are required")

        if problems:
            raise ValueError("Unsafe production configuration: " + "; ".join(problems))
        return self

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
        hide_input_in_errors=True,
    )


settings = Settings()

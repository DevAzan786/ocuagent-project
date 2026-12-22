import hashlib

import pytest
from pydantic import ValidationError

from app.core.config import Settings


def test_production_settings_reject_unsafe_development_defaults():
    with pytest.raises(ValidationError, match="Unsafe production configuration"):
        Settings(_env_file=None, ENV="production")


@pytest.mark.parametrize("provider", ["ollama", "groq"])
def test_production_settings_accept_explicit_secure_configuration(tmp_path, provider):
    model = tmp_path / "retinal-model.pth"
    rules = tmp_path / "triage-rules.json"
    model.write_bytes(b"model artifact")
    rules.write_text('{"version":"reviewed"}', encoding="utf-8")

    settings = Settings(
        _env_file=None,
        ENV="production",
        DEBUG=False,
        SECRET_KEY="random-production-secret-at-least-32-chars",
        DATABASE_URL="postgresql+asyncpg://service:password@db.example/ocuagent?ssl=verify-full",
        DATABASE_ECHO=False,
        DEV_AUTH_ENABLED=False,
        PATIENT_OTP_TEST_MODE=False,
        SESSION_MAX_AGE_SECONDS=3600,
        CORS_ORIGINS=["https://clinic.example.org"],
        TRUSTED_HOSTS=["api.example.org"],
        LLM_PROVIDER=provider,
        ALLOW_HOSTED_CLINICAL_LLM=provider == "groq",
        LLM_MODEL="reviewed-model",
        OLLAMA_BASE_URL="https://llm.internal.example.org",
        GROQ_API_KEY="groq-test-key" if provider == "groq" else "",
        RETINAL_MODEL_PATH=str(model),
        RETINAL_MODEL_SHA256=hashlib.sha256(model.read_bytes()).hexdigest(),
        TRIAGE_RULES_PATH=str(rules),
        SMS_GATEWAY_URL="https://sms.example.org/send",
        SMS_GATEWAY_TOKEN="configured-secret",
    )

    assert settings.ENV == "production"


def test_production_settings_require_key_for_groq():
    with pytest.raises(ValidationError, match="GROQ_API_KEY is required"):
        Settings(_env_file=None, ENV="production", LLM_PROVIDER="groq", GROQ_API_KEY=" ")

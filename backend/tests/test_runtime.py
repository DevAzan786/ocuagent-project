import json
import uuid
from datetime import UTC, datetime, timedelta

import httpx
import pytest

from app.core.config import settings
from app.core.errors import AppException
from app.core.passwords import hash_password, token_hash
from app.core.security import DEV_USER_ID
from app.models.entities import Credential, LoginSession
from app.modules.llm import provider


def test_retinal_checkpoint_is_rejected_when_digest_does_not_match(tmp_path):
    from app.modules.imaging.inference import load_model

    artifact = tmp_path / "model.pth"
    artifact.write_bytes(b"synthetic artifact")
    with pytest.raises(AppException) as error:
        load_model(str(artifact), artifact.stat().st_mtime_ns, "cpu", "0" * 64)
    assert error.value.code == "RETINAL_MODEL_UNAVAILABLE"


@pytest.mark.asyncio
async def test_staff_login_logout_csrf_and_no_default_identity(client, db_session, monkeypatch):
    assert (await client.get("/api/v1/session")).status_code == 200
    db_session.add(
        Credential(user_id=DEV_USER_ID, password_hash=hash_password("testing-password-123"))
    )
    await db_session.commit()
    monkeypatch.setattr(settings, "DEV_AUTH_ENABLED", False)
    assert (await client.get("/api/v1/session")).status_code == 401
    assert (
        await client.post(
            "/api/v1/login", json={"email": "dr.ayesha@apexeye.example", "password": "wrong"}
        )
    ).status_code == 401
    logged = await client.post(
        "/api/v1/login",
        json={"email": "dr.ayesha@apexeye.example", "password": "testing-password-123"},
    )
    assert logged.status_code == 200
    assert (await client.get("/api/v1/session")).status_code == 200
    assert (await client.post("/api/v1/logout")).status_code == 403
    token = logged.json()["access_token"]
    assert (
        await client.post("/api/v1/logout", headers={"X-CSRF-Token": logged.json()["csrf_token"]})
    ).status_code == 204
    assert (
        await client.get("/api/v1/session", headers={"Authorization": "Bearer " + token})
    ).status_code == 401


@pytest.mark.asyncio
async def test_expired_staff_session_can_be_revoked_with_csrf(client, db_session, monkeypatch):
    assert (await client.get("/api/v1/session")).status_code == 200
    db_session.add(
        Credential(user_id=DEV_USER_ID, password_hash=hash_password("testing-password-123"))
    )
    await db_session.commit()
    monkeypatch.setattr(settings, "DEV_AUTH_ENABLED", False)
    logged = await client.post(
        "/api/v1/login",
        json={"email": "dr.ayesha@apexeye.example", "password": "testing-password-123"},
    )
    token = logged.json()["access_token"]
    session = await db_session.get(LoginSession, token_hash(token))
    session.expires_at = datetime.now(UTC) - timedelta(minutes=1)
    await db_session.commit()

    denied = await client.post("/api/v1/logout")
    assert denied.status_code == 403
    revoked = await client.post(
        "/api/v1/logout", headers={"X-CSRF-Token": logged.json()["csrf_token"]}
    )
    assert revoked.status_code == 204
    assert "ocuagent_session=" in revoked.headers["set-cookie"]
    assert "Max-Age=0" in revoked.headers["set-cookie"]
    assert (await client.get("/api/v1/session", headers={"Authorization": f"Bearer {token}"})).status_code == 401


@pytest.mark.asyncio
async def test_production_staff_login_uses_cookie_and_separate_csrf(client, db_session, monkeypatch):
    assert (await client.get("/api/v1/session")).status_code == 200
    db_session.add(Credential(user_id=DEV_USER_ID, password_hash=hash_password("testing-password-123")))
    await db_session.commit()
    monkeypatch.setattr(settings, "ENV", "production")
    monkeypatch.setattr(settings, "DEV_AUTH_ENABLED", False)

    base = "https://test/api/v1"
    logged = await client.post(
        f"{base}/login",
        json={"email": "dr.ayesha@apexeye.example", "password": "testing-password-123"},
    )
    assert logged.status_code == 200
    assert set(logged.json()) == {"csrf_token"}
    cookie_header = logged.headers["set-cookie"].lower()
    assert "httponly" in cookie_header and "secure" in cookie_header and "samesite=strict" in cookie_header
    cookie = logged.cookies[settings.SESSION_COOKIE_NAME]
    assert (await client.get(f"{base}/session")).status_code == 200
    assert (
        await client.post(f"{base}/logout", headers={"X-CSRF-Token": token_hash(cookie)})
    ).status_code == 403
    assert (
        await client.post(f"{base}/logout", headers={"X-CSRF-Token": logged.json()["csrf_token"]})
    ).status_code == 204


@pytest.mark.asyncio
@pytest.mark.parametrize(
    ("name", "groq_mode"),
    [
        ("ollama", "schema"),
        ("openai", "schema"),
        ("anthropic", "schema"),
        ("groq", "schema"),
        ("groq", "object"),
    ],
)
async def test_provider_contracts_and_no_fallback(name, groq_mode, monkeypatch):
    monkeypatch.setattr(settings, "LLM_PROVIDER", name)
    monkeypatch.setattr(settings, "LLM_MODEL", "test-model")
    monkeypatch.setattr(settings, "OPENAI_API_KEY", "not-real")
    monkeypatch.setattr(settings, "ANTHROPIC_API_KEY", "not-real")
    monkeypatch.setattr(settings, "GROQ_API_KEY", "groq-test-key")
    monkeypatch.setattr(settings, "GROQ_MAX_COMPLETION_TOKENS", 900)
    monkeypatch.setattr(settings, "GROQ_JSON_MODE", groq_mode)
    original = httpx.AsyncClient
    calls = []

    def handle(request):
        calls.append(request)
        body = json.loads(request.content)
        assert body["model"] == "test-model"
        if name == "ollama":
            assert request.url.path == "/api/chat" and body["stream"] is False
            return httpx.Response(200, json={"done": True, "message": {"content": '{"ok":true}'}})
        if name == "openai":
            assert body["store"] is False
            return httpx.Response(
                200,
                json={
                    "status": "completed",
                    "output": [
                        {
                            "type": "message",
                            "content": [{"type": "output_text", "text": '{"ok":true}'}],
                        }
                    ],
                },
            )
        if name == "groq":
            assert str(request.url) == "https://api.groq.com/openai/v1/chat/completions"
            assert request.headers["Authorization"] == "Bearer groq-test-key"
            assert body["messages"][1] == {"role": "user", "content": "{}"}
            assert body["stream"] is False
            assert body["max_completion_tokens"] == 900
            expected_schema = {
                "type": "object",
                "properties": {"ok": {"type": "boolean"}},
                "additionalProperties": False,
                "required": ["ok"],
            }
            system_message = body["messages"][0]
            assert system_message["role"] == "system"
            if groq_mode == "object":
                assert body["response_format"] == {"type": "json_object"}
                assert json.loads(system_message["content"].splitlines()[-1]) == expected_schema
            else:
                assert system_message["content"] == "test"
                assert body["response_format"] == {
                    "type": "json_schema",
                    "json_schema": {"name": "result", "strict": True, "schema": expected_schema},
                }
            return httpx.Response(
                200,
                json={"choices": [{"finish_reason": "stop", "message": {"content": '{"ok":true}'}}]},
            )
        assert request.headers["anthropic-version"] == "2023-06-01"
        return httpx.Response(
            200,
            json={"stop_reason": "end_turn", "content": [{"type": "text", "text": '{"ok":true}'}]},
        )

    monkeypatch.setattr(
        provider.httpx,
        "AsyncClient",
        lambda **kw: original(transport=httpx.MockTransport(handle), **kw),
    )
    assert json.loads(
        await provider.generate_json(
            "test", {}, {"type": "object", "properties": {"ok": {"type": "boolean"}}}
        )
    ) == {"ok": True}
    assert len(calls) == 1


@pytest.mark.asyncio
@pytest.mark.parametrize(
    ("status", "body", "code"),
    [
        (429, {}, "LLM_BUSY"),
        (200, {"choices": []}, "LLM_INCOMPLETE"),
        (200, {"choices": [{"finish_reason": "length"}]}, "LLM_INCOMPLETE"),
        (
            200,
            {"choices": [{"finish_reason": "stop", "message": {"content": "invalid"}}]},
            "LLM_INVALID_RESPONSE",
        ),
    ],
)
async def test_groq_errors_do_not_fall_back(status, body, code, monkeypatch):
    monkeypatch.setattr(settings, "LLM_PROVIDER", "groq")
    monkeypatch.setattr(settings, "LLM_MODEL", "openai/gpt-oss-20b")
    monkeypatch.setattr(settings, "GROQ_API_KEY", "groq-test-key")
    original = httpx.AsyncClient
    calls = []

    def handle(request):
        calls.append(request.url.host)
        return httpx.Response(status, json=body)

    monkeypatch.setattr(
        provider.httpx,
        "AsyncClient",
        lambda **kw: original(transport=httpx.MockTransport(handle), **kw),
    )
    with pytest.raises(AppException) as exc:
        await provider.generate_json("Return JSON", {}, {"type": "object"})
    assert exc.value.code == code
    assert calls == ["api.groq.com"]


@pytest.mark.asyncio
async def test_unknown_encounter_intake_cannot_create_orphan(client):
    enc = uuid.uuid4()
    assert (
        await client.post(f"/api/v1/encounters/{enc}/intake/messages", json={"text": "test"})
    ).status_code == 404
    assert (await client.get(f"/api/v1/encounters/{enc}/intake/draft")).status_code == 404


@pytest.mark.asyncio
async def test_upload_model_result_approval_pdf_end_to_end(client, monkeypatch):
    import hashlib
    import io

    from PIL import Image

    from app.modules.workflows import clinical_tools

    enc = (
        await client.post(
            "/api/v1/registrations",
            json={"name": "E2E", "age": 40, "gender": "F", "mrn": "E2E", "phone": "+923001234567"},
        )
    ).json()["encounter_id"]
    image = io.BytesIO()
    Image.new("RGB", (32, 32), "green").save(image, format="PNG")
    content = image.getvalue()
    intent = (
        await client.post(
            f"/api/v1/encounters/{enc}/uploads",
            json={
                "laterality": "OS",
                "mime_type": "image/png",
                "file_size_bytes": len(content),
                "checksum_sha256": hashlib.sha256(content).hexdigest(),
            },
        )
    ).json()
    assert (
        await client.post(
            f"/api/v1/uploads/{intent['asset_id']}/complete",
            params={"encounter_id": enc, "laterality": "OS"},
        )
    ).status_code == 400
    assert (await client.put(intent["upload_url"], content=content)).status_code == 200
    assert (
        await client.post(
            f"/api/v1/uploads/{intent['asset_id']}/complete",
            params={"encounter_id": enc, "laterality": "OS"},
        )
    ).status_code == 200

    def inference(path, overlay):
        assert path.read_bytes() == content
        overlay.write_bytes(content)
        return {
            "dr_grade": 1,
            "model_sha256": "test-only",
            "gradcam_head": "dr",
            "gradcam_class": 1,
        }

    monkeypatch.setattr(clinical_tools, "analyse_image", inference)
    analysed = await client.post(f"/api/v1/encounters/{enc}/imaging")
    assert analysed.json()["images"][0]["eye"] == "OS"
    approved = await client.post(
        f"/api/v1/encounters/{enc}/approve",
        json={
            "expected_version": 1,
            "notes": "Clinician reviewed the scan.",
            "priority": "ROUTINE",
            "directives": [],
        },
    )
    assert approved.status_code == 200
    reports = (await client.get("/api/v1/reports")).json()
    report = (await client.get(f"/api/v1/reports/{reports[0]['id']}")).json()
    assert report["clinical_snapshot"]["imaging"][0]["eye"] == "OS"
    assert (await client.get(f"/api/v1/reports/{reports[0]['id']}/pdf")).content.startswith(b"%PDF")
    assert (await client.post(f"/api/v1/encounters/{enc}/imaging")).status_code == 403


@pytest.mark.asyncio
async def test_startup_marks_interrupted_work_failed(tmp_path, monkeypatch):
    from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

    from app import main
    from app.db.base import Base
    from app.models.entities import AgentTask, AnalysisRun, Encounter, Patient, Tenant

    engine = create_async_engine("sqlite+aiosqlite:///" + str(tmp_path / "restart.db"))
    factory = async_sessionmaker(engine, expire_on_commit=False)
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)
    tenant_id, patient_id, encounter_id, task_id, run_id = [uuid.uuid4() for _ in range(5)]
    async with factory() as db:
        db.add(Tenant(id=tenant_id, name="Restart test"))
        db.add(
            Patient(
                id=patient_id, tenant_id=tenant_id, mrn="restart", name="Test", age=40, gender="F"
            )
        )
        db.add(
            Encounter(
                id=encounter_id, tenant_id=tenant_id, patient_id=patient_id, status="processing"
            )
        )
        db.add(
            AgentTask(
                id=task_id,
                tenant_id=tenant_id,
                encounter_id=encounter_id,
                actor_id=uuid.uuid4(),
                goal="Test",
                status="running",
                trace=[],
                result={},
            )
        )
        db.add(
            AnalysisRun(id=run_id, tenant_id=tenant_id, encounter_id=encounter_id, status="running")
        )
        await db.commit()
    monkeypatch.setattr(main, "engine", engine)
    monkeypatch.setattr(main, "AsyncSessionLocal", factory)
    async with main.lifespan(main.app), factory() as db:
        assert (await db.get(AgentTask, task_id)).result == {"error": "PROCESS_INTERRUPTED"}
        assert (await db.get(AnalysisRun, run_id)).status == "failed"
        assert (await db.get(Encounter, encounter_id)).status == "draft"


def test_pdf_contains_no_invented_findings(monkeypatch):
    from app.modules.reports import pdf_generator

    captured = []
    original = pdf_generator.Paragraph

    def paragraph(text, *args, **kwargs):
        captured.append(text)
        return original(text, *args, **kwargs)

    monkeypatch.setattr(pdf_generator, "Paragraph", paragraph)
    pdf_generator.generate_clinical_report_pdf({"patient": {}, "notes": "", "directives": []})
    text = " ".join(captured)
    assert "No stored model analysis" in text
    assert "No clinician notes recorded" in text
    assert "Grade 3" not in text and "88%" not in text and "Macular Edema" not in text
    captured.clear()
    pdf_generator.generate_clinical_report_pdf(
        {
            "patient": {},
            "imaging": [
                {"eye": "OS", "dr_grade": 1, "dr_probabilities": [0.1, 0.7, 0.1, 0.05, 0.05]}
            ],
        }
    )
    assert "OS" in captured and "70.0%" in captured

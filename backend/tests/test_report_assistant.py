import json
import uuid

import httpx
import pytest

from app.core.config import settings
from app.modules.reports import assistant


@pytest.fixture
def assistant_config(monkeypatch):
    monkeypatch.setattr(settings, "ENV", "development")
    monkeypatch.setattr(settings, "LLM_PROVIDER", "openai")
    monkeypatch.setattr(settings, "REPORT_ASSISTANT_ALLOW_LOCAL_CONTEXT", True)
    monkeypatch.setattr(settings, "OPENAI_API_KEY", "test-key-never-used-on-network")
    monkeypatch.setattr(settings, "REPORT_ASSISTANT_MODEL", "configured-model")
    from app.api.v1.report_assistant import _requests

    _requests.clear()


def request_body(language="en"):
    return {
        "question": "Which eye is affected?",
        "language": language,
        "local_report": {
            "reference": "test-report-v1",
            "sections": [
                {"id": "right_eye", "title": "Right eye", "text": "The right eye needs review."}
            ],
        },
    }


def model_response(
    answer="The report says your right eye needs review.",
    status="answered",
    section="right_eye",
    quote="right eye needs review",
):
    return json.dumps(
        {
            "status": status,
            "answer": answer,
            "citations": [{"section_id": section, "quote": quote}] if status == "answered" else [],
        }
    )


@pytest.mark.asyncio
async def test_report_answer_citations_language_and_provider_payload(
    client, assistant_config, monkeypatch
):
    captured = []

    async def fake_model(payload):
        captured.append(payload)
        return model_response("رپورٹ کے مطابق دائیں آنکھ کے معائنے کی ضرورت ہے۔")

    monkeypatch.setattr(assistant, "request_model", fake_model)
    response = await client.post("/api/v1/report-assistant/answers", json=request_body("ur"))
    assert response.status_code == 200
    assert response.json()["citations"][0]["title"] == "Right eye"
    assert response.json()["language"] == "ur"
    assert captured[0]["store"] is False
    assert captured[0]["text"]["format"]["strict"] is True
    assert "tools" not in captured[0]
    assert "test-report-v1" not in captured[0]["input"]


@pytest.mark.asyncio
@pytest.mark.parametrize(
    "raw",
    [
        model_response(section="invented"),
        model_response(quote="invented finding"),
        '{"status":"answered","answer":"Unsupported","citations":[]}',
        "not json",
    ],
)
async def test_invalid_evidence_is_not_shown(client, assistant_config, monkeypatch, raw):
    async def fake_model(_):
        return raw

    monkeypatch.setattr(assistant, "request_model", fake_model)
    result = await client.post("/api/v1/report-assistant/answers", json=request_body())
    assert result.status_code == 502
    assert result.json()["code"] == "ASSISTANT_INVALID_ANSWER"
    assert "invented finding" not in result.text


@pytest.mark.asyncio
async def test_roman_urdu_is_not_accepted_for_urdu(client, assistant_config, monkeypatch):
    async def fake_model(_):
        return model_response("Aap ki daayin aankh")

    monkeypatch.setattr(assistant, "request_model", fake_model)
    response = await client.post("/api/v1/report-assistant/answers", json=request_body("ur"))
    assert response.status_code == 502


@pytest.mark.asyncio
@pytest.mark.parametrize("status", ["not_in_report", "clinician_required"])
async def test_abstention_uses_controlled_copy(client, assistant_config, monkeypatch, status):
    async def fake_model(_):
        return model_response("Unsupported medical claim", status=status)

    monkeypatch.setattr(assistant, "request_model", fake_model)
    response = await client.post("/api/v1/report-assistant/answers", json=request_body())
    assert response.status_code == 200
    assert "Unsupported medical claim" not in response.text
    assert response.json()["citations"] == []


@pytest.mark.asyncio
async def test_provider_not_configured_and_local_context_disabled(
    client, assistant_config, monkeypatch
):
    monkeypatch.setattr(settings, "OPENAI_API_KEY", "")
    response = await client.post("/api/v1/report-assistant/answers", json=request_body())
    assert response.status_code == 503
    assert response.json()["code"] == "ASSISTANT_NOT_CONFIGURED"
    monkeypatch.setattr(settings, "REPORT_ASSISTANT_ALLOW_LOCAL_CONTEXT", False)
    assert (
        await client.post("/api/v1/report-assistant/answers", json=request_body())
    ).status_code == 403


@pytest.mark.asyncio
async def test_production_fails_closed(client, assistant_config, monkeypatch):
    monkeypatch.setattr(settings, "ENV", "production")
    result = await client.post("/api/v1/report-assistant/answers", json=request_body())
    assert result.status_code == 401
    assert result.json()["code"] == "UNAUTHORIZED"


@pytest.mark.asyncio
async def test_missing_report_and_validation(client, assistant_config):
    result = await client.post(
        "/api/v1/report-assistant/answers",
        json={"question": "Explain", "report_id": str(uuid.uuid4())},
    )
    assert result.status_code == 404
    for question in ["   ", "x" * 801]:
        body = request_body()
        body["question"] = question
        assert (await client.post("/api/v1/report-assistant/answers", json=body)).status_code == 422
    body = request_body()
    body["report_id"] = str(uuid.uuid4())
    assert (await client.post("/api/v1/report-assistant/answers", json=body)).status_code == 422


@pytest.mark.asyncio
async def test_openai_http_adapter_and_timeout(assistant_config, monkeypatch):
    original_client = httpx.AsyncClient

    def handler(request):
        assert str(request.url) == "https://api.openai.com/v1/responses"
        assert request.headers["authorization"] == "Bearer test-key-never-used-on-network"
        return httpx.Response(
            200,
            json={
                "status": "completed",
                "output": [
                    {"type": "reasoning", "summary": []},
                    {
                        "type": "message",
                        "content": [{"type": "output_text", "text": model_response()}],
                    },
                ],
            },
        )

    monkeypatch.setattr(
        httpx,
        "AsyncClient",
        lambda **kwargs: original_client(transport=httpx.MockTransport(handler), **kwargs),
    )
    assert (
        json.loads(
            await assistant.request_model(
                {
                    "instructions": "test",
                    "input": "{}",
                    "text": {"format": {"schema": {"type": "object", "properties": {}}}},
                }
            )
        )["status"]
        == "answered"
    )

    def timeout(_):
        raise httpx.ReadTimeout("provider body must not leak")

    monkeypatch.setattr(
        httpx,
        "AsyncClient",
        lambda **kwargs: original_client(transport=httpx.MockTransport(timeout), **kwargs),
    )
    with pytest.raises(Exception) as error:
        await assistant.request_model(
            {
                "instructions": "test",
                "input": "{}",
                "text": {"format": {"schema": {"type": "object", "properties": {}}}},
            }
        )
    assert error.value.code == "LLM_TIMEOUT"
    assert "provider body" not in str(error.value)


@pytest.mark.asyncio
async def test_server_report_uses_only_approved_scoped_content(
    client, db_session, assistant_config, monkeypatch
):
    from sqlalchemy import select

    from app.models.entities import ReportVersion

    captured = []

    async def fake_model(payload):
        captured.append(json.loads(payload["input"]))
        return model_response(section="review_notes", quote="right eye needs review")

    monkeypatch.setattr(assistant, "request_model", fake_model)
    registered = await client.post(
        "/api/v1/registrations",
        json={"name": "Private patient name", "age": 42, "gender": "F", "mrn": "PRIVATE-MRN", "phone": "+923001234567"},
    )
    encounter_id = registered.json()["encounter_id"]
    await client.post(
        f"/api/v1/encounters/{encounter_id}/approve",
        json={
            "expected_version": 1,
            "notes": "The right eye needs review.",
            "priority": "ROUTINE",
            "directives": [{"id": "unchecked", "label": "Must not be included", "checked": False}],
        },
    )
    report = (await db_session.execute(select(ReportVersion))).scalar_one()
    payload = {"question": "Which eye?", "report_id": str(report.id)}
    response = await client.post("/api/v1/report-assistant/answers", json=payload)
    assert response.status_code == 200
    content = json.dumps(captured)
    assert "Private patient name" not in content
    assert "PRIVATE-MRN" not in content
    assert "Must not be included" not in content
    report.status = "draft"
    await db_session.commit()
    assert (await client.post("/api/v1/report-assistant/answers", json=payload)).status_code == 404
    report.status = "approved"
    report.tenant_id = uuid.uuid4()
    await db_session.commit()
    assert (await client.post("/api/v1/report-assistant/answers", json=payload)).status_code == 404
    assert len(captured) == 1

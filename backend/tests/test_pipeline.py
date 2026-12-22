import asyncio
import json

import pytest

from app.modules.workflows import agent


async def register(client):
    response = await client.post(
        "/api/v1/registrations",
        json={"name": "Pipeline test", "age": 50, "gender": "M", "mrn": "PIPE-1", "phone": "+923001234567"},
    )
    return response.json()["encounter_id"]


def model_sequence(monkeypatch, actions):
    actions = iter(actions)

    async def fake(instructions, data, schema):
        action = next(actions)
        return json.dumps(
            {
                "action": action,
                "text": "Please record symptoms"
                if action == "ask_question"
                else "No images available; clinician review required.",
                "evidence_quotes": ["missing_images"] if action == "finish" else [],
            }
        )

    monkeypatch.setattr(agent, "generate_json", fake)


@pytest.mark.asyncio
async def test_real_pipeline_no_fake_findings_without_provider(client):
    enc = await register(client)
    assert (await client.post(f"/api/v1/encounters/{enc}/analysis")).status_code == 202
    for _ in range(40):
        await asyncio.sleep(0.025)
        state = (await client.get(f"/api/v1/encounters/{enc}/analysis")).json()
        if state["status"] == "failed":
            break
    assert state["status"] == "failed"
    review = (await client.get(f"/api/v1/encounters/{enc}/review")).json()
    assert review["notes"] == ""
    assert review["priority"] == "ROUTINE"


@pytest.mark.asyncio
async def test_agent_tool_feedback_pause_resume_and_draft(client, monkeypatch):
    enc = await register(client)
    model_sequence(
        monkeypatch,
        [
            "get_intake",
            "ask_question",
            "get_history",
            "analyse_images",
            "evaluate_priority",
            "finish",
        ],
    )
    started = await client.post(f"/api/v1/web/encounters/{enc}/agent", json={})
    assert started.status_code == 200
    task = started.json()
    assert task["status"] == "waiting_for_input"
    resumed = await client.post(
        f"/api/v1/web/agent-tasks/{task['id']}/resume",
        json={"answer": "Recorded symptoms for review"},
    )
    assert resumed.status_code == 200
    assert resumed.json()["status"] == "completed"
    assert [t["action"] for t in resumed.json()["trace"]] == [
        "get_intake",
        "ask_question",
        "human_answer",
        "get_history",
        "analyse_images",
        "evaluate_priority",
        "finish",
    ]
    review = (await client.get(f"/api/v1/encounters/{enc}/review")).json()
    assert review["status"] == "awaiting_review"
    assert "clinician review required" in review["notes"]
    assert review["priority"] == "ROUTINE"


@pytest.mark.asyncio
async def test_agent_repeated_tools_fail_with_bounded_trace(client, monkeypatch):
    enc = await register(client)
    model_sequence(monkeypatch, ["get_intake", "get_intake"])
    response = await client.post(f"/api/v1/web/encounters/{enc}/agent", json={})
    assert response.json()["status"] == "failed"
    assert len(response.json()["trace"]) == 1

"""One explicit provider; no fallback and no credentials returned to clients."""

import asyncio
import json

import httpx

from app.core.config import settings
from app.core.errors import AppException

generation_slot = asyncio.Semaphore(1)


def configured():
    model = settings.LLM_MODEL or settings.REPORT_ASSISTANT_MODEL
    keys = {
        "ollama": True,
        "openai": bool(settings.OPENAI_API_KEY),
        "anthropic": bool(settings.ANTHROPIC_API_KEY),
        "groq": bool(settings.GROQ_API_KEY.strip()),
    }
    return bool(model and keys.get(settings.LLM_PROVIDER, False))


def failure(code="LLM_UNAVAILABLE", status=503):
    return AppException(
        status,
        code,
        "Language service unavailable",
        "Check the configured provider and model on the server.",
    )


def provider_schema(value):
    """Keep structural constraints; application validation enforces field limits."""
    if isinstance(value, list):
        return [provider_schema(v) for v in value]
    if not isinstance(value, dict):
        return value
    result = {
        k: provider_schema(v)
        for k, v in value.items()
        if k
        not in {"default", "minimum", "maximum", "minLength", "maxLength", "minItems", "maxItems"}
    }
    if result.get("type") == "object":
        result["additionalProperties"] = False
        result["required"] = list(result.get("properties", {}))
    return result


async def generate_json(instructions: str, data: dict, schema: dict) -> str:
    if not configured():
        raise failure("LLM_NOT_CONFIGURED")
    if (
        settings.ENV.lower() in {"production", "prod"}
        and settings.LLM_PROVIDER in {"openai", "anthropic", "groq"}
        and not settings.ALLOW_HOSTED_CLINICAL_LLM
    ):
        raise failure("HOSTED_CLINICAL_LLM_DISABLED")
    model = settings.LLM_MODEL or settings.REPORT_ASSISTANT_MODEL
    content = json.dumps(data, ensure_ascii=False)
    if len(content) > 60000:
        raise failure("LLM_CONTEXT_TOO_LARGE", 422)
    schema = provider_schema(schema)
    provider = settings.LLM_PROVIDER
    headers = {}
    if provider == "ollama":
        url = settings.OLLAMA_BASE_URL.rstrip("/") + "/api/chat"
        payload = {
            "model": model,
            "stream": False,
            "format": schema,
            "messages": [
                {"role": "system", "content": instructions},
                {"role": "user", "content": content},
            ],
            "options": {"temperature": 0, "num_ctx": 8192, "num_predict": 2048},
        }
    elif provider == "openai":
        url = "https://api.openai.com/v1/responses"
        headers = {"Authorization": f"Bearer {settings.OPENAI_API_KEY}"}
        payload = {
            "model": model,
            "store": False,
            "instructions": instructions,
            "input": content,
            "max_output_tokens": 2048,
            "text": {
                "format": {
                    "type": "json_schema",
                    "name": "result",
                    "strict": True,
                    "schema": schema,
                }
            },
        }
    elif provider == "groq":
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {"Authorization": f"Bearer {settings.GROQ_API_KEY.strip()}"}
        if settings.GROQ_JSON_MODE == "object":
            instructions += "\nReturn only a JSON object matching this schema:\n" + json.dumps(
                schema, ensure_ascii=False
            )
            response_format = {"type": "json_object"}
        else:
            response_format = {
                "type": "json_schema",
                "json_schema": {"name": "result", "strict": True, "schema": schema},
            }
        payload = {
            "model": model,
            "stream": False,
            "max_completion_tokens": settings.GROQ_MAX_COMPLETION_TOKENS,
            "messages": [
                {"role": "system", "content": instructions},
                {"role": "user", "content": content},
            ],
            "response_format": response_format,
        }
    else:
        url = "https://api.anthropic.com/v1/messages"
        headers = {"x-api-key": settings.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01"}
        payload = {
            "model": model,
            "max_tokens": 2048,
            "system": instructions,
            "messages": [{"role": "user", "content": content}],
            "output_config": {"format": {"type": "json_schema", "schema": schema}},
        }
    try:
        async with (
            generation_slot,
            httpx.AsyncClient(timeout=settings.LLM_TIMEOUT_SECONDS) as client,
        ):
            response = await client.post(url, headers=headers, json=payload)
            if response.status_code == 429:
                raise failure("LLM_BUSY", 429)
            response.raise_for_status()
            result = response.json()
        if provider == "ollama":
            if not result.get("done") or result.get("done_reason") == "length":
                raise failure("LLM_INCOMPLETE", 502)
            raw = result["message"]["content"]
        elif provider == "openai":
            if result.get("status") != "completed":
                raise failure("LLM_INCOMPLETE", 502)
            raw = "".join(
                p["text"]
                for i in result.get("output", [])
                if i.get("type") == "message"
                for p in i.get("content", [])
                if p.get("type") == "output_text"
            )
        elif provider == "groq":
            choices = result["choices"]
            if not isinstance(choices, list) or (choices and not isinstance(choices[0], dict)):
                raise failure("LLM_INVALID_RESPONSE", 502)
            if not choices or choices[0].get("finish_reason") != "stop":
                raise failure("LLM_INCOMPLETE", 502)
            raw = choices[0]["message"]["content"]
        else:
            if result.get("stop_reason") != "end_turn":
                raise failure("LLM_INCOMPLETE", 502)
            raw = "".join(p["text"] for p in result.get("content", []) if p.get("type") == "text")
        json.loads(raw)
        return raw
    except httpx.TimeoutException as exc:
        raise failure("LLM_TIMEOUT", 504) from exc
    except (httpx.HTTPError, ValueError, KeyError, TypeError) as exc:
        raise failure("LLM_INVALID_RESPONSE", 502) from exc

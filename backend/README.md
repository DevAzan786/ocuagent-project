# OcuAgent backend

This service provides the OcuAgent API and background workflows. This repository does not include project documentation, training datasets, or model weights; see the root README for the project overview and development entry points.

From this directory, configure `.env` using `.env.example`, provision staff with `python -m app.bootstrap`, and start `python -m uvicorn app.main:app --workers 1`.

## Use Groq for language-model requests

Put these settings in `backend/.env` or set them in the backend process environment. Supply the actual key through the server environment or the ignored `.env` file.

```dotenv
LLM_PROVIDER=groq
LLM_MODEL=openai/gpt-oss-20b
GROQ_API_KEY=<your-groq-api-key>
```

Start or restart the backend from `backend/` so it reads that directory's `.env`. Groq handles intake summaries, clinical case preparation and patient report explanations through the shared provider. By default the model must support [Groq strict Structured Outputs](https://console.groq.com/docs/structured-outputs). If strict generation fails for your model, set `GROQ_JSON_MODE=object` to request a JSON object with the schema in the prompt. OcuAgent still validates the response using its application schemas. The authenticated `GET /api/v1/system/readiness` endpoint shows the selected provider and whether its settings are present. Test a synthetic intake summary to check actual connectivity. Retinal inference still requires a separate model artifact.

If Groq rejects the requested completion budget with HTTP 429, set `GROQ_MAX_COMPLETION_TOKENS` below the limit reported for your project. A lower budget can truncate longer responses, which the backend handles as incomplete.

Groq is a hosted service and receives the text supplied to it by these workflows, including clinical context. Use synthetic records for the initial test and confirm your institution's requirements and [Groq's data controls](https://console.groq.com/docs/your-data) before sending patient information.

For a production database, apply schema changes as a separate release operation with `alembic upgrade head` before starting the API. Production startup does not create or mutate tables automatically; local development retains `create_all` for convenience. Create future revisions with `alembic revision --autogenerate -m "describe the schema change"` and review the generated SQL before applying it.

Tests: `python -m pytest tests -q`. Lint: `python -m ruff check app tests`.

Do not enable the development identity or OTP test mode for real patient use. Provider credentials and model weights must be configured explicitly. The Android patient application is maintained in `../ocuagent-app` and needs an Android build and target-device acceptance run before release.

`.env.production.example` lists the production settings. Supply a verified PostgreSQL TLS endpoint, exact trusted API hostname, HTTPS web origin, approved model artifact and its independently verified SHA-256, reviewed triage rules, and a live SMS gateway. Set `ALLOW_HOSTED_CLINICAL_LLM=true` only after the institution has approved the hosted provider for clinical text. The application can pass clinical free text to the provider, so this setting does not anonymize the payload.

## Production serving and logging

Serve the built web client and API behind the same HTTPS origin. [The nginx configuration](../deploy/nginx/ocuagent.conf) is a starting point for a single-host deployment. Replace the hostname and certificate paths, set that hostname in `TRUSTED_HOSTS`, build the web client with its default same-origin API configuration, and use the HTTPS API origin for the Android release. Validate the resulting configuration with `nginx -t`. Terminate TLS at the proxy and keep the API port private.

Install the locked backend dependencies in a dedicated runtime environment with `uv sync --locked --no-dev`. The lock uses CUDA 12.6 wheels. Verify model inference and Grad-CAM on the deployment GPU before release. For a local development environment shared with notebooks, use `uv sync --locked --inexact --extra dev` to preserve packages installed outside the backend lock.

```shell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1 --proxy-headers --forwarded-allow-ips 127.0.0.1 --no-access-log --log-config ../deploy/uvicorn-logging.json
```

The backend emits structured request events using server-generated request IDs and route templates. Keep the default raw URL access log disabled, including in load balancers or other proxies. Send application logs to a restricted central sink, alert on authentication failures, throttling, and service errors, and set access and retention according to institutional policy. Incident investigations can correlate the response's `X-Request-ID` with the backend event. Clinical approval and rejection events remain recorded in the database.

Before handling patient data, verify restore from an encrypted backup, storage and database encryption at rest, monitoring and incident response, staff account lifecycle and MFA, and load and abuse controls at the edge. The in-process limiter and workflow runner assume one backend process. Multi-instance deployment requires shared rate limiting and durable job coordination. Rotate any provider credential shared in a chat and provision its replacement from a secrets store.

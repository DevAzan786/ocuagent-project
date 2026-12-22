import asyncio
import json
import logging
import uuid
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from datetime import UTC, datetime
from importlib.metadata import version
from pathlib import Path
from time import monotonic

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select, update

from app.api.v1.agents import router as agents_router
from app.api.v1.appointments import router as appointments_router
from app.api.v1.clinical import router as clinical_router
from app.api.v1.encounters import router as encounters_router
from app.api.v1.health import router as health_router
from app.api.v1.patient_portal import router as patient_portal_router
from app.api.v1.patients import router as patients_router
from app.api.v1.pipeline import router as pipeline_router
from app.api.v1.registrations import router as registrations_router
from app.api.v1.report_assistant import router as report_assistant_router
from app.api.v1.reports import router as reports_router
from app.api.v1.session import router as session_router
from app.api.v1.tenant import router as tenant_router
from app.api.v1.uploads import router as uploads_router
from app.api.v1.worklist import router as worklist_router
from app.core.config import settings
from app.core.errors import (
    AppException,
    ProblemDetail,
    ValidationErrorDetail,
    app_exception_handler,
)
from app.core.request_limits import RequestBodyLimit
from app.db.base import Base
from app.db.session import AsyncSessionLocal, engine
from app.models.entities import AgentTask, AnalysisRun, Encounter
from app.modules.workflows.pipeline_runner import execute_pipeline_worker


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.session_factory = AsyncSessionLocal
    if is_production:
        from packaging.version import Version

        if Version(version("torch")) < Version("2.14.0"):
            raise RuntimeError("Install the locked PyTorch runtime before production startup.")
    else:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    # Local deployment runs one API worker. Interrupted work must never appear successful.
    async with AsyncSessionLocal() as db:
        await db.execute(
            update(AgentTask)
            .where(AgentTask.status == "running")
            .values(status="failed", result={"error": "PROCESS_INTERRUPTED"})
        )
        await db.execute(
            update(AnalysisRun).where(AnalysisRun.status == "running").values(status="failed")
        )
        await db.execute(
            update(Encounter).where(Encounter.status == "processing").values(status="draft")
        )
        queued = list(
            (await db.scalars(select(AnalysisRun.id).where(AnalysisRun.status == "queued"))).all()
        )
        await db.commit()
    app.state.background_tasks = set()
    for run_id in queued:
        task = asyncio.create_task(execute_pipeline_worker(AsyncSessionLocal, run_id))
        app.state.background_tasks.add(task)
        task.add_done_callback(app.state.background_tasks.discard)
    yield
    tasks = list(app.state.background_tasks)
    for task in tasks:
        task.cancel()
    await asyncio.gather(*tasks, return_exceptions=True)
    await engine.dispose()


is_production = settings.ENV.lower() in {"production", "prod"}
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    lifespan=lifespan,
    openapi_url=None if is_production else "/openapi.json",
    docs_url=None if is_production else "/docs",
    redoc_url=None if is_production else "/redoc",
)
app.state.session_factory = AsyncSessionLocal
app.state.background_tasks = set()
_auth_attempts = defaultdict(deque)
_request_log = logging.getLogger("uvicorn.error").getChild("request")
app.add_middleware(RequestBodyLimit)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", settings.CSRF_HEADER_NAME, "X-Tenant-ID"],
    expose_headers=["X-Request-ID", "X-Report-Checksum"],
)
if is_production:
    logging.getLogger("uvicorn.access").disabled = True
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=settings.TRUSTED_HOSTS, www_redirect=False)

static_dir = Path(__file__).resolve().parent / "static"
if not is_production and static_dir.exists():
    app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")


@app.middleware("http")
async def security_and_request_id_middleware(request: Request, call_next):
    started = monotonic()
    req_id = str(uuid.uuid4())
    request.state.request_id = req_id
    response = None
    exception_type = None
    auth = request.method == "POST" and (
        request.url.path == f"{settings.API_V1_PREFIX}/login"
        or request.url.path.startswith(f"{settings.API_V1_PREFIX}/auth/")
    )
    if is_production and request.url.scheme != "https":
        response = JSONResponse(
            status_code=400,
            content={"code": "HTTPS_REQUIRED", "detail": "Use HTTPS.", "request_id": req_id},
        )
    elif auth:
        key = request.client.host if request.client else "unknown"
        for old, existing in tuple(_auth_attempts.items()):
            if not existing or started - existing[-1] >= 60:
                del _auth_attempts[old]
        bucket = _auth_attempts.get(key)
        if (bucket is None and len(_auth_attempts) >= 4096) or (
            bucket and sum(started - item < 60 for item in bucket) >= 20
        ):
            response = JSONResponse(
                status_code=429,
                content={"code": "AUTH_RATE_LIMIT", "detail": "Try again later.", "request_id": req_id},
                headers={"Retry-After": "60"},
            )
        else:
            bucket = _auth_attempts[key]
            while bucket and started - bucket[0] >= 60:
                bucket.popleft()
            bucket.append(started)
    if response is None:
        try:
            response = await call_next(request)
        except Exception as exc:  # noqa: BLE001 - keep exception payloads out of clients and logs
            exception_type = type(exc).__name__
            response = JSONResponse(
                status_code=500,
                content={"code": "INTERNAL_ERROR", "detail": "The request could not be completed.", "request_id": req_id},
            )
    response.headers["X-Request-ID"] = req_id
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    if request.url.path.startswith(settings.API_V1_PREFIX):
        response.headers["Cache-Control"] = "private, no-store"
    if is_production:
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'"
    route = getattr(request.scope.get("route"), "path", None)
    method = request.method if request.method in {"GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"} else "OTHER"
    event = {
        "timestamp": datetime.now(UTC).isoformat(),
        "event": "authentication_request" if auth else "http_request",
        "request_id": req_id,
        "method": method,
        "route": route or "unmatched",
        "status": response.status_code,
        "elapsed_ms": round((monotonic() - started) * 1000, 2),
    }
    if exception_type:
        event["error_type"] = exception_type
    level = logging.ERROR if response.status_code >= 500 else logging.WARNING if response.status_code >= 400 else logging.INFO
    _request_log.log(level, json.dumps(event, separators=(",", ":")))
    return response


# Register Exception Handlers
app.add_exception_handler(AppException, app_exception_handler)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    req_id = getattr(request.state, "request_id", None)
    errs = [
        ValidationErrorDetail(
            loc=[str(err["loc"][0])] if err["loc"] else [],
            msg="Invalid or missing value.",
            type=err["type"],
        )
        for err in exc.errors()
    ]
    problem = ProblemDetail(
        type="https://api.ocuagent.invalid/problems/validation",
        title="Request validation failed",
        status=status.HTTP_422_UNPROCESSABLE_CONTENT,
        code="VALIDATION",
        detail="The request body or parameters failed schema validation.",
        request_id=req_id,
        validation_errors=errs,
    )
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        content=problem.model_dump(exclude_none=True),
    )


# Root Health Route
@app.get("/healthz", tags=["System"])
async def root_health():
    return {"status": "ok", "app": "ocuagent-backend"}


# Include API v1 Routers directly with prefix so dependency_overrides works properly
app.include_router(health_router, prefix=settings.API_V1_PREFIX)
app.include_router(session_router, prefix=settings.API_V1_PREFIX)
app.include_router(registrations_router, prefix=settings.API_V1_PREFIX)
app.include_router(patients_router, prefix=settings.API_V1_PREFIX)
app.include_router(encounters_router, prefix=settings.API_V1_PREFIX)
app.include_router(uploads_router, prefix=settings.API_V1_PREFIX)
app.include_router(pipeline_router, prefix=settings.API_V1_PREFIX)
app.include_router(reports_router, prefix=settings.API_V1_PREFIX)
app.include_router(report_assistant_router, prefix=settings.API_V1_PREFIX)
app.include_router(tenant_router, prefix=settings.API_V1_PREFIX)
app.include_router(worklist_router, prefix=settings.API_V1_PREFIX)
app.include_router(appointments_router, prefix=settings.API_V1_PREFIX)
app.include_router(patient_portal_router, prefix=settings.API_V1_PREFIX)


app.include_router(agents_router, prefix=settings.API_V1_PREFIX)
app.include_router(clinical_router, prefix=settings.API_V1_PREFIX)

"""Report-only explanations with staff tenancy or verified patient ownership."""

import asyncio
from collections import deque
from time import monotonic

from fastapi import APIRouter, Depends, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.errors import ForbiddenException, NotFoundException
from app.core.passwords import token_hash
from app.core.patient_security import get_current_patient
from app.core.security import get_current_user
from app.db.session import get_db
from app.models.entities import Patient, PatientSession, ReportVersion
from app.modules.reports.assistant import answer_question, retinal_prediction_source, unavailable
from app.schemas.report_assistant import ReportAnswer, ReportQuestion, ReportSection

router = APIRouter(tags=["Report assistant"])
_requests: deque[float] = deque()
_slots = asyncio.Semaphore(3)


async def report_identity(request: Request, db: AsyncSession = Depends(get_db)):
    authorization = request.headers.get("authorization", "")
    if authorization.startswith("Bearer "):
        patient_session = await db.get(PatientSession, token_hash(authorization[7:]))
        if patient_session:
            return await get_current_patient(authorization=authorization, db=db)
    return await get_current_user(
        request=request,
        ocuagent_session=request.cookies.get(settings.SESSION_COOKIE_NAME),
        x_tenant_id=request.headers.get("X-Tenant-ID"),
        db=db,
    )


@router.post(
    "/report-assistant/answers",
    response_model=ReportAnswer,
)
async def ask_about_report(
    question: ReportQuestion,
    user=Depends(report_identity),
    db: AsyncSession = Depends(get_db),
):
    if question.local_report is not None:
        if settings.ENV != "development" or not settings.REPORT_ASSISTANT_ALLOW_LOCAL_CONTEXT:
            raise ForbiddenException("Local report context is disabled.")
        sections = question.local_report.sections
        reference = question.local_report.reference
    else:
        result = await db.execute(
            select(ReportVersion).where(
                ReportVersion.id == question.report_id,
                ReportVersion.tenant_id == user.tenant_id,
                ReportVersion.status == "approved",
            )
        )
        report = result.scalar_one_or_none()
        if report is not None and isinstance(user, Patient) and report.patient_id != user.id:
            report = None
        if report is None:
            raise NotFoundException("Approved report", str(question.report_id))
        snapshot = report.clinical_snapshot
        sections = []
        notes = str(snapshot.get("notes") or "").strip()
        if len(notes) > 2000:
            raise unavailable("ASSISTANT_REPORT_TOO_LONG", 422)
        if notes:
            sections.append(ReportSection(id="review_notes", title="Clinician review", text=notes))
        directives = [
            str(d.get("label", "")) for d in snapshot.get("directives", []) if d.get("checked")
        ]
        care_plan = "\n".join(directives).strip()
        if len(care_plan) > 2000:
            raise unavailable("ASSISTANT_REPORT_TOO_LONG", 422)
        if care_plan:
            sections.append(
                ReportSection(id="care_plan", title="Approved care plan", text=care_plan)
            )
        if source := retinal_prediction_source(snapshot):
            sections.append(source)
        if not sections:
            raise unavailable("ASSISTANT_REPORT_EMPTY", 422)
        reference = f"Report {report.id} / version {report.version}"

    from app.modules.llm.provider import configured

    if not configured():
        raise unavailable("ASSISTANT_NOT_CONFIGURED")
    now = monotonic()
    while _requests and now - _requests[0] > 60:
        _requests.popleft()
    if len(_requests) >= 20 or _slots.locked():
        raise unavailable("ASSISTANT_BUSY", 429)
    _requests.append(now)
    async with _slots:
        return await answer_question(question, sections, reference)

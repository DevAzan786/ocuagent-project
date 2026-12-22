import io
import uuid

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import NotFoundException
from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_db
from app.models.entities import Encounter, Patient, ReportVersion
from app.modules.reports.pdf_generator import generate_clinical_report_pdf
from app.schemas.reports import (
    LongitudinalHistoryItem,
    ReportListItem,
    ReportVersionResponse,
)

router = APIRouter(tags=["Reports"])


@router.get("/reports", response_model=list[ReportListItem])
async def list_reports(
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(ReportVersion, Patient)
        .join(Patient, ReportVersion.patient_id == Patient.id)
        .where(ReportVersion.tenant_id == user.tenant_id)
        .order_by(ReportVersion.approved_at.desc())
    )
    res = await db.execute(stmt)
    results = []
    for rep, pat in res.all():
        results.append(
            ReportListItem(
                id=rep.id,
                encounter_id=rep.encounter_id,
                patient_name=pat.name,
                mrn=pat.mrn,
                version=rep.version,
                status=rep.status,
                approved_at=rep.approved_at,
            )
        )
    return results


@router.get("/reports/{id}", response_model=ReportVersionResponse)
async def get_report_details(
    id: uuid.UUID,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(ReportVersion).where(
            ReportVersion.tenant_id == user.tenant_id,
            ReportVersion.id == id,
        )
    )
    rep = res.scalar_one_or_none()
    if not rep:
        raise NotFoundException("ReportVersion", str(id))

    return ReportVersionResponse(
        id=rep.id,
        encounter_id=rep.encounter_id,
        patient_id=rep.patient_id,
        version=rep.version,
        status=rep.status,
        approved_by=rep.approved_by,
        approved_at=rep.approved_at,
        checksum_sha256=rep.checksum_sha256,
        clinical_snapshot=rep.clinical_snapshot,
    )


@router.get("/reports/{id}/pdf")
async def download_report_pdf(
    id: uuid.UUID,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(ReportVersion).where(
            ReportVersion.tenant_id == user.tenant_id,
            ReportVersion.id == id,
        )
    )
    rep = res.scalar_one_or_none()
    if not rep:
        raise NotFoundException("ReportVersion", str(id))

    # Generate deterministic PDF from frozen snapshot
    pdf_bytes, checksum = generate_clinical_report_pdf(rep.clinical_snapshot)

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="report-{rep.id}.pdf"',
            "Content-Length": str(len(pdf_bytes)),
            "X-Report-Checksum": checksum,
        },
    )


@router.get("/patients/{id}/history", response_model=list[LongitudinalHistoryItem])
async def get_patient_history(
    id: uuid.UUID,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Verify patient exists
    p_res = await db.execute(
        select(Patient).where(Patient.tenant_id == user.tenant_id, Patient.id == id)
    )
    if not p_res.scalar_one_or_none():
        raise NotFoundException("Patient", str(id))

    stmt = (
        select(Encounter, ReportVersion)
        .outerjoin(ReportVersion, Encounter.id == ReportVersion.encounter_id)
        .where(
            Encounter.tenant_id == user.tenant_id,
            Encounter.patient_id == id,
        )
        .order_by(Encounter.started_at.desc())
    )
    res = await db.execute(stmt)
    history = []
    for enc, rep in res.all():
        summary = "Consultation recorded"
        if rep:
            summary = f"Signed report v{rep.version}: Priority {enc.priority}"
        elif enc.status == "processing":
            summary = "Autonomous AI analysis in progress"
        elif enc.status == "awaiting_review":
            summary = "Awaiting attending ophthalmologist review"

        history.append(
            LongitudinalHistoryItem(
                encounter_id=enc.id,
                report_id=rep.id if rep else None,
                date=enc.started_at,
                status=enc.status,
                priority=enc.priority,
                summary=summary,
            )
        )
    return history

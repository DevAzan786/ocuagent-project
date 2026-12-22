import asyncio
import json
from pathlib import Path

from sqlalchemy import select

from app.core.config import settings
from app.core.errors import NotFoundException
from app.models.entities import (
    ClinicalData,
    Encounter,
    ImageAsset,
    IntakeDraft,
    IntakeMessage,
    ReportVersion,
)
from app.modules.imaging.inference import analyse_image


async def encounter_for(db, tenant_id, encounter_id):
    encounter = await db.scalar(
        select(Encounter).where(Encounter.id == encounter_id, Encounter.tenant_id == tenant_id)
    )
    if not encounter:
        raise NotFoundException("Encounter", str(encounter_id))
    return encounter


async def run_tool(db, tenant_id, encounter_id, name):
    encounter = await encounter_for(db, tenant_id, encounter_id)
    if name == "get_intake":
        draft = await db.scalar(
            select(IntakeDraft).where(
                IntakeDraft.encounter_id == encounter_id, IntakeDraft.tenant_id == tenant_id
            )
        )
        messages = (
            await db.scalars(
                select(IntakeMessage)
                .where(
                    IntakeMessage.encounter_id == encounter_id, IntakeMessage.tenant_id == tenant_id
                )
                .order_by(IntakeMessage.sequence)
                .limit(40)
            )
        ).all()
        return {"draft": draft.text if draft else "", "messages": [m.text for m in messages]}
    if name == "get_history":
        reports = (
            await db.scalars(
                select(ReportVersion)
                .where(
                    ReportVersion.tenant_id == tenant_id,
                    ReportVersion.patient_id == encounter.patient_id,
                    ReportVersion.status == "approved",
                    ReportVersion.encounter_id != encounter_id,
                )
                .order_by(ReportVersion.approved_at.desc())
                .limit(5)
            )
        ).all()
        return {
            "reports": [
                {
                    "id": str(r.id),
                    "date": r.approved_at.isoformat(),
                    "notes": r.clinical_snapshot.get("notes", ""),
                    "directives": r.clinical_snapshot.get("directives", []),
                }
                for r in reports
            ]
        }
    if name == "analyse_images":
        images = (
            await db.scalars(
                select(ImageAsset).where(
                    ImageAsset.tenant_id == tenant_id,
                    ImageAsset.encounter_id == encounter_id,
                    ImageAsset.status == "valid",
                )
            )
        ).all()
        result = []
        for asset in images:
            base = Path(settings.STORAGE_DIR).resolve() / str(tenant_id)
            output = await asyncio.to_thread(
                analyse_image, base / f"{asset.id}.image", base / f"{asset.id}.cam.png"
            )
            result.append(
                {
                    "image_id": str(asset.id),
                    "eye": asset.laterality,
                    **output,
                    "overlay_url": f"/api/v1/images/{asset.id}/overlay",
                }
            )
        record = await db.get(ClinicalData, encounter_id)
        if not record:
            record = ClinicalData(encounter_id=encounter_id, tenant_id=tenant_id, payload={})
            db.add(record)
        record.payload = {**record.payload, "imaging": result}
        await db.commit()
        return {"images": result, "missing_images": not bool(result)}
    if name == "get_results":
        record = await db.get(ClinicalData, encounter_id)
        return record.payload if record else {"imaging": [], "not_analysed": True}
    if name == "evaluate_priority":
        # No invented clinical thresholds. Only a local, explicitly reviewed rules file is accepted.
        if not settings.TRIAGE_RULES_PATH:
            return {
                "status": "clinician_required",
                "priority": None,
                "reason": "No reviewed rules configured.",
            }
        rules = json.loads(Path(settings.TRIAGE_RULES_PATH).read_text(encoding="utf-8"))
        if not rules.get("reviewed_by") or not rules.get("version"):
            raise ValueError("Reviewed rule metadata is required")
        record = await db.get(ClinicalData, encounter_id)
        images = (record.payload if record else {}).get("imaging", [])
        matches = []
        for rule in rules.get("rules", []):
            if rule["priority"] not in {"ROUTINE", "MODERATE", "URGENT"}:
                raise ValueError("Invalid rule priority")
            if any(i["dr_grade"] >= int(rule["minimum_dr_grade"]) for i in images):
                matches.append({"priority": rule["priority"], "reason": rule["reason"]})
        priority = max(
            (m["priority"] for m in matches),
            key={"ROUTINE": 0, "MODERATE": 1, "URGENT": 2}.get,
            default=None,
        )
        return {
            "status": "suggestion" if matches else "clinician_required",
            "priority": priority,
            "matches": matches,
            "rule_version": rules["version"],
        }
    raise ValueError("Unknown clinical tool")

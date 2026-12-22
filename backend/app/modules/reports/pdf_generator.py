import hashlib
import html
import io
from typing import Any

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


def generate_clinical_report_pdf(snapshot: dict[str, Any]) -> tuple[bytes, str]:
    """Generates a deterministic clinical PDF report from an immutable clinical snapshot.
    Returns (pdf_bytes, sha256_checksum).
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36,
        invariant=1,
    )

    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        "ReportTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=22,
        textColor=colors.HexColor("#0F766E"),  # Teal-700
    )
    subtitle_style = ParagraphStyle(
        "ReportSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#475569"),  # Slate-600
    )
    section_style = ParagraphStyle(
        "SectionHeading",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#1E293B"),  # Slate-800
        spaceAfter=6,
    )
    body_style = ParagraphStyle(
        "ReportBody",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#334155"),
    )
    bold_body_style = ParagraphStyle(
        "ReportBodyBold",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#1E293B"),
    )

    story = []

    # Header
    story.append(Paragraph(html.escape(str(snapshot.get("organization", "OcuAgent"))), title_style))
    story.append(Paragraph("Clinician-approved Eye-care Report", subtitle_style))
    story.append(Spacer(1, 10))
    story.append(
        HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#0D9488"), spaceAfter=15)
    )

    # Patient & Encounter Info
    pat = snapshot.get("patient", {})
    pat_name = html.escape(str(pat.get("name", "N/A")))
    pat_mrn = html.escape(str(pat.get("mrn", "N/A")))
    pat_age = html.escape(str(pat.get("age", "N/A")))
    pat_gender = html.escape(str(pat.get("gender", "N/A")))
    approved_date = html.escape(str(snapshot.get("approved_at", "N/A")[:10]))
    priority_val = html.escape(str(snapshot.get("priority", "ROUTINE")))

    patient_info = [
        [
            Paragraph("<b>Patient Name:</b>", body_style),
            Paragraph(pat_name, bold_body_style),
            Paragraph("<b>MRN:</b>", body_style),
            Paragraph(pat_mrn, bold_body_style),
        ],
        [
            Paragraph("<b>Age / Gender:</b>", body_style),
            Paragraph(f"{pat_age} yrs / {pat_gender}", body_style),
            Paragraph("<b>Approval Date:</b>", body_style),
            Paragraph(approved_date, body_style),
        ],
        [
            Paragraph("<b>Priority:</b>", body_style),
            Paragraph(f"<b>{priority_val}</b>", bold_body_style),
            Paragraph("<b>Status:</b>", body_style),
            Paragraph("<b>APPROVED</b>", bold_body_style),
        ],
    ]
    info_table = Table(patient_info, colWidths=[100, 160, 100, 160])
    info_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
                ("PADDING", (0, 0), (-1, -1), 6),
                ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ]
        )
    )
    story.append(info_table)
    story.append(Spacer(1, 15))

    # Findings
    story.append(Paragraph("CLINICAL FINDINGS & AI ANALYSIS", section_style))
    findings_data = [
        [
            Paragraph(label, bold_body_style)
            for label in ["Eye", "Model output", "DR grade", "Model score"]
        ]
    ]
    for finding in snapshot.get("imaging", []):
        grade = finding.get("dr_grade")
        probabilities = finding.get("dr_probabilities", [])
        score = (
            f"{probabilities[grade]:.1%}"
            if isinstance(grade, int) and 0 <= grade < len(probabilities)
            else "Not recorded"
        )
        values = [
            finding.get("eye", "Not recorded"),
            "DR prediction for clinician review",
            str(grade) if grade is not None else "Not recorded",
            score,
        ]
        findings_data.append([Paragraph(html.escape(str(value)), body_style) for value in values])
    if len(findings_data) == 1:
        findings_data.append(
            [
                Paragraph(value, body_style)
                for value in [
                    "Not recorded",
                    "No stored model analysis",
                    "Not recorded",
                    "Not recorded",
                ]
            ]
        )
    findings_table = Table(findings_data, colWidths=[90, 150, 200, 80])
    findings_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#F1F5F9")),
                ("PADDING", (0, 0), (-1, -1), 6),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
            ]
        )
    )
    story.append(findings_table)
    story.append(Spacer(1, 15))

    for finding in snapshot.get("imaging", []):
        eye = html.escape(str(finding.get("eye", "Unknown eye")))
        glaucoma = finding.get("glaucoma_probability")
        if isinstance(glaucoma, (int, float)):
            story.append(
                Paragraph(f"{eye}: glaucoma model probability {glaucoma:.1%}.", body_style)
            )
        probabilities = finding.get("odir_probabilities", {})
        if probabilities:
            values = "; ".join(
                f"{html.escape(str(label))}: {value:.1%}"
                for label, value in probabilities.items()
                if isinstance(value, (int, float))
            )
            story.append(Paragraph(f"{eye}: ODIR model probabilities: {values}.", body_style))
    if snapshot.get("imaging"):
        story.append(
            Paragraph(
                "Model scores are not calibrated certainty or lesion measurements. "
                "The clinician's recorded interpretation is given below.",
                body_style,
            )
        )
    measurements = snapshot.get("measurements", {})
    if measurements:
        story.append(Spacer(1, 10))
        story.append(Paragraph("RECORDED MEASUREMENTS", section_style))
        for key, value in measurements.items():
            if value is not None and value != "":
                label = str(key).replace("_", " ")
                unit = " mmHg" if key in {"iop_od", "iop_os"} else ""
                story.append(Paragraph(html.escape(f"{label}: {value}{unit}"), body_style))

    # Attending Notes
    story.append(Paragraph("ATTENDING OPHTHALMOLOGIST NOTES", section_style))
    raw_notes = snapshot.get("notes") or "No clinician notes recorded."
    notes_text = html.escape(str(raw_notes))
    story.append(Paragraph(notes_text, body_style))
    story.append(Spacer(1, 15))

    # Care Directives
    story.append(Paragraph("CARE PLAN & DIRECTIVES", section_style))
    directives = snapshot.get("directives", [])
    if directives:
        for d in directives:
            checked_mark = "[X]" if d.get("checked") else "[ ]"
            safe_label = html.escape(str(d.get("label", "")))
            story.append(Paragraph(f"• {checked_mark} {safe_label}", body_style))
    else:
        story.append(Paragraph("No care directives recorded.", body_style))
    story.append(Spacer(1, 20))

    # Sign-off box
    clinician_name = html.escape(str(snapshot.get("approved_by_name", "Not recorded")))
    signed_timestamp = html.escape(str(snapshot.get("approved_at", "N/A")))
    signoff_box = [
        [
            Paragraph(
                f"<b>Attending Clinician:</b> {clinician_name}<br/>"
                f"<b>Approved At (UTC):</b> {signed_timestamp}<br/>"
                f"<b>Governance:</b> Human-in-the-Loop Clinical Verification Completed",
                body_style,
            )
        ]
    ]
    signoff_table = Table(signoff_box, colWidths=[520])
    signoff_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#CCFBF1")),  # Teal-50
                ("PADDING", (0, 0), (-1, -1), 8),
                ("BOX", (0, 0), (-1, -1), 1, colors.HexColor("#0D9488")),
            ]
        )
    )
    story.append(signoff_table)
    story.append(Spacer(1, 25))

    # Footer
    doc.build(story)
    pdf_bytes = buffer.getvalue()
    buffer.close()

    checksum = hashlib.sha256(pdf_bytes).hexdigest()
    return pdf_bytes, checksum

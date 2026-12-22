from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

ROOT = Path(r"D:\OcuAgent")
ASSETS = ROOT / "ocuagent_complete_output" / "thesis_assets"
OUTPUT_DIR = ROOT / "docs"
DOCX_PATH = OUTPUT_DIR / "OcuAgent_Semester_Project_Report.docx"


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_repeat_table_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def set_section_two_columns(section):
    sect_pr = section._sectPr
    cols = sect_pr.find(qn("w:cols"))
    if cols is None:
        cols = OxmlElement("w:cols")
        sect_pr.append(cols)
    cols.set(qn("w:num"), "2")
    cols.set(qn("w:space"), "360")


def add_heading(doc, text, level=1):
    p = doc.add_heading(text, level=level)
    p.paragraph_format.keep_with_next = True
    return p


def add_para(doc, text="", bold=False, italic=False, align=None):
    p = doc.add_paragraph()
    if align is not None:
        p.alignment = align
    r = p.add_run(text)
    r.bold = bold
    r.italic = italic
    r.font.name = "Times New Roman"
    r.font.size = Pt(10)
    p.paragraph_format.line_spacing = 1.08
    p.paragraph_format.space_after = Pt(4)
    return p


def add_bullets(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(2)
        p.add_run(item)


def add_numbered(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Number")
        p.paragraph_format.space_after = Pt(2)
        p.add_run(item)


def add_table(doc, headers, rows, widths=None):
    table = doc.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    hdr = table.rows[0]
    set_repeat_table_header(hdr)
    for i, header in enumerate(headers):
        cell = hdr.cells[i]
        cell.text = header
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        set_cell_shading(cell, "D9EAF7")
        for run in cell.paragraphs[0].runs:
            run.bold = True
            run.font.name = "Arial"
            run.font.size = Pt(8)
    for ridx, row in enumerate(rows):
        cells = table.add_row().cells
        for i, value in enumerate(row):
            cells[i].text = str(value)
            cells[i].vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            for run in cells[i].paragraphs[0].runs:
                run.font.name = "Arial"
                run.font.size = Pt(8)
    if widths:
        for row in table.rows:
            for i, width in enumerate(widths):
                row.cells[i].width = Inches(width)
    return table


def add_figure(doc, path, caption, width=6.3):
    if path.exists():
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.add_run().add_picture(str(path), width=Inches(width))
        c = doc.add_paragraph(caption)
        c.alignment = WD_ALIGN_PARAGRAPH.CENTER
        c.paragraph_format.space_after = Pt(6)
        for run in c.runs:
            run.italic = True
            run.font.name = "Times New Roman"
            run.font.size = Pt(9)


doc = Document()
section = doc.sections[0]
section.top_margin = Inches(0.65)
section.bottom_margin = Inches(0.65)
section.left_margin = Inches(0.7)
section.right_margin = Inches(0.7)

styles = doc.styles
styles["Normal"].font.name = "Times New Roman"
styles["Normal"].font.size = Pt(10)
for name in ["Title", "Heading 1", "Heading 2", "Heading 3"]:
    styles[name].font.name = "Arial"

header = section.header
hp = header.paragraphs[0]
hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
hr = hp.add_run("OcuAgent Semester Project Report")
hr.font.name = "Arial"
hr.font.size = Pt(8)
hr.font.color.rgb = RGBColor(80, 80, 80)

footer = section.footer
fp = footer.paragraphs[0]
fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
fp.add_run("VOLUME 1, 2026")

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("OcuAgent: Secure Agentic AI and Multi-Task Retinal")
r.font.name = "Arial"
r.font.size = Pt(22)
r.font.bold = True
r.font.color.rgb = RGBColor(0, 105, 160)
r = p.add_run("\nDisease Analysis for Clinical Web and Mobile Workflows")
r.font.name = "Arial"
r.font.size = Pt(22)
r.font.bold = True
r.font.color.rgb = RGBColor(0, 105, 160)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("AZAN ALI 231201")
r.font.name = "Arial"
r.font.size = Pt(11)
r.bold = True

add_para(doc, "Department of Artificial Intelligence, Faculty of Engineering, Air University, Islamabad, Pakistan", align=WD_ALIGN_PARAGRAPH.CENTER)
add_para(doc, "Corresponding author: Azan Ali (231201)", align=WD_ALIGN_PARAGRAPH.CENTER)

add_heading(doc, "ABSTRACT", level=1)
add_para(doc, (
    "The author developed the complete OcuAgent system for this semester project, a secure clinical decision-support system that combines "
    "multi-task retinal image analysis, a bounded agentic workflow, authenticated web and Android clients, "
    "and clinician-controlled reporting. The modeling component uses an EfficientNet-B4 backbone for three "
    "retinal tasks: five-grade diabetic retinopathy classification, eight-label ODIR disease identification, "
    "and glaucoma detection. The notebook was executed on APTOS, ODIR-5K, and REFUGE2 datasets using "
    "fixed-seed deterministic settings, task-specific loss weighting, stratified or patient-grouped splits, "
    "and 380 × 380 retinal preprocessing. On held-out test data, the model achieved 0.9181 quadratic weighted "
    "kappa and 0.8606 accuracy for APTOS, 0.5222 macro-F1 and 0.8347 macro-AUC for ODIR, and 1.0000 AUC/F1 "
    "for the REFUGE2 glaucoma partition. The implementation also uses server-side opaque staff sessions, "
    "CSRF protection, tenant and role boundaries, password hashing, patient bearer-token ownership, upload "
    "integrity checks, structured failure handling, and clinical human review. These results demonstrate a "
    "complete system; this report presents recorded model-training evidence, implemented security controls, "
    "and outstanding validation needs. The results do not establish clinical validation or production readiness."
))

p = doc.add_paragraph()
r = p.add_run("INDEX TERMS ")
r.bold = True
r.font.name = "Arial"
r.font.size = Pt(9)
r = p.add_run("Artificial intelligence, clinical decision support, EfficientNet-B4, retinal imaging, "
              "diabetic retinopathy, multi-task learning, web security, authentication, authorization")
r.font.name = "Arial"
r.font.size = Pt(9)

body_section = doc.add_section(WD_SECTION.NEW_PAGE)
body_section.top_margin = Inches(0.65)
body_section.bottom_margin = Inches(0.65)
body_section.left_margin = Inches(0.7)
body_section.right_margin = Inches(0.7)
set_section_two_columns(body_section)

add_heading(doc, "I. INTRODUCTION", level=1)
add_para(doc, (
    "Retinal diseases such as diabetic retinopathy, glaucoma, cataract, age-related macular degeneration, "
    "and hypertension-related retinal abnormalities require timely but clinically reviewed assessment. "
    "Manual examination is resource-intensive and may differ among clinicians. The OcuAgent project was "
    "developed to assist staff with structured patient information, retinal image analysis, and clinician "
    "review. It does not replace an ophthalmologist or create autonomous diagnosis."
))
add_para(doc, (
    "The project combines three implementation layers. First, a multi-task deep-learning notebook analyses "
    "three public retinal datasets. Second, a FastAPI backend provides identity, tenant isolation, uploads, "
    "inference, appointments, report generation, and bounded agent operations. Third, a React web portal "
    "and a native Android patient application consume authenticated APIs. The objective is to demonstrate "
    "that machine-learning development and information-security controls must be evaluated together."
))
add_para(doc, "The principal research questions addressed by this project are:")
add_numbered(doc, [
    "How accurately can a shared EfficientNet-B4 representation support DR grading, ODIR disease classification, and glaucoma detection?",
    "How should dataset imbalance, patient or image leakage, and multi-task loss be managed?",
    "Which security mechanisms are required to protect staff, patient, clinical-record, and image workflows?",
    "How can model predictions be presented honestly as decision support rather than approved medical conclusions?",
])
add_para(doc, "The main contributions of this study are:")
add_bullets(doc, [
    "A reproducible multi-dataset EfficientNet-B4 training notebook with deterministic seeds and complete held-out metrics.",
    "Three task heads with a masked multi-task loss and imbalance-aware class weights.",
    "A FastAPI integration architecture with staff, patient, tenant, role, upload, and CSRF security boundaries.",
    "Grad-CAM visualization, calibration, ROC/PR, confusion, and bootstrap analyses for transparent model evaluation.",
    "A documented distinction between implementation evidence and remaining clinical, device, and production acceptance.",
])

add_heading(doc, "II. BACKGROUND AND RELATED WORK", level=1)
add_heading(doc, "A. Retinal Disease Analysis", level=2)
add_para(doc, (
    "Diabetic retinopathy severity is ordinal: small changes in grade may carry large clinical meaning. "
    "For this reason, accuracy alone is insufficient and quadratic weighted kappa is used for APTOS "
    "evaluation. ODIR is a multi-label problem, while REFUGE2 glaucoma detection is a binary task. "
    "A shared backbone can reduce duplicated computation, but task interference and class imbalance can "
    "reduce minority-label performance."
))
add_heading(doc, "B. Multi-Task Learning and Imbalance", level=2)
add_para(doc, (
    "The notebook assigns task-specific inverse-frequency or positive-class weights and masks unavailable "
    "task labels. This is important because a model that uses one dataset label must not calculate loss "
    "for another dataset's missing target. Dynamic task weighting, in combination with a composite validation "
    "score, is used to prioritize a checkpoint that remains effective across tasks."
))
add_heading(doc, "C. Security in Clinical AI Applications", level=2)
add_para(doc, (
    "Clinical software requires identity and authorization controls beyond model accuracy. Staff credentials "
    "must be hashed, sessions revoked, tenant selection constrained, browser mutations protected by CSRF, "
    "and patient records separated from staff identities. Image uploads also require ownership, checksum, "
    "format, size, dimension, and age checks. Finally, model failure must return a visible error instead of "
    "fabricated clinical results."
))

add_heading(doc, "III. PROPOSED SYSTEM MODEL", level=1)
add_heading(doc, "A. End-to-End Architecture", level=2)
add_figure(doc, ASSETS / "preprocessing_examples.png",
           "FIGURE 1. Representative retinal preprocessing and test transformations.", 6.2)
add_para(doc, (
    "The system begins with patient registration and encounter creation. A clinician or reception workflow "
    "records intake information and requests an authenticated retinal image upload. The backend validates "
    "the upload intent and bytes, stores the image as an encounter-owned asset, runs preprocessing, and "
    "produces three model outputs. A clinician then edits and approves or rejects the result. The React "
    "interface and Android application receive only information permitted by their authenticated session."
))
add_heading(doc, "B. Dataset Description", level=2)
add_table(doc,
          ["Dataset", "Task", "Source use", "Split / sample count"],
          [
              ["APTOS 2019", "5-grade DR", "3534 accepted after exact-duplicate screening", "2473 train / 530 val / 531 test"],
              ["ODIR-5K", "8-label eye disease", "6392 eye records", "4468 train / 964 val / 960 test"],
              ["REFUGE2", "Glaucoma / normal", "400 label-recognized cases; random stratified split", "280 train / 60 val / 60 test"],
          ], [1.1, 1.2, 2.0, 2.0])
add_heading(doc, "C. Data Preprocessing", level=2)
add_para(doc, (
    "Retinal images are decoded and audited, exact duplicates are identified by SHA-256, and files are "
    "normalized to 380 × 380 inputs. The training pipeline uses LAB luminance CLAHE, image resizing and "
    "augmentation, and ImageNet normalization. APTOS uses a 70/15/15 stratified split, ODIR uses patient-"
    "grouped splitting to prevent eye-level patient overlap. REFUGE2 uses a seeded stratified random split of 400 filename-recognized cases; it does not preserve official partitions."
))

add_heading(doc, "D. Multi-Task Model", level=2)
add_para(doc, (
    "OcuAgentMultiTaskNet uses timm EfficientNet-B4 as a shared pretrained backbone. The final feature "
    "representation feeds task heads for five DR grades, eight ODIR labels, and glaucoma probability. "
    "The implementation contains 17,573,718 trainable parameters. Masked loss prevents unavailable labels "
    "from contributing to training. The model is optimized with inverse-frequency weights, task uncertainty "
    "or dynamic weighting, and AdamW."
))
add_heading(doc, "E. Training and Export", level=2)
add_para(doc, (
    "Training used seed 42, 15 epochs, an effective batch size of 32, FP32 inference, gradient accumulation "
    "of 4, and a Tesla T4 GPU. The best validation composite score was 0.7819 at epoch 13. The resulting "
    "weights, TorchScript export, metadata, Grad-CAM output, and validation artifacts were generated for "
    "backend integration."
))

add_heading(doc, "IV. SECURITY AND SOFTWARE MECHANISMS", level=1)
add_heading(doc, "A. Staff Authentication and Session Control", level=2)
add_para(doc, (
    "Staff passwords are stored using salted scrypt and constant-time digest comparison. Server-side opaque "
    "login sessions are time-limited and can be revoked by logout. Bearer and cookie sessions are checked "
    "against hashed session tokens. State-changing cookie requests require a valid HMAC-bound CSRF token."
))
add_heading(doc, "B. Authorization and Tenant Isolation", level=2)
add_para(doc, (
    "The backend applies a membership check before selecting a tenant and verifies that the tenant is active "
    "and associated with the authenticated actor. Administrative roles are restricted from clinical record "
    "paths. A tenant database context is applied for row-level isolation. Patient sessions use separate "
    "bearer-token ownership checks and cannot authorize staff agent operations."
))
add_heading(doc, "C. Upload Integrity and Processing Security", level=2)
add_para(doc, (
    "Upload requests are scoped to an encounter and eye. The backend checks intent age, byte length, "
    "SHA-256 integrity, actual image format, dimensions, ownership, and encounter/eye identity before "
    "accepting an asset. Requests from an incorrect tenant or path are denied."
))
add_heading(doc, "D. Agent and LLM Boundaries", level=2)
add_para(doc, (
    "The web agent has an allowlist of clinical tools and a maximum recorded-step budget. It cannot choose "
    "arbitrary patient IDs, execute SQL or shell commands, browse the internet, or approve reports. Provider "
    "credentials remain on the server. Missing providers or model weights produce explicit failures."
))
add_heading(doc, "E. Evidence of Verified Security Behavior", level=2)
add_para(doc, (
    "The backend verification suite reports 57 passing tests covering credentials, tenant denial, session "
    "behavior, registration integrity, upload corruption and eye mismatch, and patient authentication. "
    "The frontend passes typecheck, lint, production build, privacy scan, 19 demo browser tests, and a "
    "real-backend browser journey for login, registration, repeated visits, upload/retrieval, and logout."
))

add_heading(doc, "V. EXPERIMENTAL RESULTS", level=1)
add_heading(doc, "A. Training Results", level=2)
add_figure(doc, ASSETS / "learning_loss.png",
           "FIGURE 2. Training and validation loss across 15 epochs.", 6.2)
add_para(doc, (
    "Training loss decreased steadily from 2.2035 to 0.4344. The validation composite improved rapidly in "
    "the first epochs and reached 0.7819 at epoch 13. Validation loss rose after epoch 6, indicating that "
    "overfitting was possible; checkpoint selection therefore used held-out validation performance rather "
    "than the final epoch."
))
add_heading(doc, "B. APTOS Diabetic Retinopathy", level=2)
add_figure(doc, ASSETS / "aptos_metrics.png",
           "FIGURE 3. APTOS grade-level accuracy, precision, recall, F1 and AUC.", 6.2)
add_table(doc,
          ["Metric", "Test result"],
          [
              ["Quadratic weighted kappa", "0.9181"],
              ["Accuracy", "0.8606"],
              ["Macro-F1", "0.7205"],
              ["Macro-AUC", "0.9673"],
          ], [3.8, 2.0])
add_para(doc, (
    "The APTOS model achieved strong ordinal agreement and high macro-AUC. Bootstrap confidence interval "
    "for QWK was 0.8874–0.9424. Per-class performance was lower for grades G1 and G3, reflecting fewer "
    "examples and visual similarity to neighboring grades."
))
add_heading(doc, "C. ODIR-5K Multi-Label Classification", level=2)
add_figure(doc, ASSETS / "odir_metrics.png",
           "FIGURE 4. ODIR per-label metrics on the held-out test set.", 6.2)
add_table(doc,
          ["Metric", "Test result", "95% bootstrap interval"],
          [
              ["Macro-F1", "0.5222", "0.4846–0.5557"],
              ["Macro-AUC", "0.8347", "Not recorded"],
          ], [2.2, 1.5, 2.4])
add_para(doc, (
    "Macro-F1 was limited by low-support or visually ambiguous labels such as hypertension and other "
    "disease categories. Myopia achieved the strongest per-label F1 (0.7767), while the overall ODIR result "
    "shows useful multi-label signal but not sufficient performance for clinical use."
))
add_heading(doc, "D. REFUGE2 Glaucoma Detection", level=2)
add_figure(doc, ASSETS / "refuge_metrics.png",
           "FIGURE 5. REFUGE2 glaucoma test metrics and calibration.", 6.2)
add_para(doc, (
    "On 60 held-out REFUGE2 cases, the glaucoma result was perfect: accuracy, precision, sensitivity, "
    "specificity, F1 and AUC all equaled 1.0000. Because the test partition contains only six positive "
    "cases, this result is highly sensitive to a small sample and cannot be treated as externally validated "
    "clinical performance."
))
add_heading(doc, "E. Interpretability", level=2)
add_figure(doc, ASSETS / "sample_gradcam_overlay.png",
           "FIGURE 6. Grad-CAM example illustrating the image region associated with a prediction.", 6.2)
add_para(doc, (
    "Grad-CAM provides a class-conditioned heatmap for clinician review. It is not lesion segmentation, "
    "and a highlighted region does not prove causation or clinical correctness. The exported overlay should "
    "always remain linked to source asset identity and the selected DR class."
))

add_heading(doc, "VI. DISCUSSION", level=1)
add_para(doc, (
    "The project demonstrates a practical separation of AI evidence and application behavior. The notebook "
    "supports reproducible experimentation and provides model artifacts. The FastAPI application does not "
    "silently substitute demo predictions in live routes: unavailable weights or providers produce explicit "
    "errors. This distinction is essential for academic and operational integrity."
))
add_para(doc, (
    "Compared with using separate models, a shared EfficientNet-B4 representation reduces development "
    "and inference duplication. However, ODIR macro-F1 remains substantially lower than APTOS kappa and "
    "REFUGE2 binary performance. Masked loss and class weights address imbalance, but they do not remove "
    "limitations in annotation quality or dataset mismatch."
))
add_heading(doc, "A. Security Findings", level=2)
add_para(doc, (
    "The strongest security mechanisms are session and tenant enforcement, role boundaries, upload integrity "
    "checks, patient ownership, fail-closed provider configuration, and bounded agent execution. Remaining "
    "work includes distributed rate limiting, live SMS and provider testing, PostgreSQL operational testing, "
    "release signing, Android device acceptance, and a full clinical access-control matrix."
))
add_heading(doc, "B. Limitations", level=2)
add_bullets(doc, [
    "The experiment uses one random seed and no independent external validation cohort.",
    "APTOS exact duplicates are screened by hash, but the report does not claim full source-duplicate removal.",
    "ODIR eye-level labels require verification against a patient-level leakage and annotation policy.",
    "REFUGE2 test performance is from a small partition and is not a clinical AUC estimate.",
    "Grad-CAM does not establish lesion localization or clinical correctness.",
    "Live provider, SMS, PostgreSQL, deployment, accessibility, and target-device behavior remain only partially verified.",
])
add_heading(doc, "C. Future Work", level=2)
add_para(doc, (
    "Future work should use multi-seed cross-validation, external testing, clinical annotation review, "
    "probability calibration, threshold selection by cost and disease risk, drift monitoring, and formal "
    "security penetration testing. The web and mobile workflows should be tested end to end with live "
    "approved model weights and clinician-reviewed priority rules."
))

add_heading(doc, "VII. CONCLUSION", level=1)
add_para(doc, (
    "This project delivers an integrated OcuAgent prototype for retinal decision support and secure clinical "
    "software operation. The training notebook provides verified multi-task model evidence: APTOS QWK 0.9181, "
    "APTOS accuracy 0.8606, ODIR macro-F1 0.5222, and REFUGE2 AUC/F1 1.0000. The implementation adds "
    "staff and patient authentication, tenant and role authorization, upload integrity, CSRF protection, "
    "bounded agent actions, report snapshots, and honest failure handling."
))
add_para(doc, (
    "The project is suitable as a semester research and implementation submission because it contains "
    "training, model evaluation, explainability, application integration, security, and testing evidence "
    "within a single system. It must not be presented as clinically accepted or production-ready: clinical "
    "review, external validation, live service testing, and deployment acceptance remain required."
))

add_heading(doc, "CONFLICT OF INTEREST", level=1)
add_para(doc, "The author declares no conflict of interest.")

add_heading(doc, "ACKNOWLEDGMENT", level=1)
add_para(doc, (
    "Public datasets APTOS 2019, ODIR-5K, and REFUGE2 are acknowledged as research resources."
))

add_heading(doc, "REFERENCES", level=1)
refs = [
    "[1] Kaggle, \"APTOS 2019 Blindness Detection,\" Kaggle Competition.",
    "[2] ODIR-5K, \"Ocular Disease Intelligent Recognition dataset.\"",
    "[3] REFUGE2, \"Retinal Fundus Glaucoma Challenge dataset.\"",
    "[4] M. Tan and Q. V. Le, \"EfficientNet: Rethinking Model Scaling for Convolutional Neural Networks,\" in Proc. ICML, 2019.",
    "[5] R. R. Selvaraju et al., \"Grad-CAM: Visual Explanations from Deep Networks via Gradient-based Localization,\" in Proc. ICCV, 2017.",
    "[6] OWASP Foundation, \"OWASP Top 10 Web Application Security Risks,\" 2021.",
]
for ref in refs:
    p = add_para(doc, ref)
    p.paragraph_format.left_indent = Inches(0.15)
    p.paragraph_format.first_line_indent = Inches(-0.15)

doc.core_properties.title = "OcuAgent Semester Project Report"
doc.core_properties.subject = "Secure Agentic AI and Multi-Task Retinal Disease Analysis"
doc.core_properties.author = "Azan Ali"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
doc.save(DOCX_PATH)
print(DOCX_PATH)

# A concise PDF companion for direct review.
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, Image as RLImage,
)

PDF_PATH = OUTPUT_DIR / "OcuAgent_Semester_Project_Report.pdf"
pdf = SimpleDocTemplate(
    str(PDF_PATH),
    pagesize=A4,
    leftMargin=18 * mm,
    rightMargin=18 * mm,
    topMargin=16 * mm,
    bottomMargin=16 * mm,
)
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="ReportTitle", parent=styles["Title"], fontName="Helvetica-Bold",
                         fontSize=20, leading=24, alignment=TA_CENTER, textColor=colors.HexColor("#0069A0")))
styles.add(ParagraphStyle(name="ReportAuthor", parent=styles["Normal"], fontName="Helvetica-Bold",
                         fontSize=10, leading=12, alignment=TA_CENTER))
styles.add(ParagraphStyle(name="ReportBody", parent=styles["Normal"], fontName="Times-Roman",
                         fontSize=9.5, leading=13))
styles.add(ParagraphStyle(name="ReportH1", parent=styles["Heading1"], fontName="Helvetica-Bold",
                         fontSize=13, leading=16, textColor=colors.HexColor("#0069A0")))
styles.add(ParagraphStyle(name="ReportCaption", parent=styles["Normal"], fontName="Helvetica-Oblique",
                         fontSize=8, leading=10, alignment=TA_CENTER))

story = []
story.append(Spacer(1, 22 * mm))
story.append(Paragraph("OcuAgent: Secure Agentic AI and Multi-Task Retinal Disease Analysis for Clinical Web and Mobile Workflows", styles["ReportTitle"]))
story.append(Spacer(1, 5 * mm))
story.append(Paragraph("AZAN ALI 231201", styles["ReportAuthor"]))
story.append(Paragraph("Department of Artificial Intelligence, Faculty of Engineering, Air University, Islamabad, Pakistan", styles["ReportAuthor"]))
story.append(Spacer(1, 8 * mm))
story.append(Paragraph("ABSTRACT", styles["ReportH1"]))
story.append(Paragraph(
    "The author developed the complete OcuAgent system for this semester project, a secure clinical decision-support system combining multi-task retinal "
    "analysis, a bounded agentic workflow, authenticated web and Android clients, and clinician-controlled reporting. "
    "An EfficientNet-B4 backbone supports five-grade diabetic retinopathy, eight-label ODIR disease identification, "
    "and glaucoma detection. Held-out test results were 0.9181 quadratic weighted kappa and 0.8606 accuracy for APTOS, "
    "0.5222 macro-F1 and 0.8347 macro-AUC for ODIR, and 1.0000 AUC/F1 for the REFUGE2 glaucoma partition. The system "
    "implements opaque staff sessions, CSRF protection, tenant and role boundaries, patient bearer-token ownership, "
    "upload integrity, structured failures, and clinician review. These results show a complete local prototype; they "
    "do not establish clinical validation or production readiness. This report presents recorded model-training evidence, implemented security controls, and outstanding validation needs.",
    styles["ReportBody"],
))
story.append(Spacer(1, 3 * mm))
story.append(Paragraph("<b>INDEX TERMS</b> Artificial intelligence, clinical decision support, EfficientNet-B4, retinal imaging, diabetic retinopathy, multi-task learning, web security, authentication, authorization.", styles["ReportBody"]))
story.append(PageBreak())

pdf_sections = [
    ("I. INTRODUCTION", [
        "Retinal diseases require timely but clinically reviewed assessment. Manual examination is resource-intensive and may differ among clinicians. OcuAgent supports patient registration, structured intake, retinal image analysis, staff review, and clinician-controlled reporting. It does not replace an ophthalmologist or create an autonomous diagnosis.",
        "The project combines a multi-dataset deep-learning notebook, a FastAPI backend, a React web portal, and a native Android patient application. Its objective is to demonstrate that model training and information-security controls must be evaluated together.",
    ]),
    ("II. BACKGROUND AND RELATED WORK", [
        "Diabetic retinopathy severity is ordinal, so quadratic weighted kappa is used in addition to accuracy. ODIR is a multi-label problem and REFUGE2 is binary. A shared backbone can reduce duplicated computation, but task interference and class imbalance can reduce minority-label performance.",
        "The notebook uses inverse-frequency or positive-class weights and masks unavailable labels. Clinical software also requires password hashing, session revocation, tenant and role checks, CSRF protection, upload integrity, and honest failure handling.",
    ]),
    ("III. PROPOSED SYSTEM MODEL", [
        "A staff workflow creates or selects a patient encounter, records intake, requests an authenticated image upload, validates and stores the asset, runs preprocessing and inference, and produces a clinician-review draft. The React and Android clients consume only authenticated, permitted information.",
    ]),
]

for heading, paragraphs in pdf_sections:
    story.append(Paragraph(heading, styles["ReportH1"]))
    for text in paragraphs:
        story.append(Paragraph(text, styles["ReportBody"]))
        story.append(Spacer(1, 2 * mm))

story.append(Paragraph("Dataset and split summary", styles["Heading2"]))
data = [
    ["Dataset", "Task", "Accepted / partition", "Split"],
    ["APTOS", "5-grade DR", "3534 accepted", "2473 / 530 / 531"],
    ["ODIR-5K", "8 labels", "6392 eye records", "4468 / 964 / 960"],
    ["REFUGE2", "Glaucoma", "400 recognized cases, random split", "280 / 60 / 60"],
]
table = Table(data, repeatRows=1, colWidths=[32 * mm, 30 * mm, 42 * mm, 50 * mm])
table.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#D9EAF7")),
    ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
    ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
    ("FONTSIZE", (0, 0), (-1, -1), 8),
    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
]))
story.append(table)
story.append(Spacer(1, 4 * mm))

story.append(Paragraph("Multi-task model", styles["ReportH1"]))
story.append(Paragraph(
    "OcuAgentMultiTaskNet uses pretrained timm EfficientNet-B4 with task heads for five DR grades, eight ODIR "
    "labels, and glaucoma probability. The shared backbone has 17,573,718 trainable parameters. Masked loss prevents "
    "missing dataset labels from affecting task training. The notebook used seed 42, 15 epochs, effective batch size "
    "32, FP32 inference, gradient accumulation 4, and a Tesla T4 GPU.",
    styles["ReportBody"],
))

story.append(Paragraph("IV. SECURITY AND SOFTWARE MECHANISMS", styles["ReportH1"]))
security_text = [
    "Staff passwords use salted scrypt and constant-time verification. Opaque server-side sessions can be revoked and cookie mutations require HMAC-bound CSRF validation.",
    "Membership and active-tenant checks constrain tenant selection. Administrative roles cannot access clinical record paths. Patient bearer tokens use separate ownership checks.",
    "Uploads are scoped to encounter and eye and checked for age, byte count, SHA-256 checksum, actual format, dimensions, ownership, and eye identity.",
    "The agent has an allowlisted tool set and bounded step budget. It cannot choose arbitrary patient IDs, run SQL or shell commands, browse the internet, or approve reports.",
]
for text in security_text:
    story.append(Paragraph("• " + text, styles["ReportBody"]))

story.append(Spacer(1, 3 * mm))
story.append(Paragraph("V. EXPERIMENTAL RESULTS", styles["ReportH1"]))
for image_name, caption in [
    ("learning_loss.png", "FIGURE 1. Training and validation loss across 15 epochs."),
    ("aptos_metrics.png", "FIGURE 2. APTOS grade-level metrics."),
    ("odir_metrics.png", "FIGURE 3. ODIR per-label metrics."),
    ("refuge_metrics.png", "FIGURE 4. REFUGE2 glaucoma metrics."),
    ("sample_gradcam_overlay.png", "FIGURE 5. Grad-CAM example."),
]:
    image_path = ASSETS / image_name
    if image_path.exists():
        story.append(RLImage(str(image_path), width=170 * mm, height=75 * mm, kind="proportional"))
        story.append(Paragraph(caption, styles["ReportCaption"]))
        story.append(Spacer(1, 3 * mm))

story.append(Paragraph("Primary held-out metrics", styles["Heading2"]))
metrics = [
    ["Dataset / task", "Key result"],
    ["APTOS DR", "QWK 0.9181; accuracy 0.8606; macro-F1 0.7205; macro-AUC 0.9673"],
    ["ODIR-5K", "Macro-F1 0.5222; macro-AUC 0.8347"],
    ["REFUGE2 glaucoma", "AUC 1.0000; F1 1.0000; 60 test cases"],
]
table = Table(metrics, repeatRows=1, colWidths=[45 * mm, 110 * mm])
table.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#D9EAF7")),
    ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
    ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
    ("FONTSIZE", (0, 0), (-1, -1), 8),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
]))
story.append(table)

story.append(Spacer(1, 4 * mm))
story.append(Paragraph("VI. DISCUSSION", styles["ReportH1"]))
story.append(Paragraph(
    "The project demonstrates a practical separation of AI evidence and application behavior. The notebook provides "
    "reproducible artifacts, while the backend returns visible failures instead of fabricated clinical predictions "
    "when weights or providers are unavailable. ODIR macro-F1 remains substantially lower than APTOS kappa and REFUGE2 "
    "binary performance. Remaining work includes multi-seed cross-validation, external testing, clinical annotation "
    "review, calibration, live provider and SMS testing, PostgreSQL operations, Android device acceptance, and security "
    "penetration testing.",
    styles["ReportBody"],
))
story.append(Paragraph("Limitations", styles["Heading2"]))
for item in [
    "Single-seed result and no independent external validation cohort.",
    "ODIR eye-level labels require patient-level leakage verification.",
    "REFUGE2 test performance comes from a small 60-case partition.",
    "Grad-CAM is explainability support, not lesion segmentation.",
    "The model is not clinically validated or production-ready.",
]:
    story.append(Paragraph("• " + item, styles["ReportBody"]))

story.append(Spacer(1, 3 * mm))
story.append(Paragraph("VII. CONCLUSION", styles["ReportH1"]))
story.append(Paragraph(
    "OcuAgent provides an integrated retinal decision-support and secure software prototype. It combines verified "
    "multi-task training evidence with staff and patient authentication, tenant and role authorization, upload integrity, "
    "bounded agent operations, report snapshots, and honest failures. This package is suitable for semester reporting "
    "because it includes training, evaluation, interpretability, application integration, security, and testing evidence.",
    styles["ReportBody"],
))

story.append(Spacer(1, 4 * mm))
story.append(Paragraph("CONFLICT OF INTEREST", styles["ReportH1"]))
story.append(Paragraph("The author declares no conflict of interest.", styles["ReportBody"]))
story.append(Spacer(1, 3 * mm))
story.append(Paragraph("REFERENCES", styles["ReportH1"]))
for ref in refs:
    story.append(Paragraph(ref, styles["ReportBody"]))

pdf.build(story)
print(PDF_PATH)

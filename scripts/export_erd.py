"""Export model metadata, never patient records, to dbdiagram.io DBML."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from sqlalchemy import DateTime, Integer, JSON, String, UniqueConstraint
from app.db.base import Base, GUID
import app.models.entities  # noqa: F401


def quote(value):
    return "'" + str(value).replace("\\", "\\\\").replace("'", "\\'") + "'"


def main():
    notes = {
        "users": "Staff identities for the clinical web portal only. Patients are separate records, not staff users.",
        "memberships": "Staff role belongs to an organization membership: RECEPTION, OPHTHALMOLOGIST, TENANT_ADMIN, PLATFORM_OPERATOR. These are string values, not separate role tables.",
        "credentials": "Implemented password credentials for staff only. This is not a patient password table.",
        "patients": "Patient clinical identity. Patient-facing access belongs to Android; staff can manage these records through authorized web workflows.",
        "patient_challenges": "Current mobile patient OTP implementation. Confirmed activation/password design is not implemented here; no patient web login is implied.",
        "patient_sessions": "Patient access/refresh sessions, separate from staff login_sessions. Tokens do not determine whether sign-in uses a password or OTP.",
        "agent_tasks": "Web clinical workflow only. Mobile Explain My Report does not create agent tasks.",
        "clinical_data": "Measurements and imaging results are currently JSON in payload, not separate normalized result tables.",
        "review_drafts": "Editable clinical draft. Directives are JSON, not a separate CareDirective table.",
        "report_versions": "Frozen approved report snapshot. approved_by is a logical staff identifier without a declared database foreign key.",
        "availability_slots": "appointment_id is a logical reference without a declared FK or unique constraint. Do not infer an enforced one-to-one relationship.",
        "appointments": "resource is a text label, not a doctor FK. encounter_id and clinic_id have no declared FKs.",
        "outbox_events": "aggregate_id is a polymorphic text identifier; no direct AnalysisRun FK is declared.",
        "audit_events": "actor_id and resource_id are logical identifiers; no corresponding FKs are declared.",
    }
    lines = [
        "// OcuAgent - current ORM schema, exported 18 October 2026.",
        "// Paste the whole file into the dbdiagram.io editor (no Markdown fences).",
        "// Only declared FKs are drawn. This is model metadata, not a live-database audit.",
        "// uuid/timestamptz are logical type labels; local SQLite uses adapted storage.",
        "// Python-side defaults are notes, not SQL DEFAULT constraints.",
        "Project OcuAgent_Current_Schema {",
        "  Note: 'Current implementation. Staff web access and patient Android access are separate. Patient activation/password remains pending; current patient auth is OTP.'",
        "}", "",
    ]
    references = []
    tables = list(Base.metadata.sorted_tables)
    column_count = 0
    for table in tables:
        lines.append(f"Table {table.name} {{")
        unique_sets = {tuple(c.name for c in constraint.columns)
                       for constraint in table.constraints if isinstance(constraint, UniqueConstraint)}
        unique_sets |= {tuple(c.name for c in index.columns) for index in table.indexes if index.unique}
        for column in table.columns:
            column_count += 1
            kind = column.type
            if isinstance(kind, GUID):
                datatype = "uuid"
            elif isinstance(kind, DateTime):
                datatype = "timestamptz" if kind.timezone else "timestamp"
            elif isinstance(kind, JSON):
                datatype = "json"
            elif isinstance(kind, Integer):
                datatype = "integer"
            elif isinstance(kind, String):
                datatype = f"varchar({kind.length})" if kind.length else "text"
            else:
                raise ValueError(f"Unmapped type {table.name}.{column.name}: {kind}")
            attrs = ["pk"] if column.primary_key else []
            attrs.append("null" if column.nullable else "not null")
            unique = column.primary_key or (column.name,) in unique_sets
            if unique and not column.primary_key:
                attrs.append("unique")
            details = []
            if (column.name.endswith("_id") or column.name == "approved_by") and not column.foreign_keys and not column.primary_key:
                details.append("Logical identifier; no declared foreign key")
            if column.default:
                if column.default.is_scalar:
                    details.append("Python-side default: " + str(column.default.arg))
                elif column.default.is_callable:
                    details.append("Python-side generated default")
            if details:
                attrs.append("note: " + quote("; ".join(details)))
            lines.append(f"  {column.name} {datatype} [" + ", ".join(attrs) + "]")
            for fk in column.foreign_keys:
                target = f"{fk.column.table.name}.{fk.column.name}"
                source = f"{table.name}.{column.name}"
                relation = f"{target} - {source}" if unique else f"{source} > {target}"
                options = f" [delete: {fk.ondelete.lower()}]" if fk.ondelete else ""
                references.append("Ref: " + relation + options)
        indexes = []
        for columns in sorted(unique_sets):
            if len(columns) > 1:
                indexes.append("    (" + ", ".join(columns) + ") [unique]")
        for index in sorted(table.indexes, key=lambda i: i.name or ""):
            if not index.unique:
                columns = [c.name for c in index.columns]
                expression = columns[0] if len(columns) == 1 else "(" + ", ".join(columns) + ")"
                indexes.append("    " + expression)
        if indexes:
            lines.extend(["  indexes {", *indexes, "  }"])
        if table.name in notes:
            lines.append("  Note: " + quote(notes[table.name]))
        lines.extend(["}", ""])
    lines.extend(references)
    lines.append("")
    output = ROOT / "docs" / "diagrams" / "ocuagent_erd.dbml"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text("\n".join(lines), encoding="utf-8")
    print(f"Exported {len(tables)} tables, {column_count} columns, {len(references)} foreign keys to {output}")


if __name__ == "__main__":
    main()

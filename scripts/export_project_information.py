"""Export the single current Markdown source to Word. Requires python-docx."""

import re
from pathlib import Path

from docx import Document
from docx.shared import Pt


def clean(value):
    value = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1 (\2)", value)
    return value.replace("**", "").replace("`", "")


def main():
    root = Path(__file__).resolve().parents[1]
    source = root / "docs" / "SRS_SDS_PROJECT_INFORMATION.md"
    document = Document()
    document.styles["Normal"].font.name = "Calibri"
    document.styles["Normal"].font.size = Pt(11)
    table = None
    for line in source.read_text(encoding="utf-8").splitlines():
        if line.startswith("|"):
            cells = [clean(part.strip()) for part in line.strip("|").split("|")]
            if all(re.fullmatch(r"[-: ]+", cell) for cell in cells):
                continue
            if table is None:
                table = document.add_table(rows=0, cols=len(cells))
                table.style = "Table Grid"
            row = table.add_row()
            for cell, value in zip(row.cells, cells):
                cell.text = value
            continue
        table = None
        if line.startswith("#"):
            level = len(line) - len(line.lstrip("#"))
            document.add_heading(clean(line[level:].strip()), level=min(level, 3))
        elif line.startswith("- "):
            document.add_paragraph(clean(line[2:]), style="List Bullet")
        elif re.match(r"^\d+\. ", line):
            document.add_paragraph(
                clean(re.sub(r"^\d+\. ", "", line)), style="List Number"
            )
        elif line.strip():
            document.add_paragraph(clean(line))
    output = source.with_suffix(".docx")
    document.save(output)
    print(output)


if __name__ == "__main__":
    main()

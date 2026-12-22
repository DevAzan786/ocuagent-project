import uuid
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class ReportSection(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    id: str = Field(min_length=1, max_length=40, pattern=r"^[a-z_]+$")
    title: str = Field(min_length=1, max_length=100)
    text: str = Field(min_length=1, max_length=2000)


class LocalReport(BaseModel):
    model_config = ConfigDict(extra="forbid")
    reference: str = Field(min_length=1, max_length=80)
    sections: list[ReportSection] = Field(min_length=1, max_length=8)

    @model_validator(mode="after")
    def unique_sections(self):
        if len({s.id for s in self.sections}) != len(self.sections):
            raise ValueError("Report section identifiers must be unique")
        return self


class PreviousQuestion(BaseModel):
    question: str = Field(min_length=1, max_length=800)


class ReportQuestion(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    question: str = Field(min_length=1, max_length=800)
    language: Literal["en", "ur"] = "en"
    report_id: uuid.UUID | None = None
    local_report: LocalReport | None = None
    previous_questions: list[PreviousQuestion] = Field(default_factory=list, max_length=4)

    @model_validator(mode="after")
    def one_report_source(self):
        if (self.report_id is None) == (self.local_report is None):
            raise ValueError("Supply exactly one report source")
        return self


class ModelCitation(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    section_id: str = Field(min_length=1, max_length=40)
    quote: str = Field(min_length=1, max_length=600)


class ModelAnswer(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    status: Literal["answered", "not_in_report", "clinician_required"]
    answer: str = Field(min_length=1, max_length=2400)
    citations: list[ModelCitation] = Field(max_length=4)


class AnswerCitation(ModelCitation):
    title: str


class ReportAnswer(BaseModel):
    status: Literal["answered", "not_in_report", "clinician_required"]
    answer: str
    citations: list[AnswerCitation]
    report_reference: str
    language: Literal["en", "ur"]

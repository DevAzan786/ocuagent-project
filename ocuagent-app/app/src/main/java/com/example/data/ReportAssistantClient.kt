package com.example.data

import com.example.BuildConfig
import com.example.model.AppLanguage
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException

data class ReportSource(val id: String, val title: String, val text: String)
data class ReportEvidence(val sectionId: String, val title: String, val quote: String)
data class ReportReply(
    val answer: String,
    val evidence: List<ReportEvidence>,
    val language: AppLanguage,
    val status: String
)
class AssistantFailure(val code: String) : IOException(code)

/** Approved report source text shown in the app; never use sample or locally composed clinical data. */
object CurrentReportContext {
    val reference: String
        get() = PatientPortalState.currentReport?.let { "Approved report v${it.version}" } ?: "No approved report"

    val sources: List<ReportSource>
        get() = listOf(
            PatientPortalState.currentReport?.snapshot?.optString("notes")?.trim()
                ?.takeIf(String::isNotBlank)?.let { ReportSource("review_notes", "Clinician review", it) },
            PatientPortalState.currentReport?.snapshot?.optJSONArray("directives")?.let { directives ->
                val labels = (0 until directives.length()).mapNotNull { index ->
                    directives.optJSONObject(index)?.takeIf { it.optBoolean("checked") }
                        ?.optString("label")?.takeIf(String::isNotBlank)
                }
                labels.takeIf { it.isNotEmpty() }?.joinToString("\n")
                    ?.let { ReportSource("care_plan", "Approved care plan", it) }
            },
            PatientPortalState.currentReport?.retinalPredictionSource,
        ).filterNotNull()
}

class ReportAssistantClient {
    suspend fun ask(question: String, language: AppLanguage, previousQuestions: List<String>): ReportReply {
        val base = BuildConfig.REPORT_ASSISTANT_BASE_URL.trimEnd('/')
        if (base.isBlank()) throw AssistantFailure("ASSISTANT_NOT_CONFIGURED")
        val report = PatientPortalState.currentReport ?: throw AssistantFailure("ASSISTANT_REPORT_UNAVAILABLE")
        val token = PatientPortalState.accessToken?.takeIf(String::isNotBlank)
            ?: throw AssistantFailure("PATIENT_SESSION_EXPIRED")
        val sources = CurrentReportContext.sources
        if (sources.isEmpty()) throw AssistantFailure("ASSISTANT_REPORT_EMPTY")
        val expectedReference = "Report ${report.id} / version ${report.version}"
        val payload = JSONObject()
            .put("question", question)
            .put("language", if (language == AppLanguage.URDU) "ur" else "en")
            .put("report_id", report.id)
            .put("previous_questions", JSONArray().apply {
                previousQuestions.takeLast(4).forEach { put(JSONObject().put("question", it)) }
            })
        val body = try {
            PatientPortalClient(base).postReportAssistant(token, payload)
        } catch (failure: PatientPortalFailure) {
            if (failure.status == 401) throw AssistantFailure("PATIENT_SESSION_EXPIRED")
            throw AssistantFailure(failure.code)
        } catch (_: Exception) {
            throw AssistantFailure("CONNECTION_FAILED")
        }
        if (body.optString("report_reference") != expectedReference) throw AssistantFailure("ASSISTANT_INVALID_ANSWER")
        val answer = body.optString("answer").trim()
        val expectedLanguage = if (language == AppLanguage.URDU) "ur" else "en"
        if (answer.isBlank() || body.optString("language") != expectedLanguage) throw AssistantFailure("ASSISTANT_INVALID_ANSWER")
        val refs = body.optJSONArray("citations") ?: JSONArray()
        val evidence = (0 until refs.length()).map { index ->
            val ref = refs.getJSONObject(index)
            val source = sources.find { it.id == ref.optString("section_id") }
                ?: throw AssistantFailure("ASSISTANT_INVALID_ANSWER")
            val quote = ref.optString("quote")
            if (quote.isBlank() || !source.text.contains(quote) || source.title != ref.optString("title"))
                throw AssistantFailure("ASSISTANT_INVALID_ANSWER")
            ReportEvidence(source.id, source.title, quote)
        }
        val status = body.optString("status")
        if (status !in setOf("answered", "not_in_report", "clinician_required")) throw AssistantFailure("ASSISTANT_INVALID_ANSWER")
        if (status == "answered" && evidence.isEmpty()) throw AssistantFailure("ASSISTANT_INVALID_ANSWER")
        return ReportReply(answer, evidence, language, status)
    }
}

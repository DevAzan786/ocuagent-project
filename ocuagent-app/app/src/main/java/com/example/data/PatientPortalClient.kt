package com.example.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.URLEncoder
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

data class PatientApprovedReport(
    val id: String,
    val version: Int,
    val approvedAt: String,
    val snapshot: JSONObject,
    val retinalPredictionSource: ReportSource? = null,
) {
    val retinalPredictions: List<RetinalPrediction>
        get() {
            val imaging = snapshot.optJSONArray("imaging") ?: return emptyList()
            return (0 until imaging.length()).mapNotNull { index ->
                val finding = imaging.optJSONObject(index) ?: return@mapNotNull null
                val grade = finding.optInt("dr_grade", -1).takeIf { it in 0..4 }
                val drScores = finding.optJSONArray("dr_probabilities")
                val odirScores = finding.optJSONObject("odir_probabilities")
                val conditionScores = odirScores?.keys()?.asSequence()?.sorted()
                    ?.mapNotNull { label -> odirScores.opt(label).probability()?.let { label to it } }
                    ?.toList().orEmpty()
                val glaucomaScore = finding.opt("glaucoma_probability").probability()
                if (grade == null && conditionScores.isEmpty() && glaucomaScore == null) {
                    return@mapNotNull null
                }
                RetinalPrediction(
                    eye = finding.optString("eye"),
                    drGrade = grade,
                    drScore = grade?.let { drScores?.opt(it).probability() },
                    conditionScores = conditionScores,
                    glaucomaScore = glaucomaScore,
                )
            }
        }
}

data class RetinalPrediction(
    val eye: String,
    val drGrade: Int?,
    val drScore: Double?,
    val conditionScores: List<Pair<String, Double>>,
    val glaucomaScore: Double?,
)

private fun Any?.probability(): Double? = (this as? Number)?.toDouble()?.takeIf { it in 0.0..1.0 }

data class PatientAppointment(
    val id: String,
    val resource: String,
    val startTime: String,
    val endTime: String,
    val status: String
)

data class PatientSlot(
    val id: String,
    val resource: String,
    val startTime: String,
    val durationMinutes: Int,
    val visitType: String
) {
    val date: String get() = startTime.substringBefore('T')
}

class PatientPortalFailure(val status: Int, val code: String) : IOException(code)

/** Patient-scoped API operations. Every request uses the short-lived patient bearer token. */
class PatientPortalClient(private val baseUrl: String) {
    private val base = baseUrl.trimEnd('/')
    private val http = OkHttpClient.Builder()
        .connectTimeout(8, TimeUnit.SECONDS)
        .callTimeout(30, TimeUnit.SECONDS)
        .readTimeout(25, TimeUnit.SECONDS)
        .followRedirects(false)
        .followSslRedirects(false)
        .retryOnConnectionFailure(false)
        .build()

    suspend fun loadProfile(accessToken: String, mrn: String): JSONObject = withContext(Dispatchers.IO) {
        getJson("/api/v1/patient/${path(mrn)}/profile", accessToken)
    }

    suspend fun loadLatestReport(accessToken: String, mrn: String): PatientApprovedReport? = withContext(Dispatchers.IO) {
        try {
            parseReport(getJson("/api/v1/patient/${path(mrn)}/latest-report", accessToken))
        } catch (error: PatientPortalFailure) {
            if (error.status == 404) null else throw error
        }
    }

    suspend fun loadReport(accessToken: String, mrn: String, reportId: String): PatientApprovedReport = withContext(Dispatchers.IO) {
        parseReport(getJson("/api/v1/patient/${path(mrn)}/reports/${path(reportId)}", accessToken))
    }

    suspend fun loadHistory(accessToken: String, mrn: String): List<JSONObject> = withContext(Dispatchers.IO) {
        val rows = getArray("/api/v1/patient/${path(mrn)}/history", accessToken)
        (0 until rows.length()).map(rows::getJSONObject)
    }

    suspend fun loadAppointments(accessToken: String, mrn: String): List<PatientAppointment> = withContext(Dispatchers.IO) {
        val rows = getArray("/api/v1/patient/${path(mrn)}/appointments", accessToken)
        (0 until rows.length()).map { index ->
            val item = rows.getJSONObject(index)
            PatientAppointment(
                item.getString("appointment_id"), item.optString("resource", "Clinic"),
                item.getString("start_time"), item.getString("end_time"), item.getString("status")
            )
        }
    }

    suspend fun loadAvailableSlots(accessToken: String): List<PatientSlot> = withContext(Dispatchers.IO) {
        val rows = getArray("/api/v1/appointments/available-slots", accessToken)
        (0 until rows.length()).map { index ->
            val item = rows.getJSONObject(index)
            PatientSlot(
                item.getString("slot_id"), item.optString("doctor_name", "Clinic"),
                item.getString("time"), item.optInt("duration_mins", 0),
                item.optString("visit_type", "Clinic consultation")
            )
        }
    }

    suspend fun bookSlot(accessToken: String, mrn: String, slotId: String): JSONObject = withContext(Dispatchers.IO) {
        postJson("/api/v1/appointments/book", accessToken,
            JSONObject().put("mrn", mrn).put("slot_id", slotId))
    }

    suspend fun postReportAssistant(accessToken: String, payload: JSONObject): JSONObject = withContext(Dispatchers.IO) {
        postJson("/api/v1/report-assistant/answers", accessToken, payload)
    }

    suspend fun downloadReportPdf(accessToken: String, mrn: String, reportId: String): ByteArray = withContext(Dispatchers.IO) {
        requestBytes("/api/v1/patient/${path(mrn)}/reports/${path(reportId)}/pdf", accessToken)
    }

    private fun parseReport(value: JSONObject) = PatientApprovedReport(
        id = value.getString("report_id"),
        version = value.optInt("version", 1),
        approvedAt = value.optString("approved_at", ""),
        snapshot = value.optJSONObject("clinical_snapshot") ?: JSONObject(),
        retinalPredictionSource = value.optJSONObject("retinal_prediction_source")?.let { source ->
            ReportSource(source.getString("id"), source.getString("title"), source.getString("text"))
        },
    )

    private suspend fun getJson(path: String, token: String): JSONObject = JSONObject(
        requestText(path, token, null)
    )

    private suspend fun getArray(path: String, token: String): JSONArray = JSONArray(requestText(path, token, null))

    private suspend fun postJson(path: String, token: String, json: JSONObject): JSONObject = JSONObject(
        requestText(path, token, json.toString())
    )

    private suspend fun requestText(path: String, token: String, body: String?): String {
        var currentToken = token
        repeat(2) { attempt ->
            val response = http.newCall(request(path, currentToken, body)).execute()
            val code = response.code
            val text = response.use { it.body?.string().orEmpty() }
            if (code in 200..299) return text
            if (code == 401 && attempt == 0) {
                currentToken = PatientPortalState.refreshAfterUnauthorized(base, currentToken)
                    ?: throw failure(code, text)
            } else {
                throw failure(code, text)
            }
        }
        throw PatientPortalFailure(401, "PATIENT_SESSION_EXPIRED")
    }

    private suspend fun requestBytes(path: String, token: String): ByteArray {
        var currentToken = token
        repeat(2) { attempt ->
            val response = http.newCall(request(path, currentToken, null)).execute()
            val code = response.code
            val bytes = response.use { it.body?.bytes() ?: ByteArray(0) }
            if (code in 200..299) {
                if (bytes.size < 5 || !bytes.copyOfRange(0, 5).toString(Charsets.US_ASCII).startsWith("%PDF-")) {
                    throw IOException("The report download was not a valid PDF.")
                }
                return bytes
            }
            if (code == 401 && attempt == 0) {
                currentToken = PatientPortalState.refreshAfterUnauthorized(base, currentToken)
                    ?: throw failure(code, bytes.toString(Charsets.UTF_8))
            } else {
                throw failure(code, bytes.toString(Charsets.UTF_8))
            }
        }
        throw PatientPortalFailure(401, "PATIENT_SESSION_EXPIRED")
    }

    private fun request(path: String, token: String, body: String?): Request {
        require(base.startsWith("https://") || base.startsWith("http://10.0.2.2")) {
            "Use HTTPS for patient connections. Cleartext is permitted only for the Android emulator."
        }
        val builder = Request.Builder().url("$base$path").header("Authorization", "Bearer $token")
        if (body != null) builder.post(body.toRequestBody("application/json; charset=utf-8".toMediaType()))
        return builder.build()
    }

    private fun failure(status: Int, body: String): PatientPortalFailure {
        val error = runCatching { JSONObject(body) }.getOrNull()
        return PatientPortalFailure(status, error?.optString("code")?.takeIf(String::isNotBlank)
            ?: error?.optString("detail")?.takeIf(String::isNotBlank)
            ?: "Patient service request failed ($status).")
    }

    private fun path(value: String) = URLEncoder.encode(value, "UTF-8").replace("+", "%20")
}

/** Volatile in-process view of the encrypted, authenticated patient session. */
object PatientPortalState {
    private val refreshMutex = Mutex()
    @Volatile private var persistSession: ((String, String, String) -> Unit)? = null
    @Volatile var accessToken: String? = null
        private set
    @Volatile private var refreshToken: String? = null
    @Volatile var mrn: String = ""
        private set
    @Volatile var latestReport: PatientApprovedReport? = null
        private set
    @Volatile var selectedReport: PatientApprovedReport? = null
        private set
    val currentReport: PatientApprovedReport? get() = selectedReport ?: latestReport
    @Volatile var reportHistory: List<JSONObject> = emptyList()
        private set
    @Volatile var reportLoadError: String? = null
        private set

    fun updateSession(
        token: String,
        patientMrn: String,
        report: PatientApprovedReport?,
        history: List<JSONObject>,
        loadError: String? = null,
        sessionRefreshToken: String? = null
    ) {
        accessToken = token
        refreshToken = sessionRefreshToken
        mrn = patientMrn
        latestReport = report
        selectedReport = null
        reportHistory = history
        reportLoadError = loadError
    }

    fun selectReport(report: PatientApprovedReport) {
        selectedReport = report
    }

    fun selectLatestReport() {
        selectedReport = null
    }

    fun setSessionPersistence(persist: (String, String, String) -> Unit) {
        persistSession = persist
    }

    suspend fun refreshAfterUnauthorized(baseUrl: String, rejectedToken: String): String? = refreshMutex.withLock {
        val current = accessToken
        if (!current.isNullOrBlank() && current != rejectedToken) return@withLock current
        val oldRefresh = refreshToken?.takeIf(String::isNotBlank) ?: return@withLock null
        try {
            val refreshed = PatientAuthClient(baseUrl).refresh(oldRefresh)
            accessToken = refreshed.accessToken
            refreshToken = refreshed.refreshToken
            mrn = refreshed.mrn
            persistSession?.invoke(refreshed.accessToken, refreshed.refreshToken, refreshed.mrn)
            refreshed.accessToken
        } catch (_: Exception) {
            null
        }
    }

    fun clear() {
        accessToken = null
        refreshToken = null
        mrn = ""
        latestReport = null
        selectedReport = null
        reportHistory = emptyList()
        reportLoadError = null
    }
}

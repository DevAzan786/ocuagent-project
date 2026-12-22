package com.example.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.concurrent.TimeUnit
import java.io.IOException

class PatientAuthFailure(val status: Int, val code: String) : IOException(code)

class PatientAuthClient(baseUrl: String) {
    private val base = baseUrl.trimEnd('/')
    private val http = OkHttpClient.Builder().connectTimeout(8, TimeUnit.SECONDS)
        .followRedirects(false)
        .followSslRedirects(false)
        .callTimeout(20, TimeUnit.SECONDS).build()

    suspend fun requestOtp(phone: String) = withContext(Dispatchers.IO) {
        post("/api/v1/auth/patient-otp", JSONObject().put("phone", normalizePhone(phone)))
    }

    suspend fun verifyOtp(phone: String, otp: String): PatientTokens = withContext(Dispatchers.IO) {
        val result = post("/api/v1/auth/verify-otp", JSONObject().put("phone", normalizePhone(phone)).put("otp", otp))
        PatientTokens(result.getString("access_token"), result.getString("refresh_token"), result.getString("mrn"))
    }

    suspend fun loadProfile(accessToken: String, mrn: String): JSONObject = withContext(Dispatchers.IO) {
        val request = Request.Builder().url("$base/api/v1/patient/${java.net.URLEncoder.encode(mrn, "UTF-8")}/profile")
            .header("Authorization", "Bearer $accessToken").get().build()
        http.newCall(request).execute().use { response ->
            val body = response.body?.string().orEmpty()
            if (!response.isSuccessful) throw failure(response.code, body)
            JSONObject(body)
        }
    }

    suspend fun logout(accessToken: String?, refreshToken: String?) = withContext(Dispatchers.IO) {
        require(!accessToken.isNullOrBlank() || !refreshToken.isNullOrBlank()) { "Patient session is unavailable." }
        val payload = JSONObject().apply {
            refreshToken?.takeIf(String::isNotBlank)?.let { put("refresh_token", it) }
        }.toString().toRequestBody("application/json; charset=utf-8".toMediaType())
        val builder = Request.Builder().url("$base/api/v1/auth/patient-logout").post(payload)
        accessToken?.takeIf(String::isNotBlank)?.let { builder.header("Authorization", "Bearer $it") }
        val request = builder.build()
        http.newCall(request).execute().use { if (!it.isSuccessful) error("Sign out failed (${it.code}).") }
    }

    suspend fun refresh(refreshToken: String): PatientTokens = withContext(Dispatchers.IO) {
        val result = post("/api/v1/auth/patient-refresh", JSONObject().put("refresh_token", refreshToken))
        PatientTokens(result.getString("access_token"), result.getString("refresh_token"), result.getString("mrn"))
    }

    private fun post(path: String, payload: JSONObject): JSONObject {
        require(base.startsWith("https://") || base.startsWith("http://10.0.2.2")) {
            "Use HTTPS for patient connections. Cleartext is permitted only for the Android emulator."
        }
        val request = Request.Builder().url("$base$path")
            .post(payload.toString().toRequestBody("application/json".toMediaType())).build()
        return http.newCall(request).execute().use { response ->
            val body = response.body?.string().orEmpty()
            if (!response.isSuccessful) {
                throw failure(response.code, body)
            }
            JSONObject(body)
        }
    }

    private fun normalizePhone(input: String): String {
        val digits = input.filter(Char::isDigit)
        require(digits.length in 9..15) { "Enter a valid registered phone number." }
        return when {
            input.trim().startsWith("+") -> "+$digits"
            digits.startsWith("00") -> "+${digits.drop(2)}"
            digits.startsWith("92") -> "+$digits"
            digits.startsWith("0") -> "+92${digits.drop(1)}"
            else -> "+92$digits"
        }
    }

    private fun failure(status: Int, body: String): PatientAuthFailure {
        val error = runCatching { JSONObject(body) }.getOrNull()
        val code = error?.optString("code")?.takeIf(String::isNotBlank)
            ?: error?.optString("detail")?.takeIf(String::isNotBlank)
            ?: "Patient verification failed ($status)."
        return PatientAuthFailure(status, code)
    }
}

data class PatientTokens(val accessToken: String, val refreshToken: String, val mrn: String)

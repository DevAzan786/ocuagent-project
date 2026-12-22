package com.example.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.clickable
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.PatientPortalState
import com.example.data.PatientPortalClient
import com.example.BuildConfig
import com.example.model.ScreenRoute
import com.example.ui.components.ClinicalScreenHeader
import com.example.ui.components.OcuBottomBar
import com.example.ui.theme.CanvasSlate
import com.example.ui.theme.SurfacePure
import com.example.ui.theme.TextSlate500
import com.example.ui.theme.TextSlate700
import com.example.ui.theme.TextSlate900
import kotlinx.coroutines.launch

@Composable
fun ProgressionTrackerScreen(onNavigate: (ScreenRoute) -> Unit) {
    val history = PatientPortalState.reportHistory
    val scope = rememberCoroutineScope()
    var openingReport by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    val token = PatientPortalState.accessToken
    val mrn = PatientPortalState.mrn
    Scaffold(
        containerColor = CanvasSlate,
        topBar = { ClinicalScreenHeader("Report history", "Approved reports · ${PatientPortalState.mrn}", onBack = { onNavigate(ScreenRoute.HOME) }) },
        bottomBar = { OcuBottomBar(currentRoute = ScreenRoute.TRACKER, onNavigate = onNavigate) }
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 24.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            if (PatientPortalState.reportLoadError != null) {
                HistoryCard {
                    Text("Report history could not be loaded.", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, color = TextSlate900)
                    Text(PatientPortalState.reportLoadError.orEmpty(), style = MaterialTheme.typography.bodySmall, color = TextSlate500)
                }
            } else if (history.isEmpty()) {
                HistoryCard {
                    Text("No approved report history is available.", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, color = TextSlate900)
                    Text("This page shows approved report records only. It does not infer changes between visits.", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                }
            } else {
                errorMessage?.let { HistoryCard { Text(it, color = TextSlate700) } }
                history.forEachIndexed { index, item ->
                    HistoryCard {
                        Text("Approved report ${history.size - index}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = TextSlate900)
                        Text(item.optString("date").substringBefore('T').ifBlank { "Date not recorded" }, style = MaterialTheme.typography.bodySmall, color = TextSlate500)
                        val priority = item.optString("priority").takeIf(String::isNotBlank)
                        if (priority != null) Text("Recorded priority: ${priority.replace('_', ' ')}", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                        val notes = item.optString("notes").trim()
                        if (notes.isNotBlank()) Text(notes, style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                        val measurements = item.optJSONObject("measurements")
                        if (measurements != null && measurements.length() > 0) {
                            val keys = measurements.keys()
                            while (keys.hasNext()) {
                                val key = keys.next()
                                val value = measurements.opt(key)
                                if (value != null && value != org.json.JSONObject.NULL) {
                                    Text("${key.replace('_', ' ')}: $value", style = MaterialTheme.typography.bodySmall, color = TextSlate700)
                                }
                            }
                        }
                        Text(
                            if (openingReport) "Loading report…" else "Open this approved report",
                            modifier = Modifier.fillMaxWidth().clickable(enabled = !openingReport) {
                                val reportId = item.optString("report_id")
                                if (token.isNullOrBlank() || reportId.isBlank()) {
                                    errorMessage = "This report could not be opened. Sign in again and retry."
                                } else {
                                    openingReport = true
                                    errorMessage = null
                                    scope.launch {
                                        try {
                                            val report = PatientPortalClient(BuildConfig.PATIENT_API_BASE_URL).loadReport(token, mrn, reportId)
                                            PatientPortalState.selectReport(report)
                                            onNavigate(ScreenRoute.AI_REPORT)
                                        } catch (failure: Exception) {
                                            errorMessage = failure.message ?: "This report could not be opened."
                                        } finally { openingReport = false }
                                    }
                                }
                            }.padding(vertical = 8.dp),
                            style = MaterialTheme.typography.labelLarge,
                            color = com.example.ui.theme.DeepTeal
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun HistoryCard(content: @Composable ColumnScope.() -> Unit) {
    Surface(color = SurfacePure, shape = MaterialTheme.shapes.large, tonalElevation = 1.dp, modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp), content = content)
    }
}

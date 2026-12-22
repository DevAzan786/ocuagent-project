package com.example.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Description
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import java.text.NumberFormat
import com.example.data.CurrentReportContext
import com.example.data.OcuAgentRepository
import com.example.data.PatientPortalState
import com.example.model.AppLanguage
import com.example.model.ScreenRoute
import com.example.ui.components.ClinicalScreenHeader
import com.example.ui.components.OcuBottomBar
import com.example.ui.components.ReportAssistantEntry
import com.example.ui.components.ReportAssistantSheet
import com.example.ui.screens.ReportAssistantViewModel
import com.example.ui.theme.CanvasSlate
import com.example.ui.theme.DeepTeal
import com.example.ui.theme.SurfaceLow
import com.example.ui.theme.SurfacePure
import com.example.ui.theme.TextSlate500
import com.example.ui.theme.TextSlate700
import com.example.ui.theme.TextSlate900
import androidx.lifecycle.viewmodel.compose.viewModel

@Composable
fun AiReportScreen(onNavigate: (ScreenRoute) -> Unit) {
    val report = PatientPortalState.currentReport
    val patient = OcuAgentRepository.patientProfile
    var assistantOpen by rememberSaveable { mutableStateOf(false) }
    val assistantModel: ReportAssistantViewModel = viewModel()
    if (assistantOpen) ReportAssistantSheet(AppLanguage.ENGLISH, assistantModel) { assistantOpen = false }

    Scaffold(
        containerColor = CanvasSlate,
        topBar = {
            ClinicalScreenHeader(
                "Approved report",
                if (report == null) "${patient.name} · ${patient.mrn}" else "Report version ${report.version}",
                onBack = { onNavigate(ScreenRoute.HOME) }
            )
        },
        bottomBar = { OcuBottomBar(currentRoute = ScreenRoute.AI_REPORT, onNavigate = onNavigate) }
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 24.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            if (report == null) {
                ReportCard {
                    Text(
                        if (PatientPortalState.reportLoadError != null) "Your approved report could not be loaded. Check your connection and try signing in again."
                        else "There is no approved report available for this account yet.",
                        style = MaterialTheme.typography.bodyLarge, color = TextSlate700
                    )
                    PatientPortalState.reportLoadError?.let {
                        Text(it, style = MaterialTheme.typography.bodySmall, color = TextSlate500)
                    }
                }
            } else {
                val snapshot = report.snapshot
                ReportCard {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        androidx.compose.material3.Icon(Icons.Filled.Verified, null, tint = DeepTeal)
                        Text("Clinician approved", color = DeepTeal, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    }
                    Text("Report version ${report.version}", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                    Text("Approved ${report.approvedAt.substringBefore('T').ifBlank { "Date not recorded" }}", style = MaterialTheme.typography.bodySmall, color = TextSlate500)
                    val priority = snapshot.optString("priority").takeIf(String::isNotBlank)
                    if (priority != null) {
                        Text("Recorded priority: ${priority.replace('_', ' ')}", style = MaterialTheme.typography.labelLarge, color = TextSlate900)
                    }
                }

                ReportCard {
                    Text("Clinician review", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = TextSlate900)
                    val notes = snapshot.optString("notes").trim()
                    Text(notes.ifBlank { "No review notes were recorded in this report." }, style = MaterialTheme.typography.bodyLarge, color = TextSlate700)
                }

                ReportCard {
                    Text("Retinal AI predictions", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = TextSlate900)
                    val predictions = report.retinalPredictions
                    if (predictions.isEmpty()) {
                        Text("No retinal AI predictions were recorded in this report.", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                    } else {
                        Text(
                            "These scores describe the model's output. Use the clinician review for your diagnosis and care plan.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = TextSlate700
                        )
                        val percent = NumberFormat.getPercentInstance().apply { maximumFractionDigits = 1 }
                        predictions.forEach { prediction ->
                            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                val eyeLabel = when (prediction.eye) {
                                    "OD" -> "Right eye (OD)"
                                    "OS" -> "Left eye (OS)"
                                    else -> "Eye not recorded"
                                }
                                Text(eyeLabel, style = MaterialTheme.typography.titleSmall, color = TextSlate900)
                                prediction.drGrade?.let { grade ->
                                    val score = prediction.drScore?.let { " · model score ${percent.format(it)}" }.orEmpty()
                                    Text("Diabetic retinopathy grade $grade$score", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                                }
                                prediction.glaucomaScore?.let { score ->
                                    Text("Glaucoma model score ${percent.format(score)}", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                                }
                                if (prediction.conditionScores.isNotEmpty()) {
                                    Text("Additional model scores", style = MaterialTheme.typography.labelLarge, color = TextSlate900)
                                    prediction.conditionScores.forEach { (label, score) ->
                                        Text("$label: ${percent.format(score)}", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                                    }
                                }
                            }
                        }
                    }
                }

                val directives = snapshot.optJSONArray("directives")
                val checkedDirectives = directives?.let { list ->
                    (0 until list.length()).mapNotNull { index ->
                        list.optJSONObject(index)?.takeIf { it.optBoolean("checked") }
                            ?.optString("label")?.takeIf(String::isNotBlank)
                    }
                }.orEmpty()
                ReportCard {
                    Text("Care plan", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = TextSlate900)
                    if (checkedDirectives.isEmpty()) {
                        Text("No care directives were recorded in this report.", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                    } else checkedDirectives.forEach { directive ->
                        Text("• $directive", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                    }
                }

                val measurements = snapshot.optJSONObject("measurements")
                if (measurements != null && measurements.length() > 0) {
                    ReportCard {
                        Text("Recorded measurements", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = TextSlate900)
                        val keys = measurements.keys()
                        while (keys.hasNext()) {
                            val key = keys.next()
                            val value = measurements.opt(key)
                            if (value != null && value != org.json.JSONObject.NULL) {
                                Text("${key.replace('_', ' ')}: $value", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                            }
                        }
                    }
                }

                ReportAssistantEntry(urdu = false, onClick = { assistantOpen = true })
                Button(
                    onClick = { onNavigate(ScreenRoute.PDF_VIEWER) },
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.buttonColors(containerColor = DeepTeal)
                ) {
                    androidx.compose.material3.Icon(Icons.Filled.Description, null)
                    Spacer(Modifier.padding(horizontal = 4.dp))
                    Text("Open official report PDF")
                }
                TextButton(onClick = { onNavigate(ScreenRoute.SCHEDULER) }, modifier = Modifier.fillMaxWidth()) {
                    androidx.compose.material3.Icon(Icons.Filled.CalendarMonth, null)
                    Spacer(Modifier.padding(horizontal = 4.dp))
                    Text("View clinic appointments")
                }
                Text(
                    CurrentReportContext.reference,
                    style = MaterialTheme.typography.labelSmall,
                    color = TextSlate500
                )
            }
        }
    }
}

@Composable
private fun ReportCard(content: @Composable ColumnScope.() -> Unit) {
    Surface(
        shape = MaterialTheme.shapes.large,
        color = SurfacePure,
        tonalElevation = 1.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp), content = content)
    }
}

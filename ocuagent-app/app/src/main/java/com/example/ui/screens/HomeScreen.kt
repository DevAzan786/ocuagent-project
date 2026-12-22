package com.example.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Description
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.OcuAgentRepository
import com.example.data.PatientPortalState
import com.example.model.ScreenRoute
import com.example.ui.components.OcuBottomBar
import com.example.ui.components.OcuTopBar
import com.example.ui.theme.CanvasSlate
import com.example.ui.theme.DeepTeal
import com.example.ui.theme.SurfacePure
import com.example.ui.theme.TextSlate500
import com.example.ui.theme.TextSlate700
import com.example.ui.theme.TextSlate900

@Composable
fun HomeScreen(
    onNavigate: (ScreenRoute) -> Unit,
    onOpenAssistMode: () -> Unit,
    onSignOut: () -> Unit
) {
    val patient = OcuAgentRepository.patientProfile
    val report = PatientPortalState.latestReport
    Scaffold(
        containerColor = CanvasSlate,
        topBar = { OcuTopBar(title = "OcuAgent", statusText = "Patient portal", patientInitials = patient.name.firstOrNull()?.uppercase() ?: "P", onAssistModeClick = onOpenAssistMode) },
        bottomBar = { OcuBottomBar(currentRoute = ScreenRoute.HOME, onNavigate = onNavigate) }
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 24.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("Welcome, ${patient.name}", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold, color = TextSlate900)
                    Text("Patient record: ${patient.mrn}", style = MaterialTheme.typography.bodyMedium, color = TextSlate500)
                }
                TextButton(onClick = onSignOut) { Text("Sign out") }
            }

            Surface(color = SurfacePure, shape = MaterialTheme.shapes.large, tonalElevation = 1.dp, modifier = Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        androidx.compose.material3.Icon(Icons.Filled.Verified, null, tint = DeepTeal)
                        Text("Latest approved report", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = TextSlate900)
                    }
                    when {
                        report != null -> {
                            Text("Version ${report.version} · approved ${report.approvedAt.substringBefore('T').ifBlank { "date not recorded" }}", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                            val priority = report.snapshot.optString("priority").takeIf(String::isNotBlank)
                            if (priority != null) Text("Recorded priority: ${priority.replace('_', ' ')}", style = MaterialTheme.typography.bodySmall, color = TextSlate700)
                            Button(onClick = { PatientPortalState.selectLatestReport(); onNavigate(ScreenRoute.AI_REPORT) }, modifier = Modifier.fillMaxWidth(), colors = ButtonDefaults.buttonColors(containerColor = DeepTeal)) {
                                androidx.compose.material3.Icon(Icons.Filled.Description, null)
                                Spacer(Modifier.height(0.dp))
                                Text("Open report")
                            }
                        }
                        PatientPortalState.reportLoadError != null -> Text("Report service unavailable: ${PatientPortalState.reportLoadError}", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                        else -> Text("No approved report is available for this account yet.", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                    }
                }
            }

            HomeAction("Appointments", "See available clinic times and your requests", Icons.Filled.CalendarMonth) { onNavigate(ScreenRoute.SCHEDULER) }
            HomeAction("Report history", "Review the reports available to your patient account", Icons.Filled.History) { onNavigate(ScreenRoute.TRACKER) }
            Text("This portal displays information recorded in your approved clinic reports. It does not make diagnoses or replace advice from your care team.", style = MaterialTheme.typography.bodySmall, color = TextSlate500)
        }
    }
}

@Composable
private fun HomeAction(title: String, description: String, icon: androidx.compose.ui.graphics.vector.ImageVector, onClick: () -> Unit) {
    Surface(onClick = onClick, color = SurfacePure, shape = MaterialTheme.shapes.large, tonalElevation = 1.dp, modifier = Modifier.fillMaxWidth()) {
        Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            androidx.compose.material3.Icon(icon, null, tint = DeepTeal)
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold, color = TextSlate900)
                Text(description, style = MaterialTheme.typography.bodySmall, color = TextSlate500)
            }
        }
    }
}

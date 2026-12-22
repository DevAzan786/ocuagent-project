package com.example.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.BuildConfig
import com.example.data.PatientAppointment
import com.example.data.PatientPortalClient
import com.example.data.PatientPortalFailure
import com.example.data.PatientPortalState
import com.example.data.PatientSlot
import com.example.model.ScreenRoute
import com.example.ui.components.ClinicalScreenHeader
import com.example.ui.components.OcuBottomBar
import com.example.ui.theme.CanvasSlate
import com.example.ui.theme.DeepTeal
import com.example.ui.theme.SurfaceLow
import com.example.ui.theme.SurfacePure
import com.example.ui.theme.TextSlate500
import com.example.ui.theme.TextSlate700
import com.example.ui.theme.TextSlate900
import kotlinx.coroutines.launch

@Composable
fun SchedulerScreen(onNavigate: (ScreenRoute) -> Unit) {
    val token = PatientPortalState.accessToken
    val mrn = PatientPortalState.mrn
    val client = remember { PatientPortalClient(BuildConfig.PATIENT_API_BASE_URL) }
    val scope = rememberCoroutineScope()
    var slots by remember { mutableStateOf<List<PatientSlot>>(emptyList()) }
    var appointments by remember { mutableStateOf<List<PatientAppointment>>(emptyList()) }
    var selectedSlot by remember { mutableStateOf<String?>(null) }
    var loading by remember { mutableStateOf(false) }
    var booking by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf<String?>(null) }
    var reload by remember { mutableIntStateOf(0) }

    LaunchedEffect(token, reload) {
        if (token.isNullOrBlank()) {
            message = "Your patient session has expired. Sign in again to view appointments."
        } else {
            loading = true
            message = null
            try {
                slots = client.loadAvailableSlots(token)
                appointments = client.loadAppointments(token, mrn)
            } catch (error: Exception) {
                message = error.message ?: "Appointments could not be loaded."
            } finally {
                loading = false
            }
        }
    }

    fun book(slotId: String) {
        if (token.isNullOrBlank() || booking) return
        booking = true
        message = null
        scope.launch {
            try {
                val result = client.bookSlot(token, mrn, slotId)
                message = "Appointment request ${result.optString("status", "submitted")}. The clinic will confirm it."
                selectedSlot = null
                reload++
            } catch (error: Exception) {
                message = when ((error as? PatientPortalFailure)?.status) {
                    409 -> "That time was just taken. The available times have been refreshed."
                    401, 403 -> "Your patient session expired. Sign in again to request an appointment."
                    else -> error.message ?: "The appointment request could not be submitted."
                }
                if ((error as? PatientPortalFailure)?.status == 409) reload++
            } finally {
                booking = false
            }
        }
    }

    Scaffold(
        containerColor = CanvasSlate,
        topBar = { ClinicalScreenHeader("Appointments", "Clinic availability · ${mrn.ifBlank { "Patient account" }}", onBack = { onNavigate(ScreenRoute.HOME) }) },
        bottomBar = { OcuBottomBar(currentRoute = ScreenRoute.SCHEDULER, onNavigate = onNavigate) }
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 24.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            message?.let {
                ScheduleCard {
                    Text(it, style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                    TextButton(onClick = { reload++ }) { Text("Refresh") }
                }
            }

            ScheduleCard {
                Text("Available clinic times", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = TextSlate900)
                Text("Choose a time published by the clinic. Your request is not confirmed until the clinic updates its status.", style = MaterialTheme.typography.bodySmall, color = TextSlate500)
                if (loading) CircularProgressIndicator(color = DeepTeal)
                else if (slots.isEmpty()) Text("No future appointment times are currently available.", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                else slots.forEach { slot ->
                    val isSelected = selectedSlot == slot.id
                    Surface(
                        color = if (isSelected) SurfaceLow else SurfacePure,
                        shape = MaterialTheme.shapes.medium,
                        tonalElevation = if (isSelected) 2.dp else 0.dp,
                        modifier = Modifier.fillMaxWidth().clickable { selectedSlot = slot.id }
                    ) {
                        Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            androidx.compose.material3.Icon(if (isSelected) Icons.Filled.CheckCircle else Icons.Filled.CalendarMonth, null, tint = DeepTeal)
                            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                Text(slot.startTime.replace('T', ' '), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold, color = TextSlate900)
                                Text(slot.resource, style = MaterialTheme.typography.bodySmall, color = TextSlate700)
                                Text("${slot.visitType} · ${slot.durationMinutes} min", style = MaterialTheme.typography.labelSmall, color = TextSlate500)
                            }
                        }
                    }
                }
                if (selectedSlot != null) {
                    Button(onClick = { book(selectedSlot!!) }, enabled = !booking, modifier = Modifier.fillMaxWidth(), colors = ButtonDefaults.buttonColors(containerColor = DeepTeal)) {
                        if (booking) CircularProgressIndicator()
                        else Text("Request selected time")
                    }
                }
            }

            ScheduleCard {
                Text("Your appointment requests", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = TextSlate900)
                if (appointments.isEmpty()) Text("No appointments are recorded for your account.", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                else appointments.forEach { appointment ->
                    Column(Modifier.fillMaxWidth().padding(vertical = 4.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text(appointment.startTime.replace('T', ' '), style = MaterialTheme.typography.titleSmall, color = TextSlate900)
                        Text(appointment.resource, style = MaterialTheme.typography.bodySmall, color = TextSlate700)
                        Text("Status: ${appointment.status.replace('_', ' ')}", style = MaterialTheme.typography.labelMedium, color = TextSlate500)
                    }
                }
            }
        }
    }
}

@Composable
private fun ScheduleCard(content: @Composable ColumnScope.() -> Unit) {
    Surface(color = SurfacePure, shape = MaterialTheme.shapes.large, tonalElevation = 1.dp, modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp), content = content)
    }
}

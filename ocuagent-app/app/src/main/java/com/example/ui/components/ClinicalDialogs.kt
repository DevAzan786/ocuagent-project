package com.example.ui.components

import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.VolumeUp
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.WaterDrop
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.CurrentReportContext
import com.example.ui.theme.DeepTeal
import com.example.ui.theme.SurfaceLow
import com.example.ui.theme.SurfacePure
import com.example.ui.theme.TextSlate500
import com.example.ui.theme.TextSlate700
import com.example.ui.theme.TextSlate900
import java.util.Locale

@Composable
fun AssistModeDialog(isOpen: Boolean, onDismiss: () -> Unit) {
    if (!isOpen) return
    val context = LocalContext.current
    val reportText = remember { CurrentReportContext.sources.joinToString(". ") { "${it.title}. ${it.text}" } }
    var isPlayingAudio by remember { mutableStateOf(false) }
    var ttsReady by remember { mutableStateOf(false) }
    val speechEngine = remember {
        TextToSpeech(context.applicationContext) { status -> ttsReady = status == TextToSpeech.SUCCESS }
    }
    DisposableEffect(speechEngine) {
        speechEngine.language = Locale.getDefault()
        speechEngine.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(utteranceId: String?) = Unit
            override fun onDone(utteranceId: String?) { Handler(Looper.getMainLooper()).post { isPlayingAudio = false } }
            override fun onError(utteranceId: String?) { Handler(Looper.getMainLooper()).post { isPlayingAudio = false } }
        })
        onDispose { speechEngine.stop(); speechEngine.shutdown() }
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(Icons.Filled.Visibility, null, tint = DeepTeal)
                Text("Read report aloud", style = MaterialTheme.typography.titleMedium, color = TextSlate900, fontWeight = FontWeight.Bold)
            }
        },
        text = {
            Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text("Audio uses your device's speech engine to read the approved report text shown in the app.", style = MaterialTheme.typography.bodyMedium, color = TextSlate700)
                Surface(color = SurfaceLow, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth()) {
                    Text(
                        if (reportText.isBlank()) "No approved report text is available to read."
                        else reportText,
                        Modifier.padding(14.dp),
                        style = MaterialTheme.typography.bodyLarge,
                        color = TextSlate900
                    )
                }
                Button(
                    onClick = {
                        if (isPlayingAudio) {
                            speechEngine.stop()
                            isPlayingAudio = false
                        } else if (ttsReady && reportText.isNotBlank()) {
                            isPlayingAudio = speechEngine.speak(reportText, TextToSpeech.QUEUE_FLUSH, null, "approved-report") == TextToSpeech.SUCCESS
                        }
                    },
                    enabled = reportText.isNotBlank() && ttsReady,
                    colors = ButtonDefaults.buttonColors(containerColor = if (isPlayingAudio) TextSlate500 else DeepTeal)
                ) {
                    Icon(if (isPlayingAudio) Icons.Filled.Stop else Icons.AutoMirrored.Filled.VolumeUp, null, modifier = Modifier.size(18.dp))
                    Text(if (isPlayingAudio) "Stop reading" else if (!ttsReady) "Speech output unavailable" else "Play readout", modifier = Modifier.padding(start = 6.dp))
                }
            }
        },
        confirmButton = { Button(onClick = onDismiss, colors = ButtonDefaults.buttonColors(containerColor = DeepTeal)) { Text("Close") } }
    )
}

@Composable
fun EyeDropsDialog(isOpen: Boolean, onDismiss: () -> Unit) {
    if (!isOpen) return
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(Icons.Filled.WaterDrop, null, tint = DeepTeal)
                Text("Medication information", style = MaterialTheme.typography.titleMedium, color = TextSlate900, fontWeight = FontWeight.Bold)
            }
        },
        text = {
            Text(
                "Medication instructions are not available in this patient portal. Follow the prescription provided by your clinician or contact your care team. Do not start, stop, or change medication based on this screen.",
                style = MaterialTheme.typography.bodyMedium,
                color = TextSlate700
            )
        },
        confirmButton = { Button(onClick = onDismiss, colors = ButtonDefaults.buttonColors(containerColor = DeepTeal)) { Text("Close") } }
    )
}

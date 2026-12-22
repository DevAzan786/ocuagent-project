@file:OptIn(androidx.compose.material3.ExperimentalMaterial3Api::class)

package com.example.ui.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.outlined.ChatBubbleOutline
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilledIconButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.data.CurrentReportContext
import com.example.data.ReportEvidence
import com.example.model.AppLanguage
import com.example.ui.screens.ReportAssistantViewModel
import com.example.ui.theme.CanvasSlate
import com.example.ui.theme.DeepTeal
import com.example.ui.theme.SurfaceContainer
import com.example.ui.theme.SurfacePure
import com.example.ui.theme.TextSlate500
import com.example.ui.theme.TextSlate700
import com.example.ui.theme.TextSlate900

@Composable
fun ReportAssistantEntry(urdu: Boolean, onClick: () -> Unit) {
    Surface(onClick = onClick, modifier = Modifier.fillMaxWidth(), color = SurfacePure, shape = MaterialTheme.shapes.large) {
        Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Icon(Icons.Outlined.ChatBubbleOutline, null, tint = DeepTeal)
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(if (urdu) "اپنی رپورٹ کے بارے میں پوچھیں" else "Ask about my report", style = MaterialTheme.typography.titleSmall, color = DeepTeal)
                Text(if (urdu) "منظور شدہ رپورٹ کو آسان الفاظ میں سمجھیں" else "Understand your approved report in simple words", style = MaterialTheme.typography.bodySmall, color = TextSlate500)
            }
        }
    }
}

@Composable
fun ReportAssistantSheet(initialLanguage: AppLanguage, model: ReportAssistantViewModel, onDismiss: () -> Unit) {
    var language by rememberSaveable { mutableStateOf(initialLanguage) }
    var draft by rememberSaveable { mutableStateOf("") }
    var evidence by remember { mutableStateOf<ReportEvidence?>(null) }
    val turns by model.turns.collectAsStateWithLifecycle()
    val busy by model.busy.collectAsStateWithLifecycle()
    val urdu = language == AppLanguage.URDU
    val listState = rememberLazyListState()
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    LaunchedEffect(turns, busy) { if (turns.isNotEmpty()) listState.animateScrollToItem(turns.size) }
    fun close() { model.cancel(); onDismiss() }

    ModalBottomSheet(onDismissRequest = { close() }, sheetState = sheetState, containerColor = CanvasSlate, dragHandle = null) {
        CompositionLocalProvider(LocalLayoutDirection provides if (urdu) LayoutDirection.Rtl else LayoutDirection.Ltr) {
            Column(Modifier.fillMaxWidth().fillMaxHeight(0.94f).imePadding()) {
                Row(Modifier.fillMaxWidth().padding(start = 20.dp, top = 12.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(if (urdu) "رپورٹ کی وضاحت" else "Ask about my report", style = MaterialTheme.typography.titleLarge, color = DeepTeal)
                        Text(CurrentReportContext.reference, style = MaterialTheme.typography.bodySmall, color = TextSlate500)
                    }
                    IconButton(onClick = { close() }) { Icon(Icons.Outlined.Close, if (urdu) "بند کریں" else "Close assistant") }
                }
                Row(Modifier.padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    FilterChip(selected = language == AppLanguage.ENGLISH, onClick = { language = AppLanguage.ENGLISH }, label = { Text("English") })
                    FilterChip(selected = urdu, onClick = { language = AppLanguage.URDU }, label = { Text("اردو") })
                    if (turns.isNotEmpty()) TextButton(onClick = model::clear, enabled = !busy) { Text(if (urdu) "گفتگو صاف کریں" else "Clear chat") }
                }
                LazyColumn(Modifier.weight(1f).fillMaxWidth(), state = listState, contentPadding = androidx.compose.foundation.layout.PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(18.dp)) {
                    item {
                        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Text(
                                if (urdu) "جوابات صرف اس منظور شدہ رپورٹ میں درج معلومات کی وضاحت کرتے ہیں۔ یہ آپ کی طبی ٹیم کے مشورے کا متبادل نہیں ہیں۔"
                                else "Answers explain information in this approved report. They do not replace advice from your care team.",
                                style = MaterialTheme.typography.bodyMedium, color = TextSlate700
                            )
                            if (turns.isEmpty()) {
                                val suggestions = if (urdu) listOf("میری رپورٹ آسان الفاظ میں سمجھائیں", "اس رپورٹ میں کیا درج ہے؟")
                                else listOf("Explain my report simply", "What care instructions are recorded?")
                                suggestions.forEach { question ->
                                    OutlinedButton(onClick = { model.send(question, language) }, enabled = !busy, modifier = Modifier.fillMaxWidth()) { Text(question) }
                                }
                            }
                        }
                    }
                    items(turns, key = { it.id }) { turn ->
                        val turnUrdu = turn.language == AppLanguage.URDU
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Surface(color = SurfaceContainer, shape = MaterialTheme.shapes.medium) {
                                Text(turn.question, Modifier.fillMaxWidth().padding(14.dp), style = MaterialTheme.typography.bodyMedium.copy(textDirection = TextDirection.Content), color = TextSlate900)
                            }
                            if (turn.reply != null) {
                                Column(Modifier.semantics { liveRegion = LiveRegionMode.Polite }, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    val label = when (turn.reply.status) {
                                        "not_in_report" -> if (turnUrdu) "رپورٹ میں درج نہیں" else "Not recorded in this report"
                                        "clinician_required" -> if (turnUrdu) "طبی ٹیم سے رابطہ کریں" else "Care team guidance needed"
                                        else -> if (turnUrdu) "رپورٹ کی وضاحت" else "Report explanation"
                                    }
                                    Text(label, style = MaterialTheme.typography.labelMedium, color = DeepTeal)
                                    SelectionContainer {
                                        Text(turn.reply.answer, style = MaterialTheme.typography.bodyLarge.copy(textDirection = TextDirection.Content), color = TextSlate900)
                                    }
                                    turn.reply.evidence.forEach { source ->
                                        TextButton(onClick = { evidence = source }) {
                                            Text(if (turnUrdu) "رپورٹ کا حوالہ دیکھیں: ${source.title}" else "View source: ${source.title}")
                                        }
                                    }
                                }
                            } else if (turn.error != null) {
                                Text(assistantError(turn.error, turnUrdu), color = TextSlate700, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite })
                                TextButton(onClick = { model.retry(turn.id) }, enabled = !busy) { Text(if (turnUrdu) "دوبارہ کوشش کریں" else "Try again") }
                            } else {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                    CircularProgressIndicator(Modifier.size(20.dp), strokeWidth = 2.dp, color = DeepTeal)
                                    Text(if (turnUrdu) "رپورٹ دیکھی جا رہی ہے…" else "Reading your report…", style = MaterialTheme.typography.bodyMedium)
                                    TextButton(onClick = model::cancel) { Text(if (turnUrdu) "روکیں" else "Stop") }
                                }
                            }
                        }
                    }
                }
                Surface(color = SurfacePure) {
                    Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = draft,
                            onValueChange = { if (it.length <= 800) draft = it },
                            modifier = Modifier.weight(1f), minLines = 1, maxLines = 4,
                            label = { Text(if (urdu) "اپنا سوال لکھیں" else "Your question") },
                            textStyle = MaterialTheme.typography.bodyMedium.copy(textDirection = TextDirection.Content),
                            supportingText = if (draft.length > 650) ({ Text("${draft.length}/800") }) else null
                        )
                        FilledIconButton(enabled = !busy && draft.isNotBlank(), onClick = { model.send(draft, language); draft = "" }, modifier = Modifier.size(48.dp), colors = androidx.compose.material3.IconButtonDefaults.filledIconButtonColors(containerColor = DeepTeal)) {
                            Icon(Icons.AutoMirrored.Filled.Send, if (urdu) "سوال بھیجیں" else "Send question")
                        }
                    }
                }
            }
        }
    }

    evidence?.let { source ->
        val full = CurrentReportContext.sources.find { it.id == source.sectionId }
        AlertDialog(
            onDismissRequest = { evidence = null },
            title = { Text(if (urdu) "رپورٹ کا حوالہ" else source.title) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(CurrentReportContext.reference, style = MaterialTheme.typography.labelMedium)
                    SelectionContainer { Text(full?.text ?: source.quote, style = MaterialTheme.typography.bodyMedium) }
                }
            },
            confirmButton = { TextButton(onClick = { evidence = null }) { Text(if (urdu) "بند کریں" else "Close") } }
        )
    }
}

private fun assistantError(code: String, urdu: Boolean): String = when (code) {
    "CANCELLED" -> if (urdu) "جواب روک دیا گیا۔ آپ دوبارہ کوشش کر سکتے ہیں۔" else "Response stopped. You can try again."
    "CONNECTION_FAILED" -> if (urdu) "معاون سروس سے رابطہ نہیں ہو سکا۔ دوبارہ کوشش کریں۔" else "Could not reach the assistant. Please try again."
    "ASSISTANT_BUSY" -> if (urdu) "معاون سروس مصروف ہے۔ کچھ دیر بعد دوبارہ کوشش کریں۔" else "The assistant is busy. Please try again shortly."
    "PATIENT_SESSION_EXPIRED" -> if (urdu) "آپ کا سیشن ختم ہو گیا ہے۔ دوبارہ سائن اِن کریں۔" else "Your patient session expired. Sign in again."
    "ASSISTANT_REPORT_EMPTY" -> if (urdu) "اس رپورٹ میں وضاحت کے لیے کافی متن درج نہیں ہے۔" else "This report does not contain enough text for an explanation."
    else -> if (urdu) "رپورٹ کا معاون اس وقت دستیاب نہیں۔ آپ کی منظور شدہ رپورٹ محفوظ ہے۔" else "The report assistant is unavailable right now. Your approved report remains available."
}

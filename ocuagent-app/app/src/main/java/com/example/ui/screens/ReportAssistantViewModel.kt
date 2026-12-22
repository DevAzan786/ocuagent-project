package com.example.ui.screens

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.AssistantFailure
import com.example.data.ReportAssistantClient
import com.example.data.ReportReply
import com.example.model.AppLanguage
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class ReportTurn(
    val id: Int, val question: String, val language: AppLanguage,
    val reply: ReportReply? = null, val error: String? = null
)

class ReportAssistantViewModel(
    private val ask: suspend (String, AppLanguage, List<String>) -> ReportReply = ReportAssistantClient()::ask
) : ViewModel() {
    private val _turns = MutableStateFlow<List<ReportTurn>>(emptyList())
    val turns = _turns.asStateFlow()
    private val _busy = MutableStateFlow(false)
    val busy = _busy.asStateFlow()
    private var job: Job? = null
    private var nextId = 0

    fun send(text: String, language: AppLanguage) {
        if (_busy.value || text.trim().isEmpty() || text.trim().length > 800) return
        val turn = ReportTurn(++nextId, text.trim(), language)
        _turns.value = (_turns.value + turn).takeLast(20)
        run(turn)
    }

    fun retry(id: Int) {
        if (_busy.value) return
        _turns.value.find { it.id == id && it.error != null }?.let { run(it.copy(error = null)) }
    }

    private fun run(turn: ReportTurn) {
        _busy.value = true
        update(turn)
        val history = _turns.value.filter { it.id < turn.id && it.reply != null }.takeLast(4).map { it.question }
        job = viewModelScope.launch(start = CoroutineStart.UNDISPATCHED) {
            try {
                update(turn.copy(reply = ask(turn.question, turn.language, history)))
            } catch (e: CancellationException) {
                update(turn.copy(error = "CANCELLED"))
                throw e
            } catch (e: Exception) {
                update(turn.copy(error = (e as? AssistantFailure)?.code ?: "ASSISTANT_UNAVAILABLE"))
            } finally {
                _busy.value = false
            }
        }
    }

    private fun update(turn: ReportTurn) {
        _turns.value = _turns.value.map { if (it.id == turn.id) turn else it }
    }

    fun cancel() { job?.cancel() }
    fun clear() { if (!_busy.value) _turns.value = emptyList() }
}

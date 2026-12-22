package com.example

import com.example.data.AssistantFailure
import com.example.data.ReportReply
import com.example.model.AppLanguage
import com.example.ui.screens.ReportAssistantViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.awaitCancellation
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Assert.*
import org.junit.Before
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class ReportAssistantViewModelTest {
    private val dispatcher = StandardTestDispatcher()
    @Before fun setup() { Dispatchers.setMain(dispatcher) }
    @After fun teardown() { Dispatchers.resetMain() }

    @Test fun `retry preserves question without duplicating a turn`() = runTest(dispatcher) {
        var calls = 0
        val vm = ReportAssistantViewModel { _, language, _ ->
            calls++
            if (calls == 1) throw AssistantFailure("CONNECTION_FAILED")
            ReportReply("The report answer", emptyList(), language, "not_in_report")
        }
        vm.send(" Explain my report ", AppLanguage.ENGLISH)
        advanceUntilIdle()
        assertEquals("Explain my report", vm.turns.value.single().question)
        assertEquals("CONNECTION_FAILED", vm.turns.value.single().error)
        vm.retry(vm.turns.value.single().id)
        advanceUntilIdle()
        assertEquals(1, vm.turns.value.size)
        assertEquals("The report answer", vm.turns.value.single().reply?.answer)
        assertFalse(vm.busy.value)
    }

    @Test fun `only successful earlier questions become context`() = runTest(dispatcher) {
        var history = emptyList<String>()
        val vm = ReportAssistantViewModel { question, language, previous ->
            history = previous
            if (question == "fail") throw AssistantFailure("CONNECTION_FAILED")
            ReportReply("جواب", emptyList(), language, "not_in_report")
        }
        vm.send("first", AppLanguage.URDU); advanceUntilIdle()
        vm.send("fail", AppLanguage.ENGLISH); advanceUntilIdle()
        vm.send("next", AppLanguage.URDU); advanceUntilIdle()
        assertEquals(listOf("first"), history)
        assertEquals(AppLanguage.URDU, vm.turns.value.last().reply?.language)
    }

    @Test fun `cancel keeps retryable question and duplicate send is ignored`() = runTest(dispatcher) {
        val vm = ReportAssistantViewModel { _, _, _ -> awaitCancellation() }
        vm.send("first", AppLanguage.ENGLISH)
        vm.send("second", AppLanguage.ENGLISH)
        advanceUntilIdle()
        assertEquals(1, vm.turns.value.size)
        vm.cancel(); advanceUntilIdle()
        assertEquals("CANCELLED", vm.turns.value.single().error)
        assertFalse(vm.busy.value)
        vm.clear()
        assertTrue(vm.turns.value.isEmpty())
    }

    @Test fun `empty and oversized questions never start a request`() = runTest(dispatcher) {
        val vm = ReportAssistantViewModel { _, _, _ -> error("must not call provider") }
        vm.send("  ", AppLanguage.ENGLISH)
        vm.send("a".repeat(801), AppLanguage.ENGLISH)
        assertTrue(vm.turns.value.isEmpty())
    }

    @Test fun `immediate dismissal cannot leave a request stuck as busy`() = runTest(dispatcher) {
        val vm = ReportAssistantViewModel { _, _, _ -> awaitCancellation() }
        vm.send("first", AppLanguage.ENGLISH)
        vm.cancel()
        advanceUntilIdle()
        assertFalse(vm.busy.value)
        assertEquals("CANCELLED", vm.turns.value.single().error)
    }
}

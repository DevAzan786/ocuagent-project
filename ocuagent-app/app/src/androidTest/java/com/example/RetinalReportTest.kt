package com.example

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasScrollAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performScrollToNode
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.example.data.CurrentReportContext
import com.example.data.PatientApprovedReport
import com.example.data.PatientPortalState
import com.example.data.ReportSource
import com.example.ui.screens.AiReportScreen
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class RetinalReportTest {
    @get:Rule val compose = createComposeRule()

    @After
    fun clearSession() = PatientPortalState.clear()

    @Test
    fun showsPredictionsFromTheSelectedApprovedReport() {
        val source = ReportSource("retinal_predictions", "Retinal AI predictions", "Left eye model grade 2.")
        val latest = PatientApprovedReport("latest", 2, "2026-12-06", JSONObject())
        val previous = PatientApprovedReport("previous", 1, "2026-12-05", JSONObject("""
            {"imaging":[{"eye":"OS","dr_grade":2,
              "dr_probabilities":[0.1,0.1,0.7,0.05,0.05],
              "glaucoma_probability":0.25,"odir_probabilities":{"AMD":0.05}}]}
        """.trimIndent()), source)
        PatientPortalState.updateSession("test-session", "SYNTHETIC", latest, emptyList())
        PatientPortalState.selectReport(previous)
        assertEquals(listOf(source), CurrentReportContext.sources)
        compose.setContent { AiReportScreen {} }
        for (text in listOf("Left eye (OS)", "Diabetic retinopathy grade 2", "Glaucoma model score", "AMD:")) {
            compose.onNode(hasScrollAction()).performScrollToNode(hasText(text, substring = true))
            compose.onNodeWithText(text, substring = true).assertIsDisplayed()
        }
    }

    @Test
    fun olderReportsWithoutPredictionsShowAnEmptyState() {
        val report = PatientApprovedReport("latest", 1, "2026-12-06", JSONObject())
        PatientPortalState.updateSession("test-session", "SYNTHETIC", report, emptyList())
        compose.setContent { AiReportScreen {} }
        val emptyMessage = "No retinal AI predictions were recorded in this report."
        compose.onNode(hasScrollAction()).performScrollToNode(hasText(emptyMessage))
        compose.onNodeWithText(emptyMessage).assertIsDisplayed()
    }
}

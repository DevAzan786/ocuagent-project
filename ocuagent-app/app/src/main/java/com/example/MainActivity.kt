package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.Crossfade
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.*
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.Modifier
import com.example.model.ScreenRoute
import com.example.ui.components.AssistModeDialog
import com.example.ui.screens.*
import com.example.ui.theme.CanvasSlate
import com.example.ui.theme.OcuAgentTheme
import com.example.data.PatientAuthClient
import com.example.data.PatientAuthFailure
import com.example.data.PatientPortalClient
import com.example.data.PatientPortalFailure
import com.example.data.PatientPortalState
import com.example.data.PatientSessionStore
import com.example.data.OcuAgentRepository
import com.example.BuildConfig
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (!BuildConfig.DEBUG) {
            window.addFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE)
        }
        enableEdgeToEdge()
        setContent {
            OcuAgentTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = CanvasSlate
                ) {
                    OcuAgentApp()
                }
            }
        }
    }
}

@Composable
fun OcuAgentApp() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var currentRoute by remember { mutableStateOf(ScreenRoute.SPLASH) }
    var sessionCheckComplete by remember { mutableStateOf(false) }
    var isAssistDialogOpen by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        PatientPortalState.setSessionPersistence { active, refresh, patientMrn ->
            PatientSessionStore.save(context.applicationContext, active, refresh, patientMrn)
        }
        val access = PatientSessionStore.accessToken(context)
        val refresh = PatientSessionStore.refreshToken(context)
        val savedMrn = PatientSessionStore.mrn(context)
        if (!access.isNullOrBlank() && !refresh.isNullOrBlank() && !savedMrn.isNullOrBlank()) {
            runCatching {
                val auth = PatientAuthClient(BuildConfig.PATIENT_API_BASE_URL)
                var activeAccess = access
                var activeRefresh = refresh
                val profile = try {
                    PatientPortalClient(BuildConfig.PATIENT_API_BASE_URL).loadProfile(activeAccess, savedMrn)
                } catch (failure: PatientPortalFailure) {
                    if (failure.status != 401) throw failure
                    val refreshed = auth.refresh(activeRefresh)
                    activeAccess = refreshed.accessToken
                    activeRefresh = refreshed.refreshToken
                    PatientSessionStore.save(context, activeAccess, activeRefresh, refreshed.mrn)
                    PatientPortalClient(BuildConfig.PATIENT_API_BASE_URL).loadProfile(activeAccess, refreshed.mrn)
                }
                val patientMrn = profile.optString("mrn", savedMrn)
                val portal = PatientPortalClient(BuildConfig.PATIENT_API_BASE_URL)
                var reportError: String? = null
                val report = try { portal.loadLatestReport(activeAccess, patientMrn) }
                catch (error: Exception) { reportError = error.message; null }
                val history = try { portal.loadHistory(activeAccess, patientMrn) }
                catch (error: Exception) { reportError = reportError ?: error.message; emptyList() }
                PatientPortalState.updateSession(activeAccess, patientMrn, report, history, reportError, activeRefresh)
                OcuAgentRepository.updatePatientProfile(
                    profile.optString("name", "Patient"), patientMrn,
                    profile.optInt("age", 0), profile.optString("gender", "Not recorded")
                )
                PatientSessionStore.save(context, activeAccess, activeRefresh, patientMrn)
                currentRoute = ScreenRoute.HOME
            }.onFailure {
                if ((it as? PatientAuthFailure)?.status == 401 || (it as? PatientPortalFailure)?.status == 401) {
                    PatientPortalState.clear()
                    PatientSessionStore.clear(context)
                }
                currentRoute = ScreenRoute.AUTH
            }
        }
        sessionCheckComplete = true
        if (currentRoute == ScreenRoute.SPLASH) currentRoute = ScreenRoute.ONBOARDING
    }

    // Systematic BackHandler routing
    if (currentRoute != ScreenRoute.HOME && currentRoute != ScreenRoute.SPLASH) {
        BackHandler {
            when (currentRoute) {
                ScreenRoute.PDF_VIEWER -> currentRoute = ScreenRoute.AI_REPORT
                ScreenRoute.SCHEDULER, ScreenRoute.TRACKER, ScreenRoute.AI_REPORT -> currentRoute = ScreenRoute.HOME
                ScreenRoute.AUTH -> currentRoute = ScreenRoute.ONBOARDING
                ScreenRoute.ONBOARDING -> currentRoute = ScreenRoute.HOME
                else -> currentRoute = ScreenRoute.HOME
            }
        }
    }

    Crossfade(targetState = currentRoute, label = "screenTransition") { route ->
        when (route) {
            ScreenRoute.SPLASH -> {
                SplashScreen(
                    onSplashFinished = {
                        if (sessionCheckComplete && currentRoute == ScreenRoute.SPLASH) currentRoute = ScreenRoute.ONBOARDING
                    }
                )
            }
            ScreenRoute.ONBOARDING -> {
                OnboardingScreen(
                    onComplete = { currentRoute = ScreenRoute.AUTH }
                )
            }
            ScreenRoute.AUTH -> {
                AuthScreen(
                    onAuthSuccess = { currentRoute = ScreenRoute.HOME },
                    onOpenAssistMode = { isAssistDialogOpen = true }
                )
            }
            ScreenRoute.HOME -> {
                HomeScreen(
                    onNavigate = { newRoute -> currentRoute = newRoute },
                    onOpenAssistMode = { isAssistDialogOpen = true },
                    onSignOut = {
                        val token = PatientSessionStore.accessToken(context)
                        val refresh = PatientSessionStore.refreshToken(context)
                        scope.launch {
                            try {
                                if (token != null || refresh != null) {
                                    PatientAuthClient(BuildConfig.PATIENT_API_BASE_URL).logout(token, refresh)
                                }
                            } catch (_: Exception) {
                                // Local credentials are still cleared; the server token expires if offline.
                            }
                            finally {
                                PatientPortalState.clear()
                                PatientSessionStore.clear(context)
                                currentRoute = ScreenRoute.AUTH
                            }
                        }
                    }
                )
            }
            ScreenRoute.AI_REPORT -> {
                AiReportScreen(
                    onNavigate = { newRoute -> currentRoute = newRoute }
                )
            }
            ScreenRoute.TRACKER -> {
                ProgressionTrackerScreen(
                    onNavigate = { newRoute -> currentRoute = newRoute }
                )
            }
            ScreenRoute.SCHEDULER -> {
                SchedulerScreen(
                    onNavigate = { newRoute -> currentRoute = newRoute }
                )
            }
            ScreenRoute.PDF_VIEWER -> {
                PdfReportViewerScreen(
                    onNavigate = { newRoute -> currentRoute = newRoute }
                )
            }
        }
    }

    // Accessible Dialogs
    AssistModeDialog(
        isOpen = isAssistDialogOpen,
        onDismiss = { isAssistDialogOpen = false }
    )

}

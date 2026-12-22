@file:OptIn(androidx.compose.foundation.layout.ExperimentalLayoutApi::class)

package com.example.ui.screens

import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.automirrored.filled.VolumeUp
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.*
import com.example.ui.components.ClinicalDisclosure
import com.example.ui.components.ClinicalScreenHeader
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import com.example.BuildConfig
import com.example.data.PatientAuthClient
import com.example.data.PatientSessionStore
import com.example.data.OcuAgentRepository
import com.example.data.PatientPortalClient
import com.example.data.PatientPortalState

@Composable
fun AuthScreen(
    onAuthSuccess: () -> Unit,
    onOpenAssistMode: () -> Unit
) {
    var selectedTab by remember { mutableIntStateOf(0) } // 0: Mobile Number, 1: Hospital MRN
    var phoneNumber by remember { mutableStateOf("") }
    var otpDigits by remember { mutableStateOf(List(6) { "" }) }
    var countdownSeconds by remember { mutableIntStateOf(45) }

    val focusManager = LocalFocusManager.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var otpRequested by remember { mutableStateOf(false) }
    var submitting by remember { mutableStateOf(false) }
    var authError by remember { mutableStateOf("") }

    // Pulsing micro-dot animation for Encrypted Clinical Portal
    val pulseTransition = rememberInfiniteTransition(label = "pulseTransition")
    val pulseAlpha by pulseTransition.animateFloat(
        initialValue = 0.35f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(1100, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "pulseAlpha"
    )

    LaunchedEffect(countdownSeconds) {
        if (countdownSeconds > 0) {
            delay(1000)
            countdownSeconds--
        }
    }

    Scaffold(
        containerColor = CanvasSlate,
        bottomBar = {
            // High-Priority Pinned Emergency Banner (Stitch Screen 01 Footer)
            Surface(
                color = Color(0xFFFFDAD6).copy(alpha = 0.75f),
                border = androidx.compose.foundation.BorderStroke(1.dp, ClinicalRed.copy(alpha = 0.25f)),
                modifier = Modifier.fillMaxWidth()
            ) {
                FlowRow(
                    modifier = Modifier
                        .fillMaxWidth()
                        .navigationBarsPadding()
                        .padding(horizontal = 16.dp, vertical = 10.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.weight(1f),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Emergency,
                            contentDescription = "Emergency",
                            tint = ClinicalRedDark,
                            modifier = Modifier.size(22.dp)
                        )
                        Column {
                            Text(
                                text = "Sudden vision loss or severe eye pain?",
                                style = MaterialTheme.typography.labelMedium,
                                color = ClinicalRedDark,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = "Seek urgent local medical care",
                                style = MaterialTheme.typography.bodySmall,
                                color = TextSlate700
                            )
                        }
                    }

                }
            }
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .imePadding()
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // Top Accessibility Header / Safety Micro-bar
            Surface(
                color = SurfacePure,
                shadowElevation = 1.dp,
                modifier = Modifier.fillMaxWidth()
            ) {
                FlowRow(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    // Encrypted Clinical Portal Badge with pulsing dot
                    Surface(
                        shape = RoundedCornerShape(99.dp),
                        color = SurfaceLow,
                        border = androidx.compose.foundation.BorderStroke(1.dp, BorderSlate.copy(alpha = 0.5f))
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(6.dp)
                                    .clip(CircleShape)
                                    .background(DeepTeal.copy(alpha = pulseAlpha))
                            )
                            Text(
                                text = "Encrypted Clinical Portal",
                                style = MaterialTheme.typography.labelSmall,
                                color = PrimaryDark,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Medium
                            )
                        }
                    }

                    // Contrast & Audio Assistance Quick-Access
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        IconButton(
                            onClick = onOpenAssistMode,
                            modifier = Modifier.size(32.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Filled.Contrast,
                                contentDescription = "Toggle High Contrast",
                                tint = TextSlate500,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                        IconButton(
                            onClick = onOpenAssistMode,
                            modifier = Modifier.size(32.dp)
                        ) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.VolumeUp,
                                contentDescription = "Audio Readout Assistance",
                                tint = TextSlate500,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                        Text(
                            text = "v2.4.1",
                            style = MaterialTheme.typography.labelSmall,
                            color = BorderVariant,
                            fontSize = 11.sp
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            // Brand Identity Anchor: Aperture Iris Icon
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = SurfacePure,
                border = androidx.compose.foundation.BorderStroke(1.dp, BorderSlate.copy(alpha = 0.6f)),
                shadowElevation = 2.dp,
                modifier = Modifier.size(64.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = Icons.Filled.LensBlur,
                        contentDescription = "OcuAgent Iris",
                        tint = DeepTeal,
                        modifier = Modifier.size(36.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            Text(
                text = "OcuAgent",
                style = MaterialTheme.typography.headlineLarge,
                color = PrimaryDark,
                fontWeight = FontWeight.Bold,
                fontSize = 28.sp,
                letterSpacing = (-0.5).sp
            )
            Text(
                text = "Your eye health companion",
                style = MaterialTheme.typography.labelMedium,
                color = TextSlate500,
                fontSize = 13.sp
            )

            Spacer(modifier = Modifier.height(20.dp))

            // Main Auth Card
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                shape = RoundedCornerShape(18.dp),
                color = SurfacePure,
                border = androidx.compose.foundation.BorderStroke(1.dp, BorderSlate.copy(alpha = 0.6f)),
                shadowElevation = 2.dp
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    // Welcome Header
                    Column {
                        Text(
                            text = "Sign in to OcuAgent",
                            style = MaterialTheme.typography.titleMedium,
                            color = TextSlate900,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 18.sp
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "Access your reports, care plan and appointments.",
                            style = MaterialTheme.typography.bodySmall,
                            color = TextSlate500,
                            lineHeight = 18.sp
                        )
                    }

                    // Mode Switcher: Mobile Number vs Hospital MRN
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = SurfaceLow,
                        border = androidx.compose.foundation.BorderStroke(1.dp, BorderSlate.copy(alpha = 0.4f))
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(3.dp)
                        ) {
                            Surface(
                                modifier = Modifier
                                    .weight(1f)
                                    .clickable { selectedTab = 0 },
                                shape = RoundedCornerShape(8.dp),
                                color = if (selectedTab == 0) SurfacePure else Color.Transparent,
                                shadowElevation = if (selectedTab == 0) 2.dp else 0.dp
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 10.dp),
                                    horizontalArrangement = Arrangement.Center,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Smartphone,
                                        contentDescription = null,
                                        tint = if (selectedTab == 0) PrimaryDark else TextSlate500,
                                        modifier = Modifier.size(18.dp)
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(
                                        text = "Mobile Number",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = if (selectedTab == 0) PrimaryDark else TextSlate500,
                                        fontWeight = if (selectedTab == 0) FontWeight.SemiBold else FontWeight.Normal
                                    )
                                }
                            }

                            Surface(
                                modifier = Modifier
                                    .weight(1f)
                                    .clickable { selectedTab = 1 },
                                shape = RoundedCornerShape(8.dp),
                                color = if (selectedTab == 1) SurfacePure else Color.Transparent,
                                shadowElevation = if (selectedTab == 1) 2.dp else 0.dp
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 10.dp),
                                    horizontalArrangement = Arrangement.Center,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Badge,
                                        contentDescription = null,
                                        tint = if (selectedTab == 1) PrimaryDark else TextSlate500,
                                        modifier = Modifier.size(18.dp)
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(
                                        text = "Why phone OTP?",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = if (selectedTab == 1) PrimaryDark else TextSlate500,
                                        fontWeight = if (selectedTab == 1) FontWeight.SemiBold else FontWeight.Normal
                                    )
                                }
                            }
                        }
                    }

                    // Input Mode 1: Mobile Phone
                    if (selectedTab == 0) {
                        Column {
                            Text(
                                text = "Registered Contact Number",
                                style = MaterialTheme.typography.labelMedium,
                                color = TextSlate900,
                                fontWeight = FontWeight.Medium
                            )
                            Spacer(modifier = Modifier.height(6.dp))

                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(SurfacePure)
                                    .border(1.dp, BorderSlate.copy(alpha = 0.8f), RoundedCornerShape(8.dp)),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(
                                    modifier = Modifier
                                        .background(SurfaceLow)
                                        .padding(horizontal = 12.dp, vertical = 12.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Text("PK", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                    Text(
                                        text = "+92",
                                        style = MaterialTheme.typography.labelMedium,
                                        fontWeight = FontWeight.Bold,
                                        color = TextSlate900
                                    )
                                }
                                Box(
                                    modifier = Modifier
                                        .width(1.dp)
                                        .height(32.dp)
                                        .background(BorderSlate.copy(alpha = 0.6f))
                                )
                                BasicTextField(
                                    value = phoneNumber,
                                    onValueChange = { phoneNumber = it },
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(horizontal = 12.dp, vertical = 12.dp),
                                    textStyle = TextStyle(
                                        color = TextSlate900,
                                        fontSize = 15.sp,
                                        fontWeight = FontWeight.Normal
                                    ),
                                    keyboardOptions = KeyboardOptions(
                                        keyboardType = KeyboardType.Phone,
                                        imeAction = ImeAction.Done
                                    ),
                                    keyboardActions = KeyboardActions(onDone = { focusManager.clearFocus() }),
                                    cursorBrush = SolidColor(DeepTeal),
                                    singleLine = true
                                )
                            }
                            Spacer(modifier = Modifier.height(6.dp))
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.CheckCircle,
                                    contentDescription = null,
                                    tint = DeepTeal,
                                    modifier = Modifier.size(14.dp)
                                )
                                Text(
                                    text = "SMS code will be sent to confirm ophthalmic profile access",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontSize = 11.sp,
                                    color = TextSlate500
                                )
                            }
                        }
                    } else {
                        Surface(color = SurfaceLow, shape = RoundedCornerShape(8.dp)) {
                            Text(
                                text = "A medical record number alone cannot verify account ownership. Use the phone number registered with your clinic to receive a one-time code.",
                                modifier = Modifier.padding(12.dp),
                                style = MaterialTheme.typography.bodySmall,
                                color = TextSlate700
                            )
                        }
                    }

                    // 6-Digit Verification Code UI
                    Column {
                        FlowRow(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                            Text(
                                text = "6 digit Verification Code",
                                style = MaterialTheme.typography.labelMedium,
                                color = TextSlate900,
                                fontWeight = FontWeight.Medium
                            )
                            Text(
                                text = if (countdownSeconds > 0) "Resend code in 0:${if (countdownSeconds < 10) "0$countdownSeconds" else countdownSeconds}" else "Resend code",
                                style = MaterialTheme.typography.labelSmall,
                                color = DeepTeal,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier.clickable {
                                    if (countdownSeconds == 0 && !submitting) {
                                        submitting = true
                                        scope.launch {
                                            try {
                                                PatientAuthClient(BuildConfig.PATIENT_API_BASE_URL).requestOtp(phoneNumber)
                                                countdownSeconds = 45
                                                authError = "A new verification code was requested."
                                            } catch (error: Exception) { authError = error.message ?: "Could not request a new code." }
                                            finally { submitting = false }
                                        }
                                    }
                                }
                            )
                        }

                        Spacer(modifier = Modifier.height(8.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            otpDigits.forEachIndexed { index, digit ->
                                val hasDigit = digit.isNotEmpty()
                                Surface(
                                    modifier = Modifier
                                        .weight(1f)
                                        .aspectRatio(1f)
                                        ,
                                    shape = RoundedCornerShape(8.dp),
                                    color = SurfacePure,
                                    border = androidx.compose.foundation.BorderStroke(
                                        width = if (hasDigit) 1.5.dp else 1.dp,
                                        color = if (hasDigit) DeepTeal else BorderSlate.copy(alpha = 0.8f)
                                    ),
                                    shadowElevation = if (hasDigit) 1.dp else 0.dp
                                ) {
                                    Box(contentAlignment = Alignment.Center) {
                                        Text(
                                            text = if (hasDigit) digit else "â€¢",
                                            style = MaterialTheme.typography.titleLarge,
                                            fontWeight = FontWeight.Bold,
                                            color = if (hasDigit) DeepTeal else TextSlate500
                                        )
                                    }
                                }
                            }
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                        BasicTextField(
                            value = otpDigits.joinToString(""),
                            onValueChange = { value ->
                                val digits = value.filter(Char::isDigit).take(6).map(Char::toString)
                                otpDigits = digits + List(6 - digits.size) { "" }
                            },
                            modifier = Modifier.fillMaxWidth().background(SurfacePure, RoundedCornerShape(8.dp))
                                .border(1.dp, BorderSlate, RoundedCornerShape(8.dp)).padding(12.dp),
                            textStyle = TextStyle(color = TextSlate900, fontSize = 18.sp, textAlign = TextAlign.Center),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number, imeAction = ImeAction.Done),
                            keyboardActions = KeyboardActions(onDone = { focusManager.clearFocus() }),
                            cursorBrush = SolidColor(DeepTeal), singleLine = true,
                            decorationBox = { inner ->
                                if (otpDigits.all(String::isEmpty)) Text("Enter SMS code", color = TextSlate500)
                                inner()
                            }
                        )
                    }

                    // Primary Verification CTA Button (Strict min 52dp height)
                    Button(
                        onClick = {
                            if (selectedTab != 0) {
                                authError = "Sign in with the phone number registered by your clinic."
                            } else if (!otpRequested) {
                                submitting = true
                                authError = ""
                                scope.launch {
                                    try {
                                        PatientAuthClient(BuildConfig.PATIENT_API_BASE_URL).requestOtp(phoneNumber)
                                        otpRequested = true
                                        countdownSeconds = 45
                                    } catch (error: Exception) { authError = error.message ?: "Could not request a verification code." }
                                    finally { submitting = false }
                                }
                            } else if (otpDigits.joinToString("").length != 6) {
                                authError = "Enter the six digit code sent to your registered phone."
                            } else {
                                submitting = true
                                authError = ""
                                scope.launch {
                                    try {
                                        val tokens = PatientAuthClient(BuildConfig.PATIENT_API_BASE_URL)
                                            .verifyOtp(phoneNumber, otpDigits.joinToString(""))
                                        val portal = PatientPortalClient(BuildConfig.PATIENT_API_BASE_URL)
                                        val profile = portal
                                            .loadProfile(tokens.accessToken, tokens.mrn)
                                        var reportLoadError: String? = null
                                        val latestReport = try {
                                            portal.loadLatestReport(tokens.accessToken, tokens.mrn)
                                        } catch (error: Exception) {
                                            reportLoadError = error.message ?: "Approved report could not be loaded."
                                            null
                                        }
                                        val history = try {
                                            portal.loadHistory(tokens.accessToken, tokens.mrn)
                                        } catch (error: Exception) {
                                            reportLoadError = reportLoadError ?: (error.message ?: "Report history could not be loaded.")
                                            emptyList()
                                        }
                                        PatientSessionStore.save(context, tokens.accessToken, tokens.refreshToken, tokens.mrn)
                                        PatientPortalState.updateSession(tokens.accessToken, tokens.mrn, latestReport, history, reportLoadError, tokens.refreshToken)
                                        OcuAgentRepository.updatePatientProfile(
                                            profile.optString("name", "Patient"), profile.optString("mrn", tokens.mrn),
                                            profile.optInt("age", 0), profile.optString("gender", "Not recorded")
                                        )
                                        onAuthSuccess()
                                    } catch (error: Exception) {
                                        PatientPortalState.clear()
                                        PatientSessionStore.clear(context)
                                        otpRequested = false
                                        otpDigits = List(6) { "" }
                                        authError = error.message ?: "Verification failed. Request a new code and retry."
                                    }
                                    finally { submitting = false }
                                }
                            }
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 52.dp),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = DeepTeal,
                            contentColor = SurfacePure
                        )
                    ) {
                        Text(
                            text = if (submitting) "Please waitâ€¦" else if (otpRequested) "Verify and sign in" else "Send verification code",
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.SemiBold
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                            contentDescription = null,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                    if (authError.isNotBlank()) Text(authError, color = ClinicalRedDark, style = MaterialTheme.typography.bodySmall)

                    // Enable Biometric Login Card
                    ClinicalDisclosure("Biometric sign in not configured", "Use phone verification to sign in on each visit.") {
Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        color = SurfacePure,
                        border = androidx.compose.foundation.BorderStroke(1.dp, BorderSlate.copy(alpha = 0.6f))
                    ) {
                        FlowRow(
                            modifier = Modifier.padding(12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(40.dp)
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(MintContainer.copy(alpha = 0.5f)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Fingerprint,
                                        contentDescription = null,
                                        tint = MintContainerText,
                                        modifier = Modifier.size(24.dp)
                                    )
                                }
                                Column {
                                    Text(
                                        text = "Biometric quick access",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = TextSlate900,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                    Text(
                                        text = "This feature is not available in this app build",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = TextSlate500
                                    )
                                }
                            }

                            Icon(
                                imageVector = Icons.Filled.ChevronRight,
                                contentDescription = null,
                                tint = BorderVariant,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                    }
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))


            // Dilated Eye Comfort / Visual Support Callout
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                shape = RoundedCornerShape(12.dp),
                color = SurfacePure,
                border = androidx.compose.foundation.BorderStroke(1.dp, BorderSlate.copy(alpha = 0.5f)),
                shadowElevation = 1.dp
            ) {
                FlowRow(
                    modifier = Modifier.padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.weight(1f),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Visibility,
                            contentDescription = null,
                            tint = DeepTeal,
                            modifier = Modifier.size(22.dp)
                        )
                        Column {
                            Text(
                                text = "Vision currently blurred or dilated?",
                                style = MaterialTheme.typography.labelMedium,
                                color = TextSlate900,
                                fontWeight = FontWeight.Medium
                            )
                            Text(
                                text = "Tap for high magnification audio guidance.",
                                style = MaterialTheme.typography.bodySmall,
                                color = TextSlate500
                            )
                        }
                    }

                    Surface(
                        modifier = Modifier.clickable(onClick = onOpenAssistMode),
                        shape = RoundedCornerShape(8.dp),
                        color = SurfaceLow
                    ) {
                        Text(
                            text = "Assist Mode",
                            style = MaterialTheme.typography.labelSmall,
                            color = DeepTeal,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(28.dp))
        }
    }
}



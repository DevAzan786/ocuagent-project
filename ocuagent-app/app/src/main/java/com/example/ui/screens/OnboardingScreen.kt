package com.example.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.*
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.*

/**
 * Screens 00b, 00c, 00d: 3-Step Guided Onboarding
 * Pixel-perfect implementation of:
 * - Step 1: Understand Every Scan (Concentric scanning ripples, optic iris aperture, smart scan insights)
 * - Step 2: Track & Schedule (Calendar rhythm slate, weekday matrix, auto-reminder badge, specialist badge)
 * - Step 3: Care & Verified Reports (Multi-layer slanted clinical report sheet, doctor verification shield, SHA-256 seal)
 * - Strict responsive scaling across all mobile screen aspect ratios
 */
@Composable
fun OnboardingScreen(
    onComplete: () -> Unit
) {
    var currentStep by remember { mutableIntStateOf(1) } // 1, 2, 3

    Scaffold(
        containerColor = CanvasSlate,
        topBar = {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 20.dp, vertical = 12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // App Brand Anchor
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(32.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(DeepTeal),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Visibility,
                            contentDescription = null,
                            tint = SurfacePure,
                            modifier = Modifier.size(19.dp)
                        )
                    }
                    Text(
                        text = "OcuAgent",
                        style = MaterialTheme.typography.titleMedium,
                        color = PrimaryDark,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = (-0.2).sp
                    )
                }

                // Step Counter Pill & Skip Button
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Surface(
                        shape = RoundedCornerShape(99.dp),
                        color = SurfaceLow,
                        border = androidx.compose.foundation.BorderStroke(1.dp, BorderSlate.copy(alpha = 0.8f))
                    ) {
                        Text(
                            text = "Step $currentStep of 3",
                            style = MaterialTheme.typography.labelSmall,
                            color = PrimaryDark,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                        )
                    }

                    TextButton(
                        onClick = onComplete,
                        contentPadding = PaddingValues(horizontal = 6.dp, vertical = 4.dp)
                    ) {
                        Text(
                            text = "Skip",
                            style = MaterialTheme.typography.labelMedium,
                            color = TextSlate500,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }
            }
        },
        bottomBar = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .padding(horizontal = 20.dp, vertical = 14.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                // Carousel Pagination Indicators
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    for (i in 1..3) {
                        val isActive = i == currentStep
                        Box(
                            modifier = Modifier
                                .height(8.dp)
                                .width(if (isActive) 24.dp else 8.dp)
                                .clip(RoundedCornerShape(99.dp))
                                .background(if (isActive) DeepTeal else SurfaceContainer)
                        )
                    }
                }

                // Primary CTA Button (Strict 52dp height for accessibility)
                Button(
                    onClick = {
                        if (currentStep < 3) {
                            currentStep++
                        } else {
                            onComplete()
                        }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = DeepTeal,
                        contentColor = SurfacePure
                    )
                ) {
                    Text(
                        text = if (currentStep == 3) "Get Started" else "Continue",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.SemiBold
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                        contentDescription = null,
                        modifier = Modifier.size(19.dp)
                    )
                }
            }
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .padding(horizontal = 20.dp)
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            AnimatedContent(
                targetState = currentStep,
                transitionSpec = {
                    fadeIn(animationSpec = tween(260)) togetherWith fadeOut(animationSpec = tween(160))
                },
                label = "stepContent"
            ) { step ->
                when (step) {
                    1 -> OnboardingStepOne()
                    2 -> OnboardingStepTwo()
                    else -> OnboardingStepThree()
                }
            }
        }
    }
}

/**
 * Step 1: Understand Every Scan (Stitch ID: 243f81eea82d4156bc2ed1b34e9765b4)
 */
@Composable
private fun OnboardingStepOne() {
    val infiniteTransition = rememberInfiniteTransition(label = "pulseRing")
    val pulseScale by infiniteTransition.animateFloat(
        initialValue = 0.96f,
        targetValue = 1.08f,
        animationSpec = infiniteRepeatable(
            animation = tween(2200, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "pulseScale"
    )

    val spinAngle by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(24000, easing = LinearEasing)
        ),
        label = "spinDash"
    )

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        // Hero Visual Card
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .height(300.dp),
            shape = RoundedCornerShape(24.dp),
            color = SurfacePure,
            border = androidx.compose.foundation.BorderStroke(1.dp, BorderSlate.copy(alpha = 0.7f)),
            shadowElevation = 2.dp
        ) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            listOf(
                                SurfacePure,
                                SurfaceLow,
                                SurfaceContainer.copy(alpha = 0.5f)
                            )
                        )
                    ),
                contentAlignment = Alignment.Center
            ) {
                // Subtle scanning coordinate grid
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val stepPx = 20.dp.toPx()
                    var x = 0f
                    while (x < size.width) {
                        var y = 0f
                        while (y < size.height) {
                            drawCircle(
                                color = DeepTeal.copy(alpha = 0.07f),
                                radius = 1.4f,
                                center = Offset(x, y)
                            )
                            y += stepPx
                        }
                        x += stepPx
                    }
                }

                // Ambient Radial Atmospheric Glow
                Box(
                    modifier = Modifier
                        .size(240.dp)
                        .clip(CircleShape)
                        .background(
                            Brush.radialGradient(
                                colors = listOf(MintLight.copy(alpha = 0.28f), Color.Transparent)
                            )
                        )
                )

                // Concentric ripples
                Box(
                    modifier = Modifier
                        .size((210 * pulseScale).dp)
                        .border(1.dp, DeepTeal.copy(alpha = 0.14f), CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Box(
                        modifier = Modifier
                            .size(175.dp)
                            .background(Color(0xFF9CF2E8).copy(alpha = 0.12f), CircleShape)
                            .border(1.dp, DeepTeal.copy(alpha = 0.22f), CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        // Canvas-Drawn Rotating Dashed Scanning Ripple
                        Canvas(modifier = Modifier.size(145.dp)) {
                            val r = size.minDimension / 2f
                            drawCircle(
                                color = DeepTeal.copy(alpha = 0.35f),
                                radius = r,
                                center = center,
                                style = Stroke(
                                    width = 1.6.dp.toPx(),
                                    pathEffect = PathEffect.dashPathEffect(floatArrayOf(12f, 12f), spinAngle * 2f)
                                )
                            )
                        }

                        // Outer eye contour glow
                        Surface(
                            shape = CircleShape,
                            color = SurfacePure,
                            shadowElevation = 5.dp,
                            border = androidx.compose.foundation.BorderStroke(2.dp, DeepTeal.copy(alpha = 0.3f)),
                            modifier = Modifier.size(112.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                // Iris Gradient Layer
                                Box(
                                    modifier = Modifier
                                        .size(82.dp)
                                        .clip(CircleShape)
                                        .background(
                                            Brush.radialGradient(
                                                listOf(MintAccent, PrimaryDark, DeepTeal)
                                            )
                                        ),
                                    contentAlignment = Alignment.Center
                                ) {
                                    // Pupil Core with High-Tech Glow
                                    Box(
                                        modifier = Modifier
                                            .size(42.dp)
                                            .clip(CircleShape)
                                            .background(Color(0xFF00201D))
                                            .border(1.dp, MintLight.copy(alpha = 0.6f), CircleShape),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        // Center mint glow
                                        Box(
                                            modifier = Modifier
                                                .size(14.dp)
                                                .clip(CircleShape)
                                                .background(MintLight)
                                        )
                                        // Light reflection pin
                                        Box(
                                            modifier = Modifier
                                                .size(5.dp)
                                                .align(Alignment.TopEnd)
                                                .offset(x = (-8).dp, y = 6.dp)
                                                .clip(CircleShape)
                                                .background(SurfacePure.copy(alpha = 0.85f))
                                        )
                                    }
                                }

                                // Focus Crosshairs
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(1.dp)
                                        .background(
                                            Brush.horizontalGradient(
                                                listOf(Color.Transparent, DeepTeal.copy(alpha = 0.4f), Color.Transparent)
                                            )
                                        )
                                )
                                Box(
                                    modifier = Modifier
                                        .fillMaxHeight()
                                        .width(1.dp)
                                        .background(
                                            Brush.verticalGradient(
                                                listOf(Color.Transparent, DeepTeal.copy(alpha = 0.4f), Color.Transparent)
                                            )
                                        )
                                )
                            }
                        }
                    }
                }

                // Floating Smart Scan Insights badge (bottom-left)
                Surface(
                    shape = RoundedCornerShape(99.dp),
                    color = SurfacePure.copy(alpha = 0.95f),
                    shadowElevation = 3.dp,
                    border = androidx.compose.foundation.BorderStroke(1.dp, BorderSlate),
                    modifier = Modifier
                        .align(Alignment.BottomStart)
                        .padding(14.dp)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.AutoAwesome,
                            contentDescription = null,
                            tint = DeepTeal,
                            modifier = Modifier.size(16.dp)
                        )
                        Text(
                            text = "Smart Scan Insights",
                            style = MaterialTheme.typography.labelSmall,
                            color = DeepTeal,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(26.dp))

        Text(
            text = "Understand Every Scan",
            style = MaterialTheme.typography.headlineLarge,
            color = TextSlate900,
            textAlign = TextAlign.Center
        )
        Spacer(modifier = Modifier.height(8.dp))
        Text(
            text = "Complex retinal diagnostics translated into simple, everyday terms.",
            style = MaterialTheme.typography.bodyLarge,
            color = TextSlate500,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(horizontal = 12.dp)
        )
    }
}

/**
 * Step 2: Track & Schedule (Stitch ID: 0d1994b761374be697c590a0c6bcade2)
 */
@Composable
private fun OnboardingStepTwo() {
    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        // Hero Visual Card with Calendar Rhythm
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .height(300.dp),
            shape = RoundedCornerShape(24.dp),
            color = SurfacePure,
            border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFD2EDE5)),
            shadowElevation = 2.dp
        ) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            listOf(Color(0xFFE6F7F4), Color(0xFFF0FAF8), Color(0xFFEAF5F2))
                        )
                    )
                    .padding(16.dp),
                contentAlignment = Alignment.Center
            ) {
                // Floating Top Badge: Auto Reminders
                Surface(
                    shape = RoundedCornerShape(99.dp),
                    color = SurfacePure.copy(alpha = 0.95f),
                    shadowElevation = 2.dp,
                    border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFCBEBE3)),
                    modifier = Modifier.align(Alignment.TopStart)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(20.dp)
                                .clip(CircleShape)
                                .background(Color(0xFFE6F4F1)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Filled.NotificationsActive,
                                contentDescription = null,
                                tint = DeepTeal,
                                modifier = Modifier.size(13.dp)
                            )
                        }
                        Text(
                            text = "Auto Reminders",
                            style = MaterialTheme.typography.labelSmall,
                            color = PrimaryDark,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }

                // Floating Calendar Rhythm Slate Card
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = SurfacePure,
                    shadowElevation = 4.dp,
                    border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFD0ECE5)),
                    modifier = Modifier
                        .width(260.dp)
                        .padding(top = 18.dp)
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        // Slate Month Header
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(24.dp)
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(Color(0xFFE6F4F1)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.CalendarToday,
                                        contentDescription = null,
                                        tint = DeepTeal,
                                        modifier = Modifier.size(14.dp)
                                    )
                                }
                                Box(
                                    modifier = Modifier
                                        .width(60.dp)
                                        .height(8.dp)
                                        .clip(RoundedCornerShape(99.dp))
                                        .background(Color(0xFFE2E8F0))
                                )
                            }

                            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                Box(modifier = Modifier.size(5.dp).clip(CircleShape).background(DeepTeal))
                                Box(modifier = Modifier.size(5.dp).clip(CircleShape).background(Color(0xFFCBD5E1)))
                                Box(modifier = Modifier.size(5.dp).clip(CircleShape).background(Color(0xFFCBD5E1)))
                            }
                        }

                        // 7-col Weekday Matrix
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            for (c in 1..7) {
                                Box(
                                    modifier = Modifier
                                        .width(24.dp)
                                        .height(5.dp)
                                        .clip(RoundedCornerShape(99.dp))
                                        .background(Color(0xFFE2E8F0))
                                )
                            }
                        }

                        // Day grid items with completed checks & highlighted active review slot
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            // Slot 1: Routine check
                            Box(
                                modifier = Modifier
                                    .size(28.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(Color(0xFFE6F4F1)),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Filled.Check, null, tint = DeepTeal, modifier = Modifier.size(13.dp))
                            }

                            // Slot 2: Neutral
                            Box(
                                modifier = Modifier
                                    .size(28.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(SurfaceLow),
                                contentAlignment = Alignment.Center
                            ) {
                                Box(modifier = Modifier.size(4.dp).clip(CircleShape).background(Color(0xFFCBD5E1)))
                            }

                            // Slot 3: Highlighted appointment slot (Deep Teal filled)
                            Box(
                                modifier = Modifier
                                    .size(32.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(DeepTeal),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Filled.EventAvailable, null, tint = SurfacePure, modifier = Modifier.size(16.dp))
                            }

                            // Slot 4: Neutral
                            Box(
                                modifier = Modifier
                                    .size(28.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(SurfaceLow),
                                contentAlignment = Alignment.Center
                            ) {
                                Box(modifier = Modifier.size(4.dp).clip(CircleShape).background(Color(0xFFCBD5E1)))
                            }

                            // Slot 5: Routine check
                            Box(
                                modifier = Modifier
                                    .size(28.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(Color(0xFFE6F4F1)),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Filled.Check, null, tint = DeepTeal, modifier = Modifier.size(13.dp))
                            }
                        }
                    }
                }

                // Floating Bottom Badge: Specialist
                Surface(
                    shape = RoundedCornerShape(99.dp),
                    color = SurfacePure.copy(alpha = 0.95f),
                    shadowElevation = 2.dp,
                    border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFCBEBE3)),
                    modifier = Modifier.align(Alignment.BottomEnd)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Verified,
                            contentDescription = null,
                            tint = Color(0xFF047857),
                            modifier = Modifier.size(14.dp)
                        )
                        Text(
                            text = "Clinic ophthalmologist",
                            style = MaterialTheme.typography.labelSmall,
                            color = TextSlate700,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Medium
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(26.dp))

        Text(
            text = "Track & Schedule",
            style = MaterialTheme.typography.headlineLarge,
            color = TextSlate900,
            textAlign = TextAlign.Center
        )
        Spacer(modifier = Modifier.height(8.dp))
        Text(
            text = "Stay on top of every retinal review and follow-up appointment effortlessly.",
            style = MaterialTheme.typography.bodyLarge,
            color = TextSlate500,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(horizontal = 12.dp)
        )
    }
}

/**
 * Step 3: Care & Verified Reports (Stitch ID: a3c7440a93ae46a6aed2bc336bc6124f)
 */
@Composable
private fun OnboardingStepThree() {
    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        // Hero Visual Card with Multi-layered Clinical Report Slates
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .height(300.dp),
            shape = RoundedCornerShape(24.dp),
            color = SurfacePure,
            border = androidx.compose.foundation.BorderStroke(1.dp, BorderSlate.copy(alpha = 0.7f)),
            shadowElevation = 2.dp
        ) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            listOf(
                                SurfacePure,
                                SurfaceLow,
                                SurfaceContainer.copy(alpha = 0.5f)
                            )
                        )
                    ),
                contentAlignment = Alignment.Center
            ) {
                // Background Concentric Soft Rings
                Box(
                    modifier = Modifier
                        .size(230.dp)
                        .border(1.dp, Color(0xFF80D5CB).copy(alpha = 0.25f), CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Box(
                        modifier = Modifier
                            .size(180.dp)
                            .background(Color(0xFF9CF2E8).copy(alpha = 0.15f), CircleShape)
                            .border(1.dp, Color(0xFF80D5CB).copy(alpha = 0.35f), CircleShape)
                    )
                }

                // Background Slanted Abstract Digital Health Report Sheet (+6 deg)
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = SurfacePure.copy(alpha = 0.95f),
                    shadowElevation = 2.dp,
                    border = androidx.compose.foundation.BorderStroke(1.dp, BorderSlate),
                    modifier = Modifier
                        .size(width = 175.dp, height = 190.dp)
                        .rotate(6f)
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(modifier = Modifier.size(6.dp).clip(CircleShape).background(DeepTeal))
                            Box(modifier = Modifier.width(55.dp).height(6.dp).clip(RoundedCornerShape(99.dp)).background(SurfaceContainer))
                            Box(modifier = Modifier.width(20.dp).height(6.dp).clip(RoundedCornerShape(99.dp)).background(Color(0xFF80D5CB)))
                        }

                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Box(modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(99.dp)).background(SurfaceLow))
                            Box(modifier = Modifier.fillMaxWidth(0.85f).height(6.dp).clip(RoundedCornerShape(99.dp)).background(SurfaceLow))
                            Box(modifier = Modifier.fillMaxWidth(0.6f).height(6.dp).clip(RoundedCornerShape(99.dp)).background(SurfaceContainer))
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(modifier = Modifier.width(40.dp).height(8.dp).clip(RoundedCornerShape(99.dp)).background(MintContainer))
                            Box(
                                modifier = Modifier
                                    .size(20.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFFE6F4F1)),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Filled.Check, null, tint = DeepTeal, modifier = Modifier.size(12.dp))
                            }
                        }
                    }
                }

                // Foreground Main Clinical Shield & Care Card (-2 deg)
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = SurfacePure,
                    shadowElevation = 6.dp,
                    border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFCBEBE3)),
                    modifier = Modifier
                        .size(width = 190.dp, height = 205.dp)
                        .rotate(-2f)
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.SpaceBetween
                    ) {
                        // Medical Shield Icon with Floating Cross Badge
                        Box(contentAlignment = Alignment.Center) {
                            Box(
                                modifier = Modifier
                                    .size(62.dp)
                                    .clip(RoundedCornerShape(18.dp))
                                    .background(DeepTeal),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.VerifiedUser,
                                    contentDescription = null,
                                    tint = SurfacePure,
                                    modifier = Modifier.size(32.dp)
                                )
                            }
                            // Doctor cross badge
                            Box(
                                modifier = Modifier
                                    .size(22.dp)
                                    .align(Alignment.BottomEnd)
                                    .offset(x = 4.dp, y = 4.dp)
                                    .clip(CircleShape)
                                    .background(SurfacePure)
                                    .border(1.5.dp, DeepTeal, CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.MedicalServices,
                                    contentDescription = null,
                                    tint = DeepTeal,
                                    modifier = Modifier.size(12.dp)
                                )
                            }
                        }

                        // Verified Care Badge
                        Surface(
                            shape = RoundedCornerShape(99.dp),
                            color = Color(0xFFE6F4F1),
                            border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFBCE3DA))
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Box(modifier = Modifier.size(5.dp).clip(CircleShape).background(DeepTeal))
                                Text(
                                    text = "Illustrative report",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = DeepTeal,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }

                        // Doctor Sign-off & Encryption Indicators
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                                Icon(Icons.Filled.MedicalServices, null, tint = TextSlate500, modifier = Modifier.size(11.dp))
                                Text(text = "Example sign-off", style = MaterialTheme.typography.labelSmall, color = TextSlate500, fontSize = 10.sp)
                            }
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                                Icon(Icons.Filled.Lock, null, tint = TextSlate500, modifier = Modifier.size(11.dp))
                                Text(text = "Example file seal", style = MaterialTheme.typography.labelSmall, color = TextSlate500, fontSize = 10.sp)
                            }
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(26.dp))

        Text(
            text = "Care & Verified Reports",
            style = MaterialTheme.typography.headlineLarge,
            color = TextSlate900,
            textAlign = TextAlign.Center
        )
        Spacer(modifier = Modifier.height(8.dp))
        Text(
            text = "Cryptographically signed consultation records and visual heatmaps ready to share.",
            style = MaterialTheme.typography.bodyLarge,
            color = TextSlate500,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(horizontal = 12.dp)
        )
    }
}


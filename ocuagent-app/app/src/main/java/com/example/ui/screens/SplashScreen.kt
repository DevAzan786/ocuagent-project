package com.example.ui.screens

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.*
import kotlinx.coroutines.delay

/**
 * Screen 00: Brand Splash Screen (Stitch ID: 0ec2a87dc8414f509d4eb04e4dba91de)
 * Pixel-perfect clinical splash screen featuring:
 * - Ambient radial glow fields (mint & deep teal)
 * - Canvas-drawn rotating dashed scanning ring
 * - Vertical laser scan-ray across the iris aperture
 * - Precise 4px gradient progress bar & pulsating clinic connection indicator
 * - Dynamic inset handling across all mobile aspect ratios
 */
@Composable
fun SplashScreen(
    onSplashFinished: () -> Unit
) {
    var progress by remember { mutableFloatStateOf(0.78f) }

    val infiniteTransition = rememberInfiniteTransition(label = "splashAnimations")
    
    // Rotating dashed ring animation (sweepRing: 24s linear)
    val spinAngle by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(24000, easing = LinearEasing)
        ),
        label = "spinAngle"
    )

    // Vertical scan beam ray (scanRay: 3.2s ease-in-out)
    val scanBeamNormalized by infiniteTransition.animateFloat(
        initialValue = -1f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(3200, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "scanBeam"
    )

    // Clinic connection pulsating dot
    val pulseAlpha by infiniteTransition.animateFloat(
        initialValue = 0.35f,
        targetValue = 1.0f,
        animationSpec = infiniteRepeatable(
            animation = tween(900, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "pulseAlpha"
    )

    LaunchedEffect(Unit) {
        while (progress < 1.0f) {
            delay(100)
            progress = (progress + 0.04f).coerceAtMost(1.0f)
        }
        delay(350)
        onSplashFinished()
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(CanvasSlate)
            .systemBarsPadding(),
        contentAlignment = Alignment.Center
    ) {
        // Atmospheric Clinical Background Radial Glows (Stitch spec)
        Box(
            modifier = Modifier
                .align(Alignment.TopEnd)
                .offset(x = 60.dp, y = (-50).dp)
                .size(280.dp)
                .clip(CircleShape)
                .background(
                    Brush.radialGradient(
                        colors = listOf(MintAccent.copy(alpha = 0.18f), Color.Transparent)
                    )
                )
        )
        Box(
            modifier = Modifier
                .align(Alignment.BottomStart)
                .offset(x = (-60).dp, y = 60.dp)
                .size(320.dp)
                .clip(CircleShape)
                .background(
                    Brush.radialGradient(
                        colors = listOf(DeepTeal.copy(alpha = 0.14f), Color.Transparent)
                    )
                )
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 24.dp, vertical = 16.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            // 1. Top status area subtle clinical handle notch
            Box(
                modifier = Modifier
                    .padding(top = 12.dp)
                    .width(56.dp)
                    .height(4.dp)
                    .clip(RoundedCornerShape(99.dp))
                    .background(SurfaceHighest.copy(alpha = 0.6f))
            )

            // 2. Centered hero branding & retinal scanner element
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                // Precision Retinal Scanner Composition
                Box(
                    modifier = Modifier.size(196.dp),
                    contentAlignment = Alignment.Center
                ) {
                    // Outer soft circle tint
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .clip(CircleShape)
                            .background(PrimaryDark.copy(alpha = 0.04f))
                            .border(1.dp, PrimaryDark.copy(alpha = 0.08f), CircleShape)
                    )

                    // Authentic Canvas-Drawn Rotating Dashed Ring
                    Canvas(
                        modifier = Modifier.size(164.dp)
                    ) {
                        val radius = size.minDimension / 2f
                        drawCircle(
                            color = BorderVariant.copy(alpha = 0.75f),
                            radius = radius,
                            center = center,
                            style = Stroke(
                                width = 1.4.dp.toPx(),
                                pathEffect = PathEffect.dashPathEffect(
                                    floatArrayOf(14f, 14f),
                                    spinAngle * 2f
                                )
                            )
                        )
                    }

                    // Central clinical white aperture card
                    Surface(
                        shape = CircleShape,
                        color = SurfacePure,
                        shadowElevation = 6.dp,
                        border = androidx.compose.foundation.BorderStroke(1.dp, BorderSlate),
                        modifier = Modifier.size(100.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            // Vertical laser scan-ray across aperture
                            Canvas(
                                modifier = Modifier.fillMaxSize()
                            ) {
                                val rayY = center.y + (scanBeamNormalized * (size.height * 0.35f))
                                drawLine(
                                    brush = Brush.horizontalGradient(
                                        colors = listOf(
                                            Color.Transparent,
                                            DeepTeal.copy(alpha = 0.7f),
                                            MintLight.copy(alpha = 0.9f),
                                            DeepTeal.copy(alpha = 0.7f),
                                            Color.Transparent
                                        )
                                    ),
                                    start = Offset(0f, rayY),
                                    end = Offset(size.width, rayY),
                                    strokeWidth = 2.5.dp.toPx()
                                )
                            }

                            // Inner clinical iris ring
                            Box(
                                modifier = Modifier
                                    .size(58.dp)
                                    .clip(CircleShape)
                                    .background(SurfaceLow)
                                    .border(1.dp, BorderSlate.copy(alpha = 0.8f), CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.Visibility,
                                    contentDescription = "OcuAgent Retinal Aperture",
                                    tint = DeepTeal,
                                    modifier = Modifier.size(34.dp)
                                )

                                // Luminous pupil focal pip
                                Box(
                                    modifier = Modifier
                                        .size(7.dp)
                                        .offset(x = 5.dp, y = (-4).dp)
                                        .clip(CircleShape)
                                        .background(MintAccent)
                                        .border(1.dp, SurfacePure, CircleShape)
                                )
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(28.dp))

                // Brand Headline
                Text(
                    text = "OcuAgent",
                    style = MaterialTheme.typography.headlineLarge,
                    color = PrimaryDark,
                    fontWeight = FontWeight.Bold,
                    fontSize = 28.sp,
                    letterSpacing = (-0.5).sp
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "Vision Care Companion",
                    style = MaterialTheme.typography.labelSmall,
                    color = TextSlate500,
                    fontWeight = FontWeight.Medium,
                    letterSpacing = 0.4.sp
                )
            }

            // 3. Bottom verification status, progress & hospital indicators
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier
                    .fillMaxWidth(0.72f)
                    .padding(bottom = 12.dp)
            ) {
                // Precision thin progress bar (Stitch spec: gradient from primary to primary-container)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(4.dp)
                        .clip(RoundedCornerShape(99.dp))
                        .background(SurfaceContainer)
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth(progress)
                            .fillMaxHeight()
                            .clip(RoundedCornerShape(99.dp))
                            .background(
                                Brush.horizontalGradient(
                                    listOf(PrimaryDark, DeepTeal, MintAccent)
                                )
                            )
                    )
                }

                // Clinic Connection Pulse Status
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(7.dp)
                            .clip(CircleShape)
                            .background(DeepTeal.copy(alpha = pulseAlpha))
                    )
                    Text(
                        text = "Preparing patient portal...",
                        style = MaterialTheme.typography.labelSmall,
                        fontSize = 11.sp,
                        color = TextSlate500,
                        fontWeight = FontWeight.Medium
                    )
                }

                Spacer(modifier = Modifier.height(4.dp))

                // Bottom home indicator bar
                Box(
                    modifier = Modifier
                        .width(96.dp)
                        .height(4.dp)
                        .clip(RoundedCornerShape(99.dp))
                        .background(SurfaceHighest.copy(alpha = 0.6f))
                )
            }
        }
    }
}

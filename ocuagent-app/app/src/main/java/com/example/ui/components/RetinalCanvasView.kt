@file:OptIn(androidx.compose.foundation.layout.ExperimentalLayoutApi::class)

package com.example.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.LensBlur
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.*

@Composable
fun RetinalCanvasView(
    modifier: Modifier = Modifier,
    eyeCode: String = "OD", // "OD" or "OS"
    isHeatmapActive: Boolean = true,
    heatmapOpacity: Float = 0.85f,
    selectedHotspot: Int? = null,
    onLayerToggle: (Boolean) -> Unit = {},
    onHotspotClick: (Int) -> Unit = {}
) {
    val infiniteTransition = rememberInfiniteTransition(label = "pulseHotspot")
    val pulseScale by infiniteTransition.animateFloat(
        initialValue = 0.85f,
        targetValue = 1.55f,
        animationSpec = infiniteRepeatable(
            animation = tween(1900, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "pulseScale"
    )
    val pulseAlpha by infiniteTransition.animateFloat(
        initialValue = 0.8f,
        targetValue = 0.0f,
        animationSpec = infiniteRepeatable(
            animation = tween(1900, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "pulseAlpha"
    )

    // Complete Dark Clinical Viewport Container (matching Image 15)
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(14.dp),
        color = Color(0xFF0F172A), // Dark slate viewport
        border = androidx.compose.foundation.BorderStroke(1.dp, BorderSlate.copy(alpha = 0.3f)),
        shadowElevation = 4.dp
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            // Viewport Top Toolbar
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF1E293B).copy(alpha = 0.95f))
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FlowRow(
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Surface(
                        shape = RoundedCornerShape(6.dp),
                        color = SurfacePure.copy(alpha = 0.12f),
                        border = androidx.compose.foundation.BorderStroke(1.dp, SurfacePure.copy(alpha = 0.2f))
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Filled.LensBlur,
                                contentDescription = null,
                                tint = MintLight,
                                modifier = Modifier.size(13.dp)
                            )
                            Text(
                                text = if (eyeCode == "OD") "Retina Center Macula (OD)" else "Retina Center Macula (OS)",
                                style = MaterialTheme.typography.labelSmall,
                                color = SurfacePure,
                                fontSize = 11.sp
                            )
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(4.dp),
                        color = if (eyeCode == "OD") ClinicalRedContainer else Color(0xFFD1FAE5)
                    ) {
                        Text(
                            text = if (eyeCode == "OD") "AI Attention: Critical" else "OS: Clear & Normal",
                            style = MaterialTheme.typography.labelSmall,
                            color = if (eyeCode == "OD") ClinicalRedDark else DeepTeal,
                            fontWeight = FontWeight.Bold,
                            fontSize = 10.sp,
                            modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                        )
                    }
                }

                // Scan Layer Switcher Button Pill
                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = SurfacePure.copy(alpha = 0.15f),
                    border = androidx.compose.foundation.BorderStroke(1.dp, SurfacePure.copy(alpha = 0.25f))
                ) {
                    Row(modifier = Modifier.padding(2.dp)) {
                        Surface(
                            modifier = Modifier.clickable { onLayerToggle(false) },
                            shape = RoundedCornerShape(6.dp),
                            color = if (!isHeatmapActive) MintLight else Color.Transparent
                        ) {
                            Text(
                                text = "Raw Fundus",
                                style = MaterialTheme.typography.labelSmall,
                                color = if (!isHeatmapActive) PrimaryDark else SurfacePure,
                                fontWeight = if (!isHeatmapActive) FontWeight.Bold else FontWeight.Normal,
                                fontSize = 10.sp,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 3.dp)
                            )
                        }

                        Surface(
                            modifier = Modifier.clickable { onLayerToggle(true) },
                            shape = RoundedCornerShape(6.dp),
                            color = if (isHeatmapActive) MintLight else Color.Transparent
                        ) {
                            Text(
                                text = "Grad-CAM Heatmap",
                                style = MaterialTheme.typography.labelSmall,
                                color = if (isHeatmapActive) PrimaryDark else SurfacePure,
                                fontWeight = if (isHeatmapActive) FontWeight.Bold else FontWeight.Normal,
                                fontSize = 10.sp,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 3.dp)
                            )
                        }
                    }
                }
            }

            // The Retinal Canvas Stage
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(290.dp)
                    .background(Color(0xFF030712)),
                contentAlignment = Alignment.Center
            ) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val canvasW = size.width
                    val canvasH = size.height
                    val center = Offset(canvasW / 2f, canvasH / 2f)
                    val radius = minOf(canvasW, canvasH) * 0.46f

                    // 1. Base anatomical fundus globe
                    val fundusBrush = Brush.radialGradient(
                        colors = if (eyeCode == "OD") {
                            listOf(
                                Color(0xFF9E2C08),
                                Color(0xFF6B1B00),
                                Color(0xFF420D00),
                                Color(0xFF200600)
                            )
                        } else {
                            listOf(
                                Color(0xFFA6320B),
                                Color(0xFF751F00),
                                Color(0xFF471100),
                                Color(0xFF240800)
                            )
                        },
                        center = center,
                        radius = radius
                    )
                    drawCircle(brush = fundusBrush, radius = radius, center = center)

                    // 2. Optic Disc (Nasal side)
                    val discOffset = if (eyeCode == "OD") {
                        Offset(center.x - radius * 0.46f, center.y - radius * 0.05f)
                    } else {
                        Offset(center.x + radius * 0.46f, center.y - radius * 0.05f)
                    }
                    drawCircle(
                        brush = Brush.radialGradient(
                            colors = listOf(
                                Color(0xFFFFEEAA),
                                Color(0xFFFFAE66),
                                Color(0xFFD46022)
                            ),
                            center = discOffset,
                            radius = radius * 0.18f
                        ),
                        radius = radius * 0.16f,
                        center = discOffset
                    )
                    // Physiologic cup
                    drawCircle(
                        color = Color(0xFFFFF9DE),
                        radius = radius * 0.08f,
                        center = discOffset
                    )

                    // 3. Fovea / Macula Center (Temporal side)
                    val maculaOffset = if (eyeCode == "OD") {
                        Offset(center.x + radius * 0.20f, center.y)
                    } else {
                        Offset(center.x - radius * 0.20f, center.y)
                    }
                    drawCircle(
                        brush = Brush.radialGradient(
                            colors = listOf(
                                Color(0xFF380C00),
                                Color(0xFF5E1700),
                                Color.Transparent
                            ),
                            center = maculaOffset,
                            radius = radius * 0.24f
                        ),
                        radius = radius * 0.24f,
                        center = maculaOffset
                    )

                    // 4. Retinal vascular tree arcades
                    val vesselPath = Path().apply {
                        // Superior temporal arcade
                        moveTo(discOffset.x, discOffset.y)
                        quadraticTo(
                            center.x,
                            center.y - radius * 0.65f,
                            center.x + radius * 0.55f * (if (eyeCode == "OD") 1 else -1),
                            center.y - radius * 0.4f
                        )
                        // Inferior temporal arcade
                        moveTo(discOffset.x, discOffset.y)
                        quadraticTo(
                            center.x,
                            center.y + radius * 0.65f,
                            center.x + radius * 0.55f * (if (eyeCode == "OD") 1 else -1),
                            center.y + radius * 0.45f
                        )
                        // Nasal branches
                        moveTo(discOffset.x, discOffset.y)
                        lineTo(
                            discOffset.x - radius * 0.35f * (if (eyeCode == "OD") 1 else -1),
                            discOffset.y - radius * 0.28f
                        )
                        moveTo(discOffset.x, discOffset.y)
                        lineTo(
                            discOffset.x - radius * 0.35f * (if (eyeCode == "OD") 1 else -1),
                            discOffset.y + radius * 0.28f
                        )
                    }
                    drawPath(
                        path = vesselPath,
                        color = Color(0xFF4A0800).copy(alpha = 0.85f),
                        style = Stroke(width = 3.5f, cap = StrokeCap.Round)
                    )

                    // 5. Grad-CAM Heatmap overlay (only on OD when active)
                    if (isHeatmapActive && eyeCode == "OD") {
                        // Hotspot 1 (at 58% X, 46% Y)
                        val h1Center = Offset(canvasW * 0.58f, canvasH * 0.46f)
                        drawCircle(
                            brush = Brush.radialGradient(
                                colors = listOf(
                                    Color(0xFFCF1B1E).copy(alpha = 0.72f * heatmapOpacity),
                                    Color(0xFFFED700).copy(alpha = 0.55f * heatmapOpacity),
                                    Color(0xFF005C55).copy(alpha = 0.28f * heatmapOpacity),
                                    Color.Transparent
                                ),
                                center = h1Center,
                                radius = radius * 0.52f
                            ),
                            radius = radius * 0.52f,
                            center = h1Center
                        )

                        // Hotspot 2 (at 42% X, 62% Y)
                        val h2Center = Offset(canvasW * 0.42f, canvasH * 0.62f)
                        drawCircle(
                            brush = Brush.radialGradient(
                                colors = listOf(
                                    Color(0xFFCF1B1E).copy(alpha = 0.65f * heatmapOpacity),
                                    Color(0xFFFF8C00).copy(alpha = 0.48f * heatmapOpacity),
                                    Color.Transparent
                                ),
                                center = h2Center,
                                radius = radius * 0.40f
                            ),
                            radius = radius * 0.40f,
                            center = h2Center
                        )
                    }

                    // Outer Aperture Calibration Circle
                    drawCircle(
                        color = Color(0x3371F8E4),
                        radius = radius,
                        center = center,
                        style = Stroke(width = 1.5f)
                    )
                }

                // Hotspot Marker Pins
                if (eyeCode == "OD" && isHeatmapActive) {
                    // Hotspot Marker 1: Microaneurysm
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(top = 115.dp, start = 205.dp),
                        contentAlignment = Alignment.TopStart
                    ) {
                        HotspotMarkerElement(
                            number = 1,
                            pulseScale = pulseScale,
                            pulseAlpha = pulseAlpha,
                            pinColor = Color(0xFFCF1B1E),
                            pulseColor = Color(0xFFFF4D4D),
                            onClick = { onHotspotClick(1) }
                        )
                    }

                    // Hotspot Marker 2: Lipid Exudate
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(top = 165.dp, start = 145.dp),
                        contentAlignment = Alignment.TopStart
                    ) {
                        HotspotMarkerElement(
                            number = 2,
                            pulseScale = pulseScale,
                            pulseAlpha = pulseAlpha,
                            pinColor = DeepTeal,
                            pulseColor = MintAccent,
                            onClick = { onHotspotClick(2) }
                        )
                    }
                }
            }

            // Viewport Footer Guide
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF1E293B).copy(alpha = 0.95f))
                    .padding(horizontal = 12.dp, vertical = 7.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FlowRow(
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    LegendDot(Color(0xFFCF1B1E), "High Activation Area")
                    LegendDot(Color(0xFFFFB703), "Moderate Fluid Risk")
                    LegendDot(MintLight, "Baseline Background")
                }

                Text(
                    text = "Res: 2048 x 1536 px",
                    style = MaterialTheme.typography.labelSmall,
                    fontSize = 10.sp,
                    color = BorderVariant
                )
            }
        }
    }
}

@Composable
private fun HotspotMarkerElement(
    number: Int,
    pulseScale: Float,
    pulseAlpha: Float,
    pinColor: Color,
    pulseColor: Color,
    onClick: () -> Unit
) {
    Box(
        modifier = Modifier
            .size(40.dp)
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Box(
            modifier = Modifier
                .size(30.dp * pulseScale)
                .clip(CircleShape)
                .background(pulseColor.copy(alpha = pulseAlpha))
        )
        Surface(
            shape = CircleShape,
            color = pinColor,
            shadowElevation = 4.dp,
            border = androidx.compose.foundation.BorderStroke(2.dp, SurfacePure),
            modifier = Modifier.size(22.dp)
        ) {
            Box(contentAlignment = Alignment.Center) {
                Text(
                    text = number.toString(),
                    color = SurfacePure,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}

@Composable
private fun LegendDot(color: Color, text: String) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        Box(modifier = Modifier.size(7.dp).clip(CircleShape).background(color))
        Text(text = text, style = MaterialTheme.typography.labelSmall, fontSize = 9.sp, color = BorderVariant)
    }
}

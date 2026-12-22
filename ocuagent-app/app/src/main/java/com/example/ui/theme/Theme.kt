package com.example.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val ClinicalLightColorScheme = lightColorScheme(
    primary = DeepTeal,
    onPrimary = SurfacePure,
    primaryContainer = PrimaryDark,
    onPrimaryContainer = MintLight,
    secondary = MintAccent,
    onSecondary = SurfacePure,
    secondaryContainer = MintContainer,
    onSecondaryContainer = MintContainerText,
    tertiary = ClinicalRed,
    onTertiary = SurfacePure,
    tertiaryContainer = ClinicalRedContainer,
    onTertiaryContainer = ClinicalRedText,
    error = ClinicalRed,
    onError = SurfacePure,
    errorContainer = ClinicalRedContainer,
    onErrorContainer = ClinicalRedText,
    background = CanvasSlate,
    onBackground = TextSlate900,
    surface = SurfacePure,
    onSurface = TextSlate900,
    surfaceVariant = SurfaceLow,
    onSurfaceVariant = TextSlate700,
    outline = BorderSlate,
    outlineVariant = BorderVariant
)

private val ClinicalDarkColorScheme = darkColorScheme(
    primary = MintLight,
    onPrimary = PrimaryDark,
    primaryContainer = DeepTeal,
    onPrimaryContainer = MintContainer,
    secondary = MintAccent,
    onSecondary = SurfacePure,
    secondaryContainer = PrimaryDark,
    onSecondaryContainer = MintLight,
    tertiary = Color(0xFFFFB4AB),
    onTertiary = Color(0xFF690005),
    tertiaryContainer = Color(0xFF93000A),
    onTertiaryContainer = Color(0xFFFFDAD6),
    background = Color(0xFF0F172A),
    onBackground = Color(0xFFF1F5F9),
    surface = Color(0xFF1E293B),
    onSurface = Color(0xFFF1F5F9),
    surfaceVariant = Color(0xFF334155),
    onSurfaceVariant = Color(0xFFCBD5E1),
    outline = Color(0xFF475569)
)

@Composable
fun OcuAgentTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) ClinicalDarkColorScheme else ClinicalLightColorScheme

    MaterialTheme(
        colorScheme = colorScheme,
        typography = OcuTypography,
        content = content
    )
}

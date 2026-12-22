package com.example.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.selection.selectable
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.ScreenRoute
import com.example.ui.theme.*

@Composable
fun OcuTopBar(
    title: String = "OcuAgent",
    statusText: String = "Portal Active",
    patientInitials: String = "AM",
    onNotificationsClick: () -> Unit = {},
    onAssistModeClick: () -> Unit = {}
) {
    Surface(
        color = SurfacePure,
        shadowElevation = 1.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(horizontal = 16.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                modifier = Modifier.weight(1f),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                // Patient Avatar badge
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(MintContainer)
                        .border(1.5.dp, DeepTeal.copy(alpha = 0.3f), CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = patientInitials,
                        style = MaterialTheme.typography.labelLarge,
                        color = MintContainerText
                    )
                }
                Column {
                    Text(
                        text = title,
                        style = MaterialTheme.typography.titleMedium,
                        color = PrimaryDark
                    )
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(7.dp)
                                .clip(CircleShape)
                                .background(MintAccent)
                        )
                        Text(
                            text = statusText,
                            style = MaterialTheme.typography.labelSmall,
                            color = TextSlate500
                        )
                    }
                }
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                // Assist Mode button for dilated-eye users
                IconButton(
                    onClick = onAssistModeClick,
                    modifier = Modifier.size(42.dp)
                ) {
                    Icon(
                        imageVector = Icons.Outlined.Visibility,
                        contentDescription = "Dilated Eye Assist Mode",
                        tint = DeepTeal
                    )
                }

            }
        }
    }
}

@Composable
fun OcuBottomBar(currentRoute: ScreenRoute, onNavigate: (ScreenRoute) -> Unit) {
    val destinations = listOf(
        Triple(ScreenRoute.HOME, "Home", Icons.Outlined.Home),
        Triple(ScreenRoute.AI_REPORT, "Reports", Icons.Outlined.Psychology),
        Triple(ScreenRoute.TRACKER, "Tracker", Icons.Outlined.Visibility),
        Triple(ScreenRoute.SCHEDULER, "Appointments", Icons.Outlined.CalendarToday)
    )
    Surface(color = SurfacePure, shadowElevation = 1.dp) {
        Row(Modifier.fillMaxWidth().navigationBarsPadding().padding(horizontal = 8.dp, vertical = 8.dp)) {
            destinations.forEach { (route, label, icon) ->
                val selected = route == currentRoute
                Column(Modifier.weight(if (route == ScreenRoute.SCHEDULER) 1.35f else 1f).heightIn(min = 64.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(if (selected) MintContainer else Color.Transparent)
                    .selectable(selected = selected, role = Role.Tab, onClick = { onNavigate(route) })
                    .padding(horizontal = 2.dp, vertical = 8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Icon(icon, null, tint = if (selected) MintContainerText else TextSlate500, modifier = Modifier.size(22.dp))
                    Text(label, style = MaterialTheme.typography.labelSmall,
                        color = if (selected) MintContainerText else TextSlate500,
                        textAlign = TextAlign.Center)
                }
            }
        }
    }
}

@Composable
fun EmergencyCalloutBanner(
    modifier: Modifier = Modifier,
    onCallClick: () -> Unit = {}
) {
    Surface(
        color = Color(0xFFFFF1F2),
        shape = RoundedCornerShape(12.dp),
        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFFECDD3)),
        modifier = modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                modifier = Modifier.weight(1f),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(
                    imageVector = Icons.Filled.Emergency,
                    contentDescription = "Emergency",
                    tint = ClinicalRed,
                    modifier = Modifier.size(22.dp)
                )
                Column {
                    Text(
                        text = "Sudden vision loss or severe eye pain?",
                        style = MaterialTheme.typography.labelMedium,
                        color = ClinicalRedDark,
                        fontWeight = androidx.compose.ui.text.font.FontWeight.Bold
                    )
                    Text(
                        text = "Call Emergency Eye Care 24/7",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextSlate700
                    )
                }
            }

            Button(
                onClick = onCallClick,
                colors = ButtonDefaults.buttonColors(
                    containerColor = ClinicalRedDark,
                    contentColor = SurfacePure
                ),
                shape = RoundedCornerShape(8.dp),
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                modifier = Modifier.height(38.dp)
            ) {
                Icon(
                    imageVector = Icons.Filled.Phone,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp)
                )
                Spacer(modifier = Modifier.width(4.dp))
                Text(
                    text = "Call Now",
                    style = MaterialTheme.typography.labelSmall
                )
            }
        }
    }
}

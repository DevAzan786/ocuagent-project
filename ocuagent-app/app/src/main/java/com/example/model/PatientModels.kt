package com.example.model

enum class ScreenRoute {
    SPLASH,
    ONBOARDING,
    AUTH,
    HOME,
    AI_REPORT,
    TRACKER,
    SCHEDULER,
    PDF_VIEWER
}

enum class AppLanguage {
    ENGLISH,
    URDU
}

data class PatientProfile(
    val name: String = "Ayesha Malik",
    val mrn: String = "MRN-8841",
    val age: Int = 58,
    val gender: String = "Female",
    val diagnosis: String = "Type 2 Diabetes Mellitus Retinopathy",
    val primarySpecialist: String = "Dr. Rehan Ahmed",
    val specialistTitle: String = "Senior Retinal Consultant",
    val clinicLocation: String = "Room 304 (Pavilion B) • St. Jude Ophthalmic Center",
    val lastScanDate: String = "14 Apr 2026"
)

data class RetinalEyeScan(
    val eyeCode: String, // "OD" or "OS"
    val eyeName: String, // "Right Eye (OD)" or "Left Eye (OS)"
    val gradeLevel: Int, // 3 or 0
    val gradeTitle: String, // "Grade 3 (Severe NPDR)"
    val clinicalDescription: String,
    val iopReading: Int, // e.g. 19 mmHg
    val statusText: String, // "Attention" or "Stable & Normal"
    val neuralHash: String, // "7a91bf2e44"
    val severityScore: Int // 72 or 14 out of 100
)

data class Biomarker(
    val id: String,
    val title: String,
    val description: String,
    val confidencePercent: Int,
    val statusIndicator: String,
    val isElevated: Boolean
)

data class ProgressionPoint(
    val pointNumber: Int,
    val stageTitle: String,
    val dateLabel: String,
    val postBaselineLabel: String,
    val badgeLabel: String,
    val description: String,
    val visualAcuity: String,
    val iopMmHg: Int,
    val secondaryMetricLabel: String,
    val secondaryMetricValue: String,
    val isUrgent: Boolean = false
)

data class ConsultationRecord(
    val id: String,
    val dayNumber: String,
    val monthYear: String,
    val title: String,
    val clinicianName: String,
    val statusPill: String,
    val isSigned: Boolean
)

data class VisitType(
    val id: String,
    val title: String,
    val doctorRecommended: Boolean,
    val badgeText: String,
    val description: String,
    val durationMins: Int,
    val pupilDilationIncluded: Boolean
)

data class AppointmentDateChip(
    val id: String,
    val dayOfWeek: String, // "Mon", "Tue", "Wed"
    val dayNumber: String, // "28", "29", "30"
    val monthShort: String, // "Apr", "May"
    val isDoctorInClinic: Boolean,
    val availableLabel: String
)

data class TimeSlotItem(
    val timeLabel: String,
    val isMorning: Boolean,
    val isConfirmedOpen: Boolean = true
)

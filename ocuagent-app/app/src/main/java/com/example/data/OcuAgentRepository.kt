package com.example.data

import com.example.model.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

object OcuAgentRepository {

    @Volatile var patientProfile = PatientProfile(
        name = "Patient", mrn = "", age = 0, gender = "Not recorded",
        diagnosis = "No approved report is available.", primarySpecialist = "Not recorded",
        specialistTitle = "", clinicLocation = "", lastScanDate = "Not recorded"
    )

    fun updatePatientProfile(name: String, mrn: String, age: Int, gender: String) {
        patientProfile = PatientProfile(
            name = name, mrn = mrn, age = age, gender = gender,
            diagnosis = "Review approved reports for recorded findings.",
            primarySpecialist = "Clinic care team", specialistTitle = "",
            clinicLocation = "", lastScanDate = "Not recorded"
        )
    }

    val rightEyeScan = RetinalEyeScan(
        eyeCode = "OD", eyeName = "Right Eye (OD)", gradeLevel = -1,
        gradeTitle = "No approved result", clinicalDescription = "No approved retinal assessment is available.",
        iopReading = 0, statusText = "Not assessed", neuralHash = "", severityScore = 0
    )

    val leftEyeScan = RetinalEyeScan(
        eyeCode = "OS", eyeName = "Left Eye (OS)", gradeLevel = -1,
        gradeTitle = "No approved result", clinicalDescription = "No approved retinal assessment is available.",
        iopReading = 0, statusText = "Not assessed", neuralHash = "", severityScore = 0
    )
    val biomarkers = emptyList<Biomarker>()

    val progressionPoints = emptyList<ProgressionPoint>()

    val consultationRecords = emptyList<ConsultationRecord>()

    val visitTypes = emptyList<VisitType>()

    val availableDates = emptyList<AppointmentDateChip>()

    val morningSlots = emptyList<TimeSlotItem>()

    val afternoonSlots = emptyList<TimeSlotItem>()

    // Bilingual Doctor Explanation Texts
    val explanationEnglish = "No approved report is available to explain."
    val explanationUrdu = "اس کی وضاحت کے لیے کوئی منظور شدہ رپورٹ دستیاب نہیں ہے۔"
}


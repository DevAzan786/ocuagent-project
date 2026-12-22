export interface ClinicianStats {
  patientsToday: number;
  urgentReview: number;
  readyForSignoff: number;
  completedDischarged: number;
}

export type EyeLaterality = 'OD' | 'OS' | 'OU';

export interface UrgentCase {
  id: string;
  mrn: string;
  patientName: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  aiDiagnosis: string;
  severityGrade: string;
  laterality: EyeLaterality;
  lateralityLabel: string;
  scannedTimeAgo: string;
  scanTimestamp: string;
  triggerReason: string;
  thumbnailUrl: string;
  urgencyLevel: 'URGENT' | 'HIGH';
  category: 'diabetic_retinopathy' | 'glaucoma' | 'amd' | 'other';
}

export interface TriageDistribution {
  totalScans: number;
  urgentCount: number;
  urgentPercent: number;
  moderateCount: number;
  moderatePercent: number;
  normalCount: number;
  normalPercent: number;
}

export type SlotStatus = 'NOW' | 'Upcoming' | 'Done';

export interface ScheduleSlot {
  id: string;
  time: string;
  patientName: string;
  mrn: string;
  visitReason: string;
  eye: EyeLaterality;
  status: SlotStatus;
}

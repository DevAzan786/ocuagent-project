export type PriorityTier = 'URGENT' | 'MODERATE' | 'ROUTINE';

export type DiseaseCategory =
  | 'All Diseases'
  | 'Diabetic Retinopathy'
  | 'Glaucoma'
  | 'Retinal Detachment'
  | 'Macular Degeneration'
  | 'Routine';

export type SlaStatus = 'critical' | 'warning' | 'ontrack' | 'ok';

export type EyeLaterality = 'OD' | 'OS' | 'OU';

export interface WorklistPatientItem {
  id: string;
  priority: PriorityTier;
  patientName: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  mrn: string;
  nhsNumber: string;
  presentingComplaint: string;
  disease: string;
  aiAssessment: string;
  aiConfidence: number;
  keyBiomarker: string;
  queueTime: string;
  slaRemaining: string;
  slaStatus: SlaStatus;
  slaTarget: string;
  rapidProgression?: boolean;
  slaAtRisk?: boolean;
  isSignedOff?: boolean;
  isClosed?: boolean;
  reviewStatus?: import('../../../domain/clinical').EncounterStatus;
  eye?: EyeLaterality;
  thumbnailUrl?: string;
  slaMinutesRemaining?: number;
}

export interface SlaSummary {
  urgentPending: number;
  urgentOldest: string;
  moderatePending: number;
  awaitingSignoff: number;
}

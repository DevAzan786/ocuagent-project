export type EyeLaterality = 'OD' | 'OS' | 'OU';

export interface PatientSignoffContext {
  name: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  mrn: string;
  dob: string;
  chiefComplaint: string;
  systemicHistory: string;
  encounterId: string;
  examDate: string;
  status: 'Awaiting Physician Signoff' | 'Signed & Finalized' | 'Rejected' | 'Under Revision';
}

export interface AIFinding {
  diagnosisTitle: string;
  confidenceScore: number;
  confidenceLabel: string;
  laterality: EyeLaterality;
  lateralityLabel: string;
  tags: { label: string; variant: 'teal' | 'slate' | 'amber' | 'rose' }[];
  thumbnailUrl: string;
  overlayUrl?: string;
  rationaleBullets: string[];
  segmentedMicroaneurysms?: number;
  hardExudatesStatus: string;
  etdrsScaleRef: string;
}

export interface DifferentialCandidate {
  rank: number;
  title: string;
  confidencePercent: number;
  rationale: string;
  isPrimary?: boolean;
}

export interface FindingsTableRow {
  label: string;
  value: string;
  isHighlight?: boolean;
}

export type TriageUrgencyLevel = 'urgent' | 'moderate' | 'routine';

export interface LongitudinalEntry {
  id: string;
  dateLabel: string;
  description: string;
  badgeLabel: string;
  badgeVariant: 'rose' | 'amber' | 'slate' | 'emerald';
  isCurrent?: boolean;
}

export interface CarePlanDirective {
  id: string;
  label: string;
  checked: boolean;
}

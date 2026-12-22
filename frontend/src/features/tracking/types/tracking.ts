export type DiseaseTrend = 'Rapid Flagged' | 'Stable' | 'Stationary' | 'Monitoring' | 'Annual';

export interface LongitudinalDataPoint {
  date: string;
  yearDate: string;
  grade: number; // 0 to 4
  gradeLabel: string;
  statusLabel: string;
  xPos: number; // percentage or SVG coordinate
  yPos: number;
  notes?: string;
  isUrgent?: boolean;
}

export interface HistoricalEncounter {
  id: string;
  date: string;
  time: string;
  examTitle: string;
  examSubtitle: string;
  clinicianName: string;
  clinicianRole: string;
  findingTitle: string;
  findingDetails: string;
  priority: 'Urgent' | 'Moderate' | 'Routine' | 'Baseline';
}

export interface PatientRosterItem {
  id: string;
  name: string;
  age: number;
  gender: 'Female' | 'Male' | 'Other';
  mrn: string;
  dob: string;
  phone: string;
  condition: string;
  lastHbA1c: string;
  bloodPressure: string;
  allergies: string;
  smokerStatus: string;
  lastExamDate: string;
  currentDiagnosis: string;
  trendText: string;
  trendType: 'rapid' | 'stable' | 'stationary' | 'monitoring' | 'annual';
  category: 'diabetic_retinopathy' | 'glaucoma' | 'routine';
  isRapidFlagged?: boolean;
  progressionPoints: LongitudinalDataPoint[];
  encounters: HistoricalEncounter[];
  progressionVelocity: string;
  glycemicDelta: string;
  visualAcuityTrend: string;
}

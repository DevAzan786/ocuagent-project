export interface ChatMessage {
  id: string;
  sender: 'ai' | 'patient' | 'system';
  text: string;
  timestamp: string;
  subtext?: string;
  avatarText?: string;
}

export interface IntakeExtractionData {
  primarySymptom: string;
  progression: string;
  nightVision: string;
  riskClass: string;
}

export interface PatientContextData {
  fullName: string;
  mrn: string;
  demographics: string;
  lastEncounter: string;
  baseline: string;
  riskClassification: string;
  chiefComplaint: string;
  riskTags: Array<{
    label: string;
    bg: string;
    text: string;
    border: string;
  }>;
}

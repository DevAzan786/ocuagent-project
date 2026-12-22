export type EyeAffectedType = 'OD' | 'OS' | 'OU';

export interface PatientRegistrationFormState {
  fullName: string;
  age: string;
  gender: 'Female' | 'Male' | 'Other';
  phone: string;
  referringPhysician: string;
  symptomsDescription: string;
  duration: string;
  eyeAffected: EyeAffectedType;
  diabetesStatus: string;
  bloodPressure: string;
  eyeHistory: string;
}

export interface RiskTag {
  id: string;
  label: string;
  bg: string;
  text: string;
  border: string;
  dot: string;
}

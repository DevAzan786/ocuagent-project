export type SlotStatusType =
  | 'Done'
  | 'In Consultation'
  | 'Dilating'
  | 'Lounge'
  | 'Upcoming'
  | 'Priority 1'
  | 'Available'
  | 'Requested'
  | 'Cancelled';

export interface AppointmentSlot {
  id: string;
  timeStart: string;
  timeEnd: string;
  patientName: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  mrn: string;
  reason: string;
  locationDetails: string;
  status: SlotStatusType;
  statusBadgeText: string;
  primaryAction: {
    label: string;
    variant: 'default' | 'teal' | 'red' | 'outline';
    icon?: string;
  };
  isUrgent?: boolean;
  isCurrent?: boolean;
  aiFlag?: string;
  dilatingMinutes?: number;
  waitingMinutes?: number;
  fundusImageUrl?: string;
  startsAt?: string;
  endsAt?: string;
  version?: number;
}

export interface AvailabilitySlotInput {
  resource: string;
  startTime: string;
  endTime: string;
}

export interface ActivePatientFocus {
  name: string;
  gender: string;
  age: number;
  mrn: string;
  roomName: string;
  capturedTime: string;
  aiDiagnosis: string;
  eyeLabel: string;
  urgencyLabel?: string;
  aiConfidence?: string;
  fundusImageUrl?: string;
  findings?: {
    ruleName: string;
    hemorrhages: string;
    venousBeading: string;
    cottonWoolSpots: string;
    recommendation: string;
  };
}

export interface RoomStaffResource {
  role: string;
  name: string;
  status?: string;
}

import { apiClient, API_BASE, resetAuthExpiryNotification, setCsrfToken } from './client';
import type { PatientIdentity, ReviewDraft, Priority, EncounterStatus } from '../../domain/clinical';

export interface UserSessionDto {
  user_id: string;
  email: string;
  name: string;
  role: 'RECEPTION' | 'OPHTHALMOLOGIST' | 'TENANT_ADMIN' | 'PLATFORM_OPERATOR';
  active_tenant_id: string;
  active_tenant_name: string;
}

export interface PatientRegistrationReq {
  name: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  mrn: string;
  phone: string;
  draft_id?: string;
  registration_data?: RegistrationClinicalDataDto;
}

export interface RegistrationClinicalDataDto {
  referring_physician: string;
  symptoms_description: string;
  duration: string;
  eye_affected: 'OD' | 'OS' | 'OU';
  diabetes_status: string;
  blood_pressure: string;
  eye_history: string;
}

export interface PatientRegistrationResp {
  patient_id: string;
  encounter_id: string;
  identity: PatientIdentity;
}

export interface RegistrationDraftPayloadDto {
  name?: string;
  age?: number;
  gender?: 'M' | 'F' | 'Other';
  phone?: string;
  mrn?: string;
  referring_physician?: string;
  symptoms_description?: string;
  duration?: string;
  eye_affected?: 'OD' | 'OS' | 'OU' | '';
  diabetes_status?: string;
  blood_pressure?: string;
  eye_history?: string;
}

export interface RegistrationDraftDto {
  id: string;
  version: number;
  payload: RegistrationDraftPayloadDto;
  updated_at: string;
}

export interface IntakeMessageDto {
  id: string;
  sequence: number;
  role: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
}

export interface IntakeDraftDto {
  encounter_id: string;
  version: number;
  text: string;
  updated_at: string;
}

export interface IntakeSummaryDto {
  chief_complaint: string;
  onset: string;
  systemic_conditions: string[];
  extraction_revision: number;
}

export interface UploadIntentReq {
  laterality: 'OD' | 'OS';
  mime_type: string;
  file_size_bytes: number;
  checksum_sha256: string;
}

export interface UploadIntentResp {
  asset_id: string;
  upload_url: string;
  method: string;
  headers: Record<string, string>;
  expires_at: string;
}

export interface ImageAssetDto {
  id: string;
  encounter_id: string;
  laterality: 'OD' | 'OS';
  status: string;
  dimensions: { width?: number; height?: number };
}

export interface EncounterImageDto {
  id: string;
  laterality: 'OD' | 'OS' | 'OU';
  status: string;
  url: string;
}

export interface WorklistItemDto {
  id: string;
  mrn: string;
  patient_name: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  priority: Priority;
  wait_minutes: number;
  status: EncounterStatus;
  stage: string;
}

export interface DashboardSummaryDto {
  total_active: number;
  urgent_count: number;
  moderate_count: number;
  routine_count: number;
  awaiting_review_count: number;
  overdue_appointments_count: number;
}

export interface AppointmentDto {
  id: string;
  patient_id: string;
  patient_name: string;
  mrn: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  start_time: string;
  end_time: string;
  resource: string;
  status: string;
  version: number;
}

export interface AvailabilitySlotDto {
  slot_id: string;
  resource: string;
  start_time: string;
  end_time: string;
  appointment_id?: string | null;
  appointment_status?: string | null;
  patient_id?: string | null;
  patient_name?: string | null;
  mrn?: string | null;
}

export interface EncounterResultsDto {
  measurements?: Record<string, string | number | null>;
  imaging?: Array<{
    image_id?: string;
    eye?: 'OD' | 'OS' | 'OU';
    dr_grade?: number;
    dr_probabilities?: number[];
    odir_probabilities?: Record<string, number>;
    glaucoma_probability?: number;
    overlay_url?: string;
  }>;
  not_analysed?: boolean;
}

export const api = {
  // Auth
  async login(email: string, password: string) {
    const result = await apiClient<{ csrf_token: string }>('/login', {
      method: 'POST', body: JSON.stringify({ email, password }),
    });
    if (!result.csrf_token) throw new Error('The server did not establish a secure session.');
    setCsrfToken(result.csrf_token);
    resetAuthExpiryNotification();
    return result;
  },
  setCsrfToken,
  getSession: () => apiClient<UserSessionDto>('/session'),
  async logout() {
    await apiClient<void>('/logout', { method: 'POST' });
    setCsrfToken(undefined);
  },

  // Registrations & Drafts
  createRegistration: (body: PatientRegistrationReq) =>
    apiClient<PatientRegistrationResp>('/registrations', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  createRegistrationDraft: (payload: RegistrationDraftPayloadDto) =>
    apiClient<RegistrationDraftDto>('/registration-drafts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getRegistrationDraft: (id: string) =>
    apiClient<RegistrationDraftDto>(`/registration-drafts/${id}`),
  updateRegistrationDraft: (id: string, expected_version: number, payload: RegistrationDraftPayloadDto) =>
    apiClient<RegistrationDraftDto>(`/registration-drafts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ expected_version, payload }),
    }),

  // Patients
  listPatients: (query?: string, limit = 100) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (query) params.set('query', query);
    return apiClient<PatientIdentity[]>(`/patients?${params.toString()}`);
  },
  getPatient: (id: string) =>
    apiClient<PatientIdentity>(`/patients/${id}`),
  createPatientEncounter: (patientId: string) =>
    apiClient<{ encounter_id: string; patient_id: string }>(`/patients/${patientId}/encounters`, {
      method: 'POST',
    }),

  // Encounters & Review
  getReviewDraft: (encounterId: string) =>
    apiClient<ReviewDraft>(`/encounters/${encounterId}/review`),
  getEncounterResults: (encounterId: string) =>
    apiClient<EncounterResultsDto>(`/encounters/${encounterId}/results`),
  getEncounterImages: (encounterId: string) =>
    apiClient<EncounterImageDto[]>(`/encounters/${encounterId}/images`),
  updateReviewDraft: (
    encounterId: string,
    expected_version: number,
    notes: string,
    priority: Priority,
    directives: ReviewDraft['directives'],
    override_reason?: string
  ) =>
    apiClient<ReviewDraft>(`/encounters/${encounterId}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ expected_version, notes, priority, directives, override_reason }),
    }),
  approveEncounter: (
    encounterId: string,
    expected_version: number,
    notes: string,
    priority: Priority,
    directives: ReviewDraft['directives'],
    override_reason?: string
  ) =>
    apiClient<ReviewDraft>(`/encounters/${encounterId}/approve`, {
      method: 'POST',
      body: JSON.stringify({ expected_version, notes, priority, directives, override_reason }),
    }),
  rejectEncounter: (encounterId: string, expected_version: number, rejection_reason: string) =>
    apiClient<ReviewDraft>(`/encounters/${encounterId}/reject`, {
      method: 'POST',
      body: JSON.stringify({ expected_version, rejection_reason }),
    }),

  // Intake Chat & Drafts
  getIntakeMessages: (encounterId: string) =>
    apiClient<IntakeMessageDto[]>(`/encounters/${encounterId}/intake/messages`),
  createIntakeMessage: (encounterId: string, text: string) =>
    apiClient<IntakeMessageDto>(`/encounters/${encounterId}/intake/messages`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
  getIntakeDraft: (encounterId: string) =>
    apiClient<IntakeDraftDto>(`/encounters/${encounterId}/intake/draft`),
  saveIntakeDraft: (encounterId: string, expected_version: number, text: string) =>
    apiClient<IntakeDraftDto>(`/encounters/${encounterId}/intake/draft`, {
      method: 'PUT',
      body: JSON.stringify({ expected_version, text }),
    }),
  getIntakeSummary: (encounterId: string) =>
    apiClient<IntakeSummaryDto>(`/encounters/${encounterId}/intake/summary`),

  // Worklist & Dashboard
  getWorklist: (status?: EncounterStatus, priority?: Priority) => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (priority) params.set('priority', priority);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return apiClient<WorklistItemDto[]>(`/worklist${qs}`);
  },
  getDashboardSummary: (signal?: AbortSignal) =>
    apiClient<DashboardSummaryDto>('/dashboard/summary', { signal }),

  // Appointments
  listAppointments: (date?: string) =>
    apiClient<AppointmentDto[]>(`/appointments${date ? `?date=${encodeURIComponent(date)}` : ''}`),
  listAvailabilitySlots: () => apiClient<AvailabilitySlotDto[]>('/appointments/slots'),
  createAvailabilitySlot: (resource: string, start_time: string, end_time: string) =>
    apiClient<{ slot_id: string }>('/appointments/slots', {
      method: 'POST', body: JSON.stringify({ resource, start_time, end_time }),
    }),
  createAppointment: (patient_id: string, start_time: string, end_time: string, resource?: string) =>
    apiClient<AppointmentDto>('/appointments', {
      method: 'POST',
      body: JSON.stringify({ patient_id, start_time, end_time, resource }),
    }),
  updateAppointment: (id: string, expected_version: number, status: 'scheduled' | 'cancelled' | 'completed') =>
    apiClient<{ id: string; status: string; version: number }>(`/appointments/${id}`, {
      method: 'PATCH', body: JSON.stringify({ expected_version, status }),
    }),

  // Uploads
  getUploadPolicy: () =>
    apiClient<{ max_bytes: number; allowed_mime_types: string[] }>('/upload-policy'),
  requestUploadIntent: (encounterId: string, req: UploadIntentReq) =>
    apiClient<UploadIntentResp>(`/encounters/${encounterId}/uploads`, {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  completeUpload: (assetId: string, encounter_id: string, laterality: 'OD' | 'OS') =>
    apiClient<ImageAssetDto>(`/uploads/${assetId}/complete?${new URLSearchParams({ encounter_id, laterality })}`, {
      method: 'POST',
    }),
  uploadQuarantineAsset: (assetId: string, file: File, mimeType: string, signal?: AbortSignal) =>
    apiClient<{ status: string; asset_id: string; received_bytes: number }>(
      `/storage/quarantine/${encodeURIComponent(assetId)}`,
      { method: 'PUT', headers: { 'Content-Type': mimeType }, body: file, signal },
    ),

  // Pipeline Analysis & Events
  startAnalysis: (encounterId: string) =>
    apiClient<StartAnalysisDto>(`/encounters/${encounterId}/analysis`, { method: 'POST' }),
  getAnalysis: (encounterId: string) =>
    apiClient<AnalysisRunDto>(`/encounters/${encounterId}/analysis`),
  getEventStreamUrl: (encounterId: string) =>
    `${API_BASE}/encounters/${encounterId}/events`,

  // Reports & History
  listReports: () =>
    apiClient<ReportListItemDto[]>('/reports'),
  getReportDetails: (id: string) =>
    apiClient<ReportVersionResponseDto>(`/reports/${id}`),
  getReportPdfUrl: (id: string) =>
    `${API_BASE}/reports/${id}/pdf`,
  getPatientHistory: (patientId: string) =>
    apiClient<LongitudinalHistoryItemDto[]>(`/patients/${patientId}/history`),
};

export interface PipelineAgentStepDto {
  id: string;
  name: string;
  description: string;
  status: 'queued' | 'active' | 'completed' | 'failed';
  activeMessage?: string;
  executionTime?: string;
  order: number;
}

export interface AnalysisRunDto {
  run_id: string;
  encounter_id: string;
  status: string;
  progress_percent: number;
  completed_count: number;
  estimated_seconds_remaining: number;
  steps: PipelineAgentStepDto[];
}

export interface StartAnalysisDto {
  run_id: string;
  status: string;
  message: string;
}

export interface ReportListItemDto {
  id: string;
  encounter_id: string;
  patient_name: string;
  mrn: string;
  version: number;
  status: string;
  approved_at: string;
}

export interface ReportVersionResponseDto {
  id: string;
  encounter_id: string;
  patient_id: string;
  version: number;
  status: string;
  approved_by: string;
  approved_at: string;
  checksum_sha256: string;
  clinical_snapshot: Record<string, unknown>;
}

export interface LongitudinalHistoryItemDto {
  encounter_id: string;
  report_id?: string;
  date: string;
  status: string;
  priority: Priority;
  summary: string;
}


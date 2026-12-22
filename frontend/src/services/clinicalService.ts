import { INITIAL_PIPELINE_STEPS } from '../features/pipeline/data/mockPipelineData';
import { INTAKE_MESSAGES, INTAKE_SUMMARY } from './demo/intakeSeeds';
import { MOCK_PATIENT_SIGNOFF, MOCK_PRIMARY_FINDING, MOCK_DIFFERENTIALS, MOCK_FINDINGS_ROWS, MOCK_LONGITUDINAL_HISTORY, MOCK_CARE_PLAN_DIRECTIVES } from '../features/doctor/data/mockSignoffData';
import { MOCK_WORKLIST_PATIENTS } from '../features/worklist/data/mockWorklistData';
import { MOCK_TRACKING_PATIENTS } from '../features/tracking/data/mockTrackingData';
import { MOCK_EHR_PATIENTS } from '../features/doctor/document/data/ehrPatientData';
import { MOCK_APPOINTMENT_SLOTS, MOCK_ROOM_RESOURCES } from '../features/schedule/data/mockScheduleData';
import { PATIENT_DATA, Patient } from './demo/receptionSeeds';
import { PatientIdentity, ReviewDraft, Priority, ServiceError } from '../domain/clinical';
import type { PatientRegistrationFormState } from '../features/reception/types/registration';
import type { AppointmentSlot } from '../features/schedule/types/schedule';
import type { PatientRosterItem } from '../features/tracking/types/tracking';
import type { UrgentCase } from '../features/doctor/types/dashboard';
import type { ChatMessage } from '../features/reception/types/intakeChat';
import type { RegistrationDraftPayloadDto } from './api/endpoints';
import { api } from './api/endpoints';
import type { AppointmentDto, AvailabilitySlotDto, EncounterImageDto, EncounterResultsDto, IntakeDraftDto, IntakeMessageDto, IntakeSummaryDto, LongitudinalHistoryItemDto } from './api/endpoints';
import { API_BASE } from './api/client';
import type { PatientSignoffContext, AIFinding, DifferentialCandidate, FindingsTableRow, LongitudinalEntry } from '../features/doctor/types/signoff';

// The demo adapter remains an explicit preview. HTTP mutations never fall back to it.
export const isDemoAdapter = import.meta.env.DEV && import.meta.env.VITE_DATA_ADAPTER === 'demo';
const isHttpAdapter = !isDemoAdapter;
const identities: PatientIdentity[] = [];
const aliases = new Map<string, string>();
function seed(name: string, mrn: string, age: number, gender: string, oldId?: string) {
  let identity = identities.find(p => p.name === name);
  if (!identity) {
    const suffix = mrn.replace(/^MRN-/i, '');
    identity = { id: `patient-${suffix}`, encounterId: `encounter-${suffix}`, name, mrn, age, gender: gender === 'Female' || gender === 'F' ? 'F' : 'M' };
    identities.push(identity);
  }
  for (const key of [mrn, oldId, identity.id, identity.encounterId]) if (key) aliases.set(key.toLowerCase(), identity.id);
  return identity;
}
if (isDemoAdapter) {
  MOCK_WORKLIST_PATIENTS.forEach(p => seed(p.patientName, p.mrn, p.age, p.gender, p.id));
  MOCK_TRACKING_PATIENTS.forEach(p => seed(p.name, p.mrn, p.age, p.gender, p.id));
  MOCK_EHR_PATIENTS.forEach(p => seed(p.name, p.mrn, p.age, p.gender, p.id));
  PATIENT_DATA.forEach(p => seed(p.name, p.mrn, Number(p.age), p.sex, p.id));
  MOCK_APPOINTMENT_SLOTS.forEach(p => seed(p.patientName, p.mrn, p.age, p.gender));
}
const seededIdentity = (name: string) => identities.find(p => p.name === name)!;
const KEY = 'ocuagent.demo.v1';
interface DemoState {
  reviews: Record<string, ReviewDraft>; registrations: Record<string, PatientRegistrationFormState>;
  patients: PatientIdentity[]; registrationDraft?: PatientRegistrationFormState;
  messages: Record<string, ChatMessage[]>; chatDrafts: Record<string, string>; slots: AppointmentSlot[];
}
const fresh = (): DemoState => ({ reviews: {}, registrations: {}, patients: [], messages: {}, chatDrafts: {}, slots: [] });
function readStoredState(): DemoState {
  if (isHttpAdapter) return fresh();
  const saved = sessionStorage.getItem(KEY);
  if (!saved) return fresh();
  const value = JSON.parse(saved) as DemoState;
  const object = (item: unknown) => item !== null && typeof item === 'object' && !Array.isArray(item);
  if (!object(value) || !object(value.reviews) || !object(value.registrations) || !object(value.messages) || !Array.isArray(value.patients) || !Array.isArray(value.slots)) {
    throw new ServiceError('UNAVAILABLE', 'This session could not be restored. Open a fresh browser tab.');
  }
  return { ...fresh(), ...value };
}
let state = fresh();
try { state = readStoredState(); } catch { /* initialize exposes an unavailable state before records render. */ }
let revision = 0;
let httpPatients: PatientIdentity[] = [];
let httpTracking: PatientRosterItem[] = [];
const httpRegistrations: Record<string, PatientRegistrationFormState> = {};
let httpRegistrationDraft: PatientRegistrationFormState | undefined;
let httpRegistrationDraftId: string | undefined;
let httpRegistrationDraftVersion: number | undefined;
const httpIntakeMessages: Record<string, ChatMessage[]> = {};
const httpIntakeDrafts: Record<string, IntakeDraftDto> = {};
const httpIntakeSummaries: Record<string, IntakeSummaryDto | undefined> = {};
const httpIntakeSummaryUnavailable = new Set<string>();
let httpWorklist: import('../features/worklist/types/worklist').WorklistPatientItem[] = [];
let httpSchedule: AppointmentSlot[] = [];
let httpReviews: Record<string, ReviewDraft> = {};
interface ReviewDetails {
  patient: PatientSignoffContext;
  primary: AIFinding;
  differentials: DifferentialCandidate[];
  findings: FindingsTableRow[];
  history: LongitudinalEntry[];
}
let httpReviewDetails: Record<string, ReviewDetails> = {};
const listeners = new Set<() => void>();
function commit(next: DemoState) {
  try { sessionStorage.setItem(KEY, JSON.stringify(next)); } catch { throw new ServiceError('UNAVAILABLE', 'Browser storage is unavailable. Nothing was saved.'); }
  state = next; revision++; listeners.forEach(fn => fn());
}
function commitRemote(next: DemoState) {
  state = next;
  revision++;
  listeners.forEach(fn => fn());
}
function mapIntakeMessage(item: IntakeMessageDto): ChatMessage {
  return {
    id: item.id,
    sender: item.role === 'assistant' ? 'ai' : item.role === 'system' ? 'system' : 'patient',
    text: item.text,
    timestamp: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    avatarText: item.role === 'user' ? 'PT' : undefined,
  };
}
function registrationPayload(form: PatientRegistrationFormState): RegistrationDraftPayloadDto {
  return {
    name: form.fullName,
    age: form.age ? Number(form.age) : undefined,
    gender: form.gender === 'Female' ? 'F' : form.gender === 'Male' ? 'M' : 'Other',
    phone: form.phone,
    referring_physician: form.referringPhysician,
    symptoms_description: form.symptomsDescription,
    duration: form.duration,
    eye_affected: form.eyeAffected,
    diabetes_status: form.diabetesStatus,
    blood_pressure: form.bloodPressure,
    eye_history: form.eyeHistory,
  };
}
function formFromRegistrationPayload(payload: RegistrationDraftPayloadDto): PatientRegistrationFormState {
  return {
    fullName: payload.name ?? '',
    age: payload.age === undefined || payload.age === null ? '' : String(payload.age),
    gender: payload.gender === 'F' ? 'Female' : payload.gender === 'M' ? 'Male' : 'Other',
    phone: payload.phone ?? '',
    referringPhysician: payload.referring_physician ?? '',
    symptomsDescription: payload.symptoms_description ?? '',
    duration: payload.duration ?? '',
    eyeAffected: payload.eye_affected === 'OD' || payload.eye_affected === 'OS' || payload.eye_affected === 'OU' ? payload.eye_affected : 'OU',
    diabetesStatus: payload.diabetes_status ?? '',
    bloodPressure: payload.blood_pressure ?? '',
    eyeHistory: payload.eye_history ?? '',
  };
}
function decodeIntakeDraft(raw: string): { notes: string; registration?: PatientRegistrationFormState } {
  try {
    const value = JSON.parse(raw) as { registration?: Record<string, string>; notes?: string };
    if (value && typeof value === 'object' && value.registration) {
      const data = value.registration;
      return {
        notes: typeof value.notes === 'string' ? value.notes : '',
        registration: {
          fullName: data.full_name ?? '', age: data.age ?? '', gender: data.gender === 'F' ? 'Female' : data.gender === 'M' ? 'Male' : 'Other',
          phone: data.phone ?? '', referringPhysician: data.referring_physician ?? '', symptomsDescription: data.symptoms_description ?? '',
          duration: data.duration ?? '', eyeAffected: (data.eye_affected as PatientRegistrationFormState['eyeAffected']) ?? 'OU',
          diabetesStatus: data.diabetes_status ?? '', bloodPressure: data.blood_pressure ?? '', eyeHistory: data.eye_history ?? '',
        },
      };
    }
  } catch { /* Existing free-text intake drafts remain readable. */ }
  return { notes: raw };
}
function online() {
  if (!navigator.onLine) throw new ServiceError('OFFLINE', 'You are offline. Reconnect and retry. No action was submitted.');
  if (isHttpAdapter) return;
  try { state = readStoredState(); } catch { throw new ServiceError('UNAVAILABLE', 'This session could not be restored. Nothing was saved. Open a fresh browser tab.'); }
}
function identity(ref: string): PatientIdentity {
  const key = ref.toLowerCase();
  const candidates = isHttpAdapter ? [...httpPatients, ...identities] : [...state.patients, ...identities];
  const exactEncounter = candidates.find(p => p.encounterId.toLowerCase() === key);
  if (exactEncounter) return exactEncounter;
  const id = aliases.get(key) ?? ref;
  const p = candidates.find(p => [p.id, p.mrn].some(k => k.toLowerCase() === id.toLowerCase()));
  if (!p) throw new ServiceError('NOT_FOUND', 'This patient or encounter does not exist. Return to the directory.');
  return p;
}
function cacheHttpIdentities(
  patients: PatientIdentity[],
  encounters: Array<{ id: string; mrn: string }>,
) {
  const encounterIdentities = encounters.flatMap(encounter => {
    const patient = patients.find(item => item.mrn.toLowerCase() === encounter.mrn.toLowerCase());
    return patient ? [{ ...patient, encounterId: encounter.id }] : [];
  });
  identities.splice(0, identities.length, ...patients, ...encounterIdentities);
  aliases.clear();
  for (const patient of patients) {
    for (const key of [patient.id, patient.encounterId, patient.mrn]) aliases.set(key.toLowerCase(), patient.id);
  }
  for (const encounter of encounterIdentities) aliases.set(encounter.encounterId.toLowerCase(), encounter.id);
}
function review(ref: string): ReviewDraft {
  const p = identity(ref);
  if (isHttpAdapter) {
    const current = httpReviews[p.encounterId];
    if (!current) throw new ServiceError('UNAVAILABLE', 'The server review draft has not been loaded for this encounter.');
    return current;
  }
  const w = MOCK_WORKLIST_PATIENTS.find(w => w.mrn === p.mrn);
  return state.reviews[p.encounterId] ?? { notes: '', directives: p.mrn === 'MRN-8841' ? MOCK_CARE_PLAN_DIRECTIVES : [], priority: w?.priority ?? 'ROUTINE', version: 1, status: w ? 'awaiting_review' : 'draft' };
}
function buildHttpReviewDetails(
  person: PatientIdentity,
  status: ReviewDraft['status'],
  results: EncounterResultsDto,
  history: LongitudinalHistoryItemDto[],
  images: EncounterImageDto[]
): ReviewDetails {
  const imaging = results.imaging ?? [];
  const probabilities = imaging.flatMap(image => image.dr_probabilities ?? []);
  const maxProbability = probabilities.length ? Math.max(...probabilities) : undefined;
  const laterality = imaging[0]?.eye ?? 'OU';
  const apiUrl = (path: string) => new URL(path, new URL(API_BASE, window.location.origin)).toString();
  const sourceImageId = imaging[0]?.image_id ?? images.find(image => image.status === 'valid')?.id;
  const findings: FindingsTableRow[] = [];
  if (results.not_analysed || imaging.length === 0) {
    findings.push({ label: 'Retinal model output', value: 'No retinal model result has been recorded for this encounter.' });
  }
  imaging.forEach(image => {
    if (image.dr_grade !== undefined) findings.push({ label: `${image.eye ?? 'Unknown eye'} DR classifier output`, value: `Grade ${image.dr_grade}. This model output is not a clinician-confirmed diagnosis.` });
    if (image.glaucoma_probability !== undefined) findings.push({ label: `${image.eye ?? 'Unknown eye'} glaucoma classifier output`, value: `${(image.glaucoma_probability * 100).toFixed(1)}% model probability; not calibrated clinical certainty.` });
    if (image.odir_probabilities) {
      Object.entries(image.odir_probabilities).forEach(([label, probability]) => findings.push({
        label: `${image.eye ?? 'Unknown eye'} ${label} model output`,
        value: `${(probability * 100).toFixed(1)}% model probability; not a diagnosis.`,
      }));
    }
    if (image.overlay_url) findings.push({ label: `${image.eye ?? 'Unknown eye'} attention overlay`, value: 'An authenticated Grad-CAM overlay is available.' });
  });
  Object.entries(results.measurements ?? {}).forEach(([key, value]) => {
    if (value !== null && value !== undefined && String(value).trim()) findings.push({ label: key.replace(/_/g, ' '), value: String(value) });
  });
  const eyeLabel = laterality === 'OD' ? 'Right Eye (OD)' : laterality === 'OS' ? 'Left Eye (OS)' : 'Both eyes (OU)';
  const primary: AIFinding = {
    diagnosisTitle: imaging.length
      ? imaging.map(image => `${image.eye ?? 'Eye'}: DR classifier ${image.dr_grade === undefined ? 'result unavailable' : `grade ${image.dr_grade}`}`).join(' · ')
      : 'No retinal model result recorded',
    confidenceScore: maxProbability === undefined ? 0 : Math.round(maxProbability * 100),
    confidenceLabel: maxProbability === undefined ? 'No model probability recorded' : `${(maxProbability * 100).toFixed(1)}% model probability · not calibrated`,
    laterality,
    lateralityLabel: eyeLabel,
    tags: [],
    thumbnailUrl: sourceImageId ? apiUrl(`/api/v1/images/${sourceImageId}/content`) : '',
    overlayUrl: imaging[0]?.overlay_url ? apiUrl(imaging[0].overlay_url) : undefined,
    rationaleBullets: imaging.length
      ? ['Classifier outputs are decision support only and do not establish a diagnosis.', 'The configured model does not provide lesion counts or ETDRS measurements.', 'A Grad-CAM overlay visualizes model attention and is not a lesion segmentation.']
      : ['No model inference result is available for this encounter.'],
    hardExudatesStatus: 'Not measured by the configured classifier.',
    etdrsScaleRef: 'No lesion-level segmentation result is available.',
  };
  const patient: PatientSignoffContext = {
    name: person.name, age: person.age, gender: person.gender, mrn: person.mrn,
    dob: 'Not recorded', chiefComplaint: 'Not recorded',
    systemicHistory: String(results.measurements?.systemic_history ?? 'Not recorded'),
    encounterId: person.encounterId, examDate: 'Not recorded',
    status: status === 'approved' ? 'Signed & Finalized' : status === 'rejected' ? 'Rejected' : 'Awaiting Physician Signoff',
  };
  const timeline: LongitudinalEntry[] = history.map(item => ({
    id: item.encounter_id,
    dateLabel: new Date(item.date).toLocaleDateString(),
    description: item.summary,
    badgeLabel: item.status.replace(/_/g, ' '),
    badgeVariant: item.status === 'approved' ? 'emerald' : item.priority === 'URGENT' ? 'rose' : item.priority === 'MODERATE' ? 'amber' : 'slate',
  }));
  return { patient, primary, differentials: [], findings, history: timeline };
}

function buildHttpSchedule(appointments: AppointmentDto[], availability: AvailabilitySlotDto[], patients: PatientIdentity[]): AppointmentSlot[] {
  const formatTime = (value: string) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const appointmentRows: AppointmentSlot[] = appointments.filter(item => item.status !== 'cancelled').map(item => {
    const person = patients.find(patient => patient.id === item.patient_id);
    const status: AppointmentSlot['status'] = item.status === 'requested' ? 'Requested'
      : item.status === 'cancelled' ? 'Cancelled'
      : item.status === 'completed' ? 'Done' : 'Upcoming';
    return {
      id: item.id,
      timeStart: formatTime(item.start_time),
      timeEnd: formatTime(item.end_time),
      startsAt: item.start_time,
      endsAt: item.end_time,
      patientName: person?.name ?? item.patient_name,
      age: person?.age ?? item.age,
      gender: person?.gender ?? item.gender,
      mrn: person?.mrn ?? item.mrn,
      reason: 'Clinic appointment',
      locationDetails: item.resource,
      status,
      statusBadgeText: item.status === 'requested' ? 'Patient booking request' : item.status,
      primaryAction: { label: item.status === 'requested' ? 'Confirm booking' : 'Open review', variant: item.status === 'requested' ? 'teal' : 'outline' },
      version: item.version,
    };
  });
  const availableRows: AppointmentSlot[] = availability.filter(item => !item.appointment_id).map(item => ({
    id: item.slot_id,
    timeStart: formatTime(item.start_time),
    timeEnd: formatTime(item.end_time),
    startsAt: item.start_time,
    endsAt: item.end_time,
    patientName: 'Available slot',
    age: 0,
    gender: 'Other',
    mrn: '',
    reason: 'Published appointment availability',
    locationDetails: item.resource,
    status: 'Available',
    statusBadgeText: 'Open for patient booking',
    primaryAction: { label: 'Available', variant: 'outline' },
  }));
  return [...appointmentRows, ...availableRows].sort((a, b) => (a.startsAt ?? '').localeCompare(b.startsAt ?? ''));
}

function buildHttpTracking(patient: PatientIdentity, history: LongitudinalHistoryItemDto[]): PatientRosterItem {
  const encounters = history.map(item => ({
    id: item.encounter_id,
    date: new Date(item.date).toLocaleDateString(),
    time: 'Time not recorded',
    examTitle: item.report_id ? 'Clinician-approved report' : 'Clinical encounter',
    examSubtitle: item.status.replace(/_/g, ' '),
    clinicianName: 'Signing clinician not recorded',
    clinicianRole: 'Clinical team',
    findingTitle: item.report_id ? 'Approved report available' : 'No approved report for this encounter',
    findingDetails: item.summary,
    priority: item.priority === 'URGENT' ? 'Urgent' as const : item.priority === 'MODERATE' ? 'Moderate' as const : 'Routine' as const,
  }));
  const latest = history[0];
  return {
    id: patient.id,
    name: patient.name,
    age: patient.age,
    gender: patient.gender === 'F' ? 'Female' : patient.gender === 'M' ? 'Male' : 'Other',
    mrn: patient.mrn,
    dob: 'Not recorded',
    phone: '',
    condition: 'Systemic history not recorded in this portal',
    lastHbA1c: 'Not recorded',
    bloodPressure: 'Not recorded',
    allergies: 'Not recorded',
    smokerStatus: 'Not recorded',
    lastExamDate: latest ? new Date(latest.date).toLocaleDateString() : 'No encounter recorded',
    currentDiagnosis: latest?.report_id ? 'Approved clinical report on file' : 'No approved report on file',
    trendText: history.length > 1 ? 'Historical reports available' : 'Insufficient longitudinal data',
    trendType: 'monitoring',
    category: 'routine',
    isRapidFlagged: false,
    progressionPoints: [],
    encounters,
    progressionVelocity: 'Not calculated',
    glycemicDelta: 'Not recorded',
    visualAcuityTrend: 'Not recorded',
  };
}

async function refreshHttpSchedule() {
  const [appointments, availability] = await Promise.all([api.listAppointments(), api.listAvailabilitySlots()]);
  httpSchedule = buildHttpSchedule(appointments, availability, httpPatients);
}
export const clinicalService = {
  isDemoMode: () => isDemoAdapter,
  subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; },
  getRevision: () => revision,
  async initialize() {
    online();
    if (isHttpAdapter) {
      const authenticated = await api.getSession();
      const [patients, worklist, appointments, availability] = await Promise.all([
        api.listPatients(), api.getWorklist(), api.listAppointments(), api.listAvailabilitySlots(),
      ]);
      httpReviews = Object.fromEntries(await Promise.all(
        worklist.map(async row => [row.id, await api.getReviewDraft(row.id)] as const)
      ));
      httpReviewDetails = Object.fromEntries(await Promise.all(worklist.map(async row => {
        const person = patients.find(candidate => candidate.mrn === row.mrn);
        const [results, history, images] = await Promise.all([
          api.getEncounterResults(row.id),
          person ? api.getPatientHistory(person.id) : Promise.resolve([]),
          api.getEncounterImages(row.id),
        ]);
        return [row.id, buildHttpReviewDetails(
          person ? { ...person, encounterId: row.id } : {
            id: '', encounterId: row.id, mrn: row.mrn, name: row.patient_name,
            age: row.age, gender: row.gender,
          },
          httpReviews[row.id]?.status ?? row.status,
          results,
          history,
          images,
        )] as const;
      })));
      const expectedRole = authenticated.role === 'RECEPTION' ? 'reception' : 'ophthalmologist';
      const stored = JSON.parse(sessionStorage.getItem('ocuagent_user_session') ?? localStorage.getItem('ocuagent_user_session') ?? 'null');
      if (!stored || stored.role !== expectedRole || stored.staffId !== authenticated.email) {
        throw new ServiceError('UNAUTHORIZED', 'Your staff session is invalid or expired. Sign in again.');
      }
      httpPatients = patients;
      httpSchedule = buildHttpSchedule(appointments, availability, patients);
      httpWorklist = worklist.map(row => ({
        id: row.id,
        priority: row.priority,
        patientName: row.patient_name,
        age: row.age,
        gender: row.gender,
        mrn: row.mrn,
        nhsNumber: '',
        presentingComplaint: 'Not recorded',
        disease: 'Awaiting clinician review',
        aiAssessment: 'No model result recorded',
        aiConfidence: 0,
        keyBiomarker: 'Not recorded',
        queueTime: `${row.wait_minutes} min`,
        slaRemaining: 'Policy pending',
        slaMinutesRemaining: undefined,
        slaStatus: 'ok',
        slaTarget: 'Clinical timing policy pending review',
        slaAtRisk: false,
        isSignedOff: row.status === 'approved',
        isClosed: row.status === 'approved' || row.status === 'rejected',
        reviewStatus: row.status,
      }));
      cacheHttpIdentities(patients, httpWorklist);
      revision++;
      listeners.forEach(listener => listener());
      return;
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  },
  getPatient: identity,
  findPatient(ref: string) { try { return identity(ref); } catch { return undefined; } },
  listPatients: () => isHttpAdapter ? [...httpPatients] : [...identities, ...state.patients],
  getReview: review,
  getPipelineSteps: () => INITIAL_PIPELINE_STEPS.map(step => ({ ...step, status: 'queued' as const, description: 'Awaiting analysis', executionTime: undefined, activeMessage: undefined })),
  getReviewDetails(ref: string) {
    if (isHttpAdapter) {
      const p = identity(ref);
      const current = httpReviewDetails[p.encounterId];
      if (!current) throw new ServiceError('UNAVAILABLE', 'Review evidence has not been loaded from the backend for this encounter. Refresh the worklist.');
      return current;
    }
    const own = ref ? identity(ref).mrn === 'MRN-8841' : false;
    const state = ref ? review(ref).status : 'draft';
    const patientStatus: PatientSignoffContext['status'] = state === 'approved'
      ? 'Signed & Finalized'
      : state === 'rejected'
        ? 'Rejected'
        : state === 'draft'
          ? 'Under Revision'
          : 'Awaiting Physician Signoff';
    return { patient: { ...MOCK_PATIENT_SIGNOFF, status: patientStatus }, primary: MOCK_PRIMARY_FINDING,
      differentials: own ? MOCK_DIFFERENTIALS : [], findings: own ? MOCK_FINDINGS_ROWS : [],
      history: own ? MOCK_LONGITUDINAL_HISTORY : [] };
  },
  listWorklist() {
    if (isHttpAdapter) return [...httpWorklist];
    return MOCK_WORKLIST_PATIENTS.map(w => {
      const p = seededIdentity(w.patientName); const r = review(p.id);
      return { ...w, id: p.encounterId, patientName: p.name, mrn: p.mrn, age: p.age, gender: p.gender, priority: r.priority,
        reviewStatus: r.status, isSignedOff: r.status === 'approved', isClosed: r.status === 'approved' || r.status === 'rejected', slaRemaining: 'Policy pending', slaMinutesRemaining: undefined, slaStatus: 'ok' as const, slaTarget: 'Clinical timing policy pending review', slaAtRisk: false };
    });
  },
  listTracking() {
    if (isHttpAdapter) return [...httpTracking];
    return MOCK_TRACKING_PATIENTS.map(row => { const p = seededIdentity(row.name); return { ...row, ...p, gender: p.gender === 'F' ? 'Female' as const : 'Male' as const }; });
  },
  async loadTracking() {
    online();
    if (!isHttpAdapter) return;
    const patients = await api.listPatients(undefined, 500);
    const histories = await Promise.all(patients.map(patient => api.getPatientHistory(patient.id)));
    httpPatients = patients;
    httpTracking = patients.map((patient, index) => buildHttpTracking(patient, histories[index]));
    cacheHttpIdentities(patients, httpWorklist);
    revision++; listeners.forEach(listener => listener());
  },
  listDocuments() {
    if (isHttpAdapter) throw new ServiceError('UNAVAILABLE', 'Approved report details are not yet connected to the backend.');
    return MOCK_EHR_PATIENTS.map(row => { const p = seededIdentity(row.name); return { ...row, ...p, id: `report-${p.id}` }; });
  },
  getDocument(ref: string) { const p = identity(ref); const doc = this.listDocuments().find(d => d.mrn === p.mrn); if (!doc) throw new ServiceError('NOT_FOUND', 'No report is available for this patient.'); return doc; },
  listReception(): Patient[] {
    if (isHttpAdapter) return httpPatients.map(p => ({
      id: p.id, mrn: p.mrn, name: p.name,
      initials: p.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase(),
      avatarBg: 'bg-slate-100', avatarBorder: 'border-slate-200', avatarText: 'text-slate-800',
      age: String(p.age), sex: p.gender, phone: '', lastVisit: 'Encounter available',
      lastVisitBadge: 'Recorded', lastVisitBadgeClass: 'text-slate-700',
      condition: 'Open encounter for recorded clinical details', conditionClass: 'text-slate-700', tags: [],
    }));
    const updatedById = new Map(state.patients.map(p => [p.id, p]));
    const base = PATIENT_DATA.map(row => {
      const seeded = seededIdentity(row.name);
      const p = updatedById.get(seeded.id) ?? seeded;
      return { ...row, id: p.id, name: p.name, mrn: p.mrn, age: String(p.age), sex: p.gender };
    });
    const baseIds = new Set(base.map(row => row.id));
    const additional = state.patients.filter(p => !baseIds.has(p.id)).map(p => ({
      id: p.id, mrn: p.mrn, name: p.name, age: String(p.age), sex: p.gender,
      phone: state.registrations[p.id]?.phone ?? '',
      initials: p.name.split(' ').map(s => s[0]).join('').slice(0, 2),
      avatarBg: 'bg-teal-50', avatarBorder: 'border-teal-200', avatarText: 'text-teal-800',
      lastVisit: 'New registration', lastVisitBadge: 'Draft', lastVisitBadgeClass: 'text-slate-600',
      condition: state.registrations[p.id]?.symptomsDescription ?? 'Not recorded', conditionClass: 'text-slate-700', tags: [],
    }));
    return [...base, ...additional];
  },
  listSchedule() {
    if (isHttpAdapter) return [...httpSchedule];
    return [...MOCK_APPOINTMENT_SLOTS.map(row => {
      const p = seededIdentity(row.patientName);
      const assessment = MOCK_WORKLIST_PATIENTS.find(item => item.mrn === p.mrn);
      return { ...row, patientName: p.name, mrn: p.mrn, age: p.age, gender: p.gender,
        aiFlag: row.aiFlag && assessment ? `${assessment.aiConfidence}%` : row.aiFlag };
    }), ...state.slots];
  },
  getRoomResources: () => isHttpAdapter ? [] : MOCK_ROOM_RESOURCES,
  listUrgent(): UrgentCase[] { return this.listWorklist().filter(w => w.priority === 'URGENT' && !w.isClosed).map(w => ({ id: w.id, mrn: w.mrn, patientName: w.patientName, age: w.age, gender: w.gender, aiDiagnosis: w.aiAssessment, severityGrade: w.disease, laterality: w.eye ?? 'OU', lateralityLabel: w.eye ?? 'OU', scannedTimeAgo: w.queueTime, scanTimestamp: 'Recorded scan', triggerReason: w.keyBiomarker, thumbnailUrl: w.thumbnailUrl ?? '', urgencyLevel: 'URGENT', category: w.disease === 'Glaucoma' ? 'glaucoma' : w.disease === 'Diabetic Retinopathy' ? 'diabetic_retinopathy' : w.disease === 'Macular Degeneration' ? 'amd' : 'other' })); },
  getRegistration(ref: string) {
    const patient = identity(ref);
    return isHttpAdapter ? httpRegistrations[patient.id] : state.registrations[patient.id];
  },
  getRegistrationDraft() { return isHttpAdapter ? httpRegistrationDraft : state.registrationDraft; },
  async loadRegistrationDraft() {
    online();
    if (!isHttpAdapter) return;
    const key = 'ocuagent.registration_draft_id';
    let id: string | null;
    try { id = sessionStorage.getItem(key); } catch { throw new ServiceError('UNAVAILABLE', 'Browser session storage is unavailable.'); }
    if (!id) return;
    const saved = await api.getRegistrationDraft(id);
    httpRegistrationDraftId = saved.id;
    httpRegistrationDraftVersion = saved.version;
    httpRegistrationDraft = formFromRegistrationPayload(saved.payload);
    commitRemote({ ...state, registrationDraft: { ...httpRegistrationDraft } });
  },
  async saveRegistrationDraft(form: PatientRegistrationFormState) {
    online();
    if (isHttpAdapter) {
      const key = 'ocuagent.registration_draft_id';
      let id = httpRegistrationDraftId;
      if (!id) {
        try { id = sessionStorage.getItem(key) ?? undefined; } catch { throw new ServiceError('UNAVAILABLE', 'Browser session storage is unavailable.'); }
      }
      let saved;
      if (id) {
        if (!httpRegistrationDraftVersion) {
          const current = await api.getRegistrationDraft(id);
          httpRegistrationDraftVersion = current.version;
        }
        saved = await api.updateRegistrationDraft(id, httpRegistrationDraftVersion, registrationPayload(form));
      } else {
        saved = await api.createRegistrationDraft(registrationPayload(form));
      }
      httpRegistrationDraftId = saved.id;
      httpRegistrationDraftVersion = saved.version;
      httpRegistrationDraft = { ...form };
      try { sessionStorage.setItem(key, saved.id); } catch { throw new ServiceError('UNAVAILABLE', 'The server saved the draft, but this tab could not retain its reference.'); }
      commitRemote({ ...state, registrationDraft: { ...form } });
      return;
    }
    commit({ ...state, registrationDraft: { ...form } });
  },
  async registerPatient(form: PatientRegistrationFormState): Promise<PatientIdentity> {
    online();
    const suffix = crypto.randomUUID();
    let p: PatientIdentity = {
      id: `patient-${suffix}`,
      encounterId: `encounter-${suffix}`,
      mrn: `MRN-${suffix.slice(0, 8).toUpperCase()}`,
      name: form.fullName.trim(),
      age: Number(form.age),
      gender: form.gender === 'Female' ? 'F' : form.gender === 'Male' ? 'M' : 'Other',
    };

    if (isHttpAdapter) {
      let draftId = httpRegistrationDraftId;
      if (!draftId) {
        try { draftId = sessionStorage.getItem('ocuagent.registration_draft_id') ?? undefined; } catch { /* Registration can proceed without an optional draft reference. */ }
      }
      const resp = await api.createRegistration({
        name: p.name,
        age: p.age,
        gender: p.gender,
        mrn: p.mrn,
        phone: form.phone,
        draft_id: draftId,
        registration_data: {
          referring_physician: form.referringPhysician,
          symptoms_description: form.symptomsDescription,
          duration: form.duration,
          eye_affected: form.eyeAffected,
          diabetes_status: form.diabetesStatus,
          blood_pressure: form.bloodPressure,
          eye_history: form.eyeHistory,
        },
      });
      p = resp.identity;
      httpRegistrations[p.id] = { ...form };
      httpRegistrationDraft = undefined;
      httpRegistrationDraftId = undefined;
      httpRegistrationDraftVersion = undefined;
      try { sessionStorage.removeItem('ocuagent.registration_draft_id'); } catch { /* Registration already succeeded. */ }
    }

    if (isHttpAdapter) {
      httpPatients = [...httpPatients.filter(patient => patient.id !== p.id), p];
      for (const key of [p.id, p.encounterId, p.mrn]) aliases.set(key.toLowerCase(), p.id);
    }

    (isHttpAdapter ? commitRemote : commit)({
      ...state,
      patients: [...state.patients, p],
      registrations: { ...state.registrations, [p.id]: { ...form } },
      registrationDraft: undefined,
    });
    return p;
  },
  async createRepeatEncounter(ref: string): Promise<PatientIdentity> {
    online();
    const patient = identity(ref);
    if (isHttpAdapter) {
      const response = await api.createPatientEncounter(patient.id);
      if (response.patient_id.toLowerCase() !== patient.id.toLowerCase()) {
        throw new ServiceError('UNAVAILABLE', 'The server returned a different patient for this encounter. Refresh the directory before continuing.');
      }
      const next: PatientIdentity = { ...patient, encounterId: response.encounter_id };
      httpPatients = [next, ...httpPatients.filter(item => item.id !== next.id)];
      identities.unshift(next);
      for (const key of [next.id, next.encounterId, next.mrn]) aliases.set(key.toLowerCase(), next.id);
      httpReviews[next.encounterId] = { notes: '', directives: [], priority: 'ROUTINE', version: 1, status: 'draft' };
      commitRemote({
        ...state,
        patients: [...state.patients.filter(item => item.id !== next.id), next],
        reviews: { ...state.reviews, [next.encounterId]: httpReviews[next.encounterId] },
      });
      return next;
    }

    const next: PatientIdentity = { ...patient, encounterId: `encounter-${crypto.randomUUID()}` };
    commit({ ...state, patients: [...state.patients.filter(item => item.id !== next.id), next] });
    return next;
  },
  async saveReview(
    ref: string,
    notes: string,
    priority: Priority,
    expectedVersion: number,
    status?: ReviewDraft['status'],
    directives: ReviewDraft['directives'] = review(ref).directives,
    reason?: string
  ) {
    online();
    const p = identity(ref);
    const old = review(ref);
    if (old.version !== expectedVersion)
      throw new ServiceError('CONFLICT', 'This review changed. Reload the latest version before saving.');
    if (old.status === 'approved' || old.status === 'rejected')
      throw new ServiceError('CONFLICT', 'This review is closed. Return to the queue.');

    if (isHttpAdapter) {
      const response = status === 'approved'
        ? await api.approveEncounter(p.encounterId, expectedVersion, notes, priority, directives, reason)
        : status === 'rejected'
          ? await api.rejectEncounter(p.encounterId, expectedVersion, reason ?? '')
          : await api.updateReviewDraft(p.encounterId, expectedVersion, notes, priority, directives, reason);
      const next: ReviewDraft = {
        notes: response.notes,
        directives: response.directives,
        priority: response.priority,
        version: response.version,
        status: response.status,
      };
      httpWorklist = httpWorklist.map(item => item.id !== p.encounterId ? item : {
        ...item,
        priority: next.priority,
        reviewStatus: next.status,
        isSignedOff: next.status === 'approved',
        isClosed: next.status === 'approved' || next.status === 'rejected',
      });
      const evidence = httpReviewDetails[p.encounterId];
      if (evidence) {
        httpReviewDetails[p.encounterId] = {
          ...evidence,
          patient: { ...evidence.patient, status: next.status === 'approved' ? 'Signed & Finalized' : next.status === 'rejected' ? 'Rejected' : 'Awaiting Physician Signoff' },
        };
      }
      httpReviews[p.encounterId] = next;
      commitRemote({ ...state, reviews: { ...state.reviews, [p.encounterId]: next } });
      return next;
    }

    const next = {
      notes,
      directives,
      priority,
      version: old.version + 1,
      status: status ?? old.status,
    };
    commit({ ...state, reviews: { ...state.reviews, [p.encounterId]: next } });
    return next;
  },
  getMessages(ref: string) {
    const patient = identity(ref);
    return isHttpAdapter ? [...(httpIntakeMessages[patient.encounterId] ?? [])] : state.messages[patient.encounterId] ?? (patient.mrn === 'MRN-8841' ? INTAKE_MESSAGES : []);
  },
  getIntakeSummary(ref: string) {
    const patient = identity(ref);
    if (isHttpAdapter) {
      const summary = httpIntakeSummaries[patient.encounterId];
      return {
        primarySymptom: summary?.chief_complaint || 'Not recorded',
        progression: summary?.onset || 'Not recorded',
        nightVision: 'Not extracted',
        riskClass: 'Awaiting clinician review',
        unavailable: httpIntakeSummaryUnavailable.has(patient.encounterId),
      };
    }
    if (patient.mrn === 'MRN-8841') return { ...INTAKE_SUMMARY, unavailable: false };
    const registration = state.registrations[patient.id];
    return { primarySymptom: registration?.symptomsDescription || 'Not recorded', progression: registration?.duration || 'Not recorded', nightVision: 'Not recorded', riskClass: 'Awaiting assessment', unavailable: false };
  },
  getIntakeDraft(ref: string) {
    const patient = identity(ref);
    return isHttpAdapter ? decodeIntakeDraft(httpIntakeDrafts[patient.encounterId]?.text ?? '').notes : state.chatDrafts[patient.encounterId] ?? '';
  },
  async loadIntake(ref: string) {
    online();
    const patient = identity(ref);
    if (!isHttpAdapter) return;
    const [messages, draft] = await Promise.all([
      api.getIntakeMessages(patient.encounterId),
      api.getIntakeDraft(patient.encounterId),
    ]);
    httpIntakeMessages[patient.encounterId] = messages.map(mapIntakeMessage);
    httpIntakeDrafts[patient.encounterId] = draft;
    httpIntakeSummaryUnavailable.delete(patient.encounterId);
    const decodedDraft = decodeIntakeDraft(draft.text);
    if (decodedDraft.registration) {
      httpRegistrations[patient.id] = {
        ...decodedDraft.registration,
        fullName: patient.name,
        age: String(patient.age),
        gender: patient.gender === 'F' ? 'Female' : patient.gender === 'M' ? 'Male' : 'Other',
      };
    }
    commitRemote({
      ...state,
      messages: { ...state.messages, [patient.encounterId]: httpIntakeMessages[patient.encounterId] },
      chatDrafts: { ...state.chatDrafts, [patient.encounterId]: decodedDraft.notes },
    });
    void api.getIntakeSummary(patient.encounterId).then(summary => {
      httpIntakeSummaries[patient.encounterId] = summary;
      httpIntakeSummaryUnavailable.delete(patient.encounterId);
      revision++; listeners.forEach(listener => listener());
    }).catch(() => {
      httpIntakeSummaries[patient.encounterId] = undefined;
      httpIntakeSummaryUnavailable.add(patient.encounterId);
      revision++; listeners.forEach(listener => listener());
    });
  },
  async saveIntakeDraft(ref: string, draft: string) {
    online();
    const p = identity(ref);
    if (isHttpAdapter) {
      let current = httpIntakeDrafts[p.encounterId];
      if (!current) { await this.loadIntake(ref); current = httpIntakeDrafts[p.encounterId]; }
      if (!current) throw new ServiceError('UNAVAILABLE', 'The intake draft version could not be loaded. Reload this encounter before saving.');
      const registration = httpRegistrations[p.id];
      const storedText = registration ? JSON.stringify({ version: 1, registration: {
        full_name: registration.fullName, age: registration.age,
        gender: registration.gender === 'Female' ? 'F' : registration.gender === 'Male' ? 'M' : 'Other',
        phone: registration.phone, referring_physician: registration.referringPhysician,
        symptoms_description: registration.symptomsDescription, duration: registration.duration,
        eye_affected: registration.eyeAffected, diabetes_status: registration.diabetesStatus,
        blood_pressure: registration.bloodPressure, eye_history: registration.eyeHistory,
      }, notes: draft }) : draft;
      const saved = await api.saveIntakeDraft(p.encounterId, current.version, storedText);
      httpIntakeDrafts[p.encounterId] = saved;
      commitRemote({ ...state, chatDrafts: { ...state.chatDrafts, [p.encounterId]: draft } });
      return;
    }
    commit({ ...state, chatDrafts: { ...state.chatDrafts, [p.encounterId]: draft } });
  },
  async saveMessages(ref: string, messages: ChatMessage[]) {
    online();
    const p = identity(ref);
    if (isHttpAdapter) {
      if (!httpIntakeMessages[p.encounterId]) await this.loadIntake(ref);
      const lastMsg = messages[messages.length - 1];
      if (lastMsg && lastMsg.sender === 'patient') {
        const saved = await api.createIntakeMessage(p.encounterId, lastMsg.text);
        httpIntakeMessages[p.encounterId] = [...(httpIntakeMessages[p.encounterId] ?? []), mapIntakeMessage(saved)];
        commitRemote({
          ...state,
          messages: { ...state.messages, [p.encounterId]: httpIntakeMessages[p.encounterId] },
          chatDrafts: { ...state.chatDrafts, [p.encounterId]: '' },
        });
        return;
      }
      return;
    }
    commit({ ...state, messages: { ...state.messages, [p.encounterId]: messages }, chatDrafts: { ...state.chatDrafts, [p.encounterId]: '' } });
  },
  async addSlot(slot: AppointmentSlot) {
    online();
    const patient = identity(slot.mrn);
    const minutes = (text: string) => {
      const match = text.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
      if (!match || +match[2] > 59 || (match[3] ? +match[1] < 1 || +match[1] > 12 : +match[1] > 23)) return NaN;
      return (match[3] ? +match[1] % 12 + (match[3].toUpperCase() === 'PM' ? 12 : 0) : +match[1]) * 60 + +match[2];
    };
    const start = minutes(slot.timeStart); const end = minutes(slot.timeEnd);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) throw new ServiceError('VALIDATION', 'Enter a valid start and later end time.');
    if (this.listSchedule().some(s => start < minutes(s.timeEnd) && end > minutes(s.timeStart))) throw new ServiceError('CONFLICT', 'This time overlaps another appointment in the schedule. Choose an available time.');

    if (isHttpAdapter) {
      const saved = await api.createAppointment(patient.id, slot.timeStart, slot.timeEnd, slot.locationDetails);
      httpSchedule = [...httpSchedule, {
        ...slot, id: saved.id, mrn: saved.mrn, patientName: saved.patient_name,
        timeStart: new Date(saved.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        timeEnd: new Date(saved.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: saved.status === 'scheduled' ? 'Upcoming' : 'Priority 1',
        statusBadgeText: saved.status === 'requested' ? 'Pending clinic confirmation' : saved.status,
      }];
      revision++; listeners.forEach(listener => listener());
      return;
    }

    commit({ ...state, slots: [...state.slots, { ...slot, mrn: patient.mrn, patientName: patient.name, age: patient.age, gender: patient.gender }] });
  },
  async addAvailabilitySlot(slot: import('../features/schedule/types/schedule').AvailabilitySlotInput) {
    online();
    if (!isHttpAdapter) {
      const start = new Date(slot.startTime);
      const end = new Date(slot.endTime);
      if (!slot.resource.trim() || !Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || start <= new Date() || end <= start) {
        throw new ServiceError('VALIDATION', 'Choose a future start time and an end time after it.');
      }
      const overlaps = state.slots.some(existing => {
        if (!existing.startsAt || !existing.endsAt) return false;
        return start < new Date(existing.endsAt) && end > new Date(existing.startsAt);
      });
      if (overlaps) throw new ServiceError('CONFLICT', 'This time overlaps published availability. Choose another time.');
      const formatTime = (date: Date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const row: AppointmentSlot = {
        id: `demo-availability-${Date.now()}`,
        timeStart: formatTime(start), timeEnd: formatTime(end),
        patientName: '', age: 0, gender: 'Other', mrn: '',
        reason: 'Published appointment availability', locationDetails: slot.resource.trim(),
        status: 'Available', statusBadgeText: 'Available',
        primaryAction: { label: 'Open slot', variant: 'outline' },
        startsAt: start.toISOString(), endsAt: end.toISOString(), version: 1,
      };
      commit({ ...state, slots: [...state.slots, row] });
      return;
    }
    await api.createAvailabilitySlot(slot.resource, slot.startTime, slot.endTime);
    await refreshHttpSchedule();
    revision++; listeners.forEach(listener => listener());
  },
  async confirmAppointment(id: string, version: number) {
    online();
    if (!isHttpAdapter) throw new ServiceError('UNAVAILABLE', 'Appointment confirmation requires the clinic scheduling service.');
    await api.updateAppointment(id, version, 'scheduled');
    await refreshHttpSchedule();
    revision++; listeners.forEach(listener => listener());
  },
  async cancelAppointment(id: string, version: number) {
    online();
    if (!isHttpAdapter) throw new ServiceError('UNAVAILABLE', 'Appointment cancellation requires the clinic scheduling service.');
    await api.updateAppointment(id, version, 'cancelled');
    await refreshHttpSchedule();
    revision++; listeners.forEach(listener => listener());
  },
  reset() { commit(fresh()); },
};
export function downloadJson(filename: string, value: unknown) {
  const safeFilename = filename.replace(/[^a-zA-Z0-9_.-]/g, '_');
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = safeFilename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

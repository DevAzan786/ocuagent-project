export type Priority = 'URGENT' | 'MODERATE' | 'ROUTINE';
export type EncounterStatus = 'draft' | 'processing' | 'awaiting_review' | 'approved' | 'rejected';
export const PRIORITY_LABEL: Record<Priority, string> = { URGENT: 'Urgent', MODERATE: 'Moderate', ROUTINE: 'Routine' };
export const STATUS_LABEL: Record<EncounterStatus, string> = {
  draft: 'Draft', processing: 'Processing', awaiting_review: 'Awaiting review', approved: 'Approved', rejected: 'Rejected',
};
export const CLINICAL_POLICY_NOTICE = 'Clinical timing policy pending review.';
export interface PatientIdentity {
  id: string; encounterId: string; mrn: string; name: string; age: number; gender: 'M' | 'F' | 'Other';
}
export interface ReviewDraft {
  directives: { id: string; label: string; checked: boolean }[]; notes: string; priority: Priority; version: number; status: EncounterStatus;
}
export class ServiceError extends Error {
  constructor(public code: 'NOT_FOUND' | 'OFFLINE' | 'CONFLICT' | 'UNAVAILABLE' | 'VALIDATION' | 'UNAUTHORIZED' | 'FORBIDDEN', message: string) { super(message); }
}

/** Relative queue labels in the seed dataset, used only to order recorded waiting times. */
export function queueWaitMinutes(label: string): number {
  const hours = Number(label.match(/(\d+)\s*h/i)?.[1] ?? 0);
  const minutes = Number(label.match(/(\d+)\s*m/i)?.[1] ?? 0);
  return hours * 60 + minutes;
}

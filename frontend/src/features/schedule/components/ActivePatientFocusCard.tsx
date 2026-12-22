import React from 'react';
import { ActivePatientFocus } from '../types/schedule';

interface ActivePatientFocusCardProps {
  focus: ActivePatientFocus;
  statusBadgeText?: string;
  isUrgent?: boolean;
  onOpenReview: () => void;
  onOpenDossier?: () => void;
}

export const ActivePatientFocusCard: React.FC<ActivePatientFocusCardProps> = ({
  focus,
  statusBadgeText = 'Appointment',
  isUrgent = false,
  onOpenReview,
  onOpenDossier,
}) => {
  const initials = focus.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();
  return (
    <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
      <header className="pb-3 border-b border-slate-100 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div aria-hidden="true" className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center shrink-0">{initials}</div>
          <div className="min-w-0">
            <h2 className="font-semibold text-sm text-slate-900 truncate">{focus.name}</h2>
            <p className="text-[11px] text-slate-500 font-mono mt-0.5 truncate">{focus.gender} · {focus.age} · {focus.mrn}</p>
          </div>
        </div>
        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${isUrgent ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
          {statusBadgeText}
        </span>
      </header>

      <dl className="grid grid-cols-2 gap-3 text-xs">
        <div><dt className="text-slate-500">Scheduled time</dt><dd className="mt-1 font-medium text-slate-900">{focus.capturedTime}</dd></div>
        <div><dt className="text-slate-500">Room or clinician</dt><dd className="mt-1 font-medium text-slate-900">{focus.roomName || 'Not recorded'}</dd></div>
        <div><dt className="text-slate-500">Model result</dt><dd className="mt-1 font-medium text-slate-900">{focus.aiDiagnosis}</dd></div>
        <div><dt className="text-slate-500">Laterality</dt><dd className="mt-1 font-medium text-slate-900">{focus.eyeLabel}</dd></div>
      </dl>

      <p className="text-[11px] leading-relaxed text-slate-600 border-t border-slate-100 pt-3">
        Model output supports review and does not establish a diagnosis. Open the encounter to inspect the source record and clinician-approved findings.
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={onOpenReview} className="flex-1 h-10 px-3 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold">Open clinical review</button>
        {onOpenDossier && <button type="button" onClick={onOpenDossier} className="h-10 px-3 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold">Patient details</button>}
      </div>
    </section>
  );
};

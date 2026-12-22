import React from 'react';
import { PatientContextData } from '../types/intakeChat';

interface PatientMedicalContextPanelProps {
  patient: PatientContextData;
}

export const PatientMedicalContextPanel: React.FC<PatientMedicalContextPanelProps> = ({ patient }) => {
  // Compute initials
  const initials = React.useMemo(() => {
    if (!patient.fullName.trim()) return 'PT';
    const parts = patient.fullName.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }, [patient.fullName]);

  // Clean last encounter date
  const cleanLastVisit = React.useMemo(() => {
    return patient.lastEncounter.replace(/·\s*Missed Follow-up/i, '').trim();
  }, [patient.lastEncounter]);

  return (
    <aside className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-5 sticky top-20 max-h-[calc(100vh-140px)] overflow-y-auto space-y-5">
      
      {/* Header — clean without duplicate green status dot */}
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
        <span aria-hidden="true" className="material-symbols-outlined text-teal-700 text-[18px]">clinical_notes</span>
        <h2 className="text-sm font-semibold text-slate-900 tracking-tight">Patient Medical Context</h2>
      </div>

      {/* Patient Identity Block */}
      <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200/80">
        <div className="w-10 h-10 rounded-lg bg-teal-800 text-white font-bold flex items-center justify-center shrink-0 tracking-tight text-sm shadow-2xs">
          {initials}
        </div>
        <div className="overflow-hidden min-w-0">
          <h3 className="text-sm font-bold text-slate-900 truncate">
            {patient.fullName}
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            {patient.demographics}
          </p>
          <p className="text-xs text-slate-600 font-mono mt-1">{patient.mrn}</p>
        </div>
      </div>

      {/* Longitudinal Encounter History (Merged single row) */}
      <div className="space-y-2 pt-1">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          Encounter History
        </div>
        <div className="flex items-center justify-between gap-2 text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-100">
          <div className="flex items-center gap-2 text-slate-700 min-w-0">
            <span aria-hidden="true" className="material-symbols-outlined text-slate-500 text-[16px] shrink-0">calendar_today</span>
            <div className="truncate">
              <span className="text-slate-500">Last visit:</span>{' '}
              <span className="font-semibold text-slate-900">{cleanLastVisit}</span>
              {patient.baseline && (
                <span className="text-slate-500 font-normal"> · {patient.baseline}</span>
              )}
            </div>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
            {patient.lastEncounter === 'Not recorded' ? 'Not recorded' : 'Recorded visit'}
          </span>
        </div>
      </div>

      {/* Chief Complaint Recap — Plain text clamped to 2 lines */}
      <div className="space-y-1.5 pt-1">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          Chief Complaint
        </div>
        <p className="text-xs text-slate-700 leading-relaxed line-clamp-2 bg-slate-50/70 p-2.5 rounded-lg border border-slate-100">
          {patient.chiefComplaint}
        </p>
      </div>

      {/* Active Clinical Risk Tags — Neutral tone, red reserved only for High Risk */}
      <div className="space-y-2 pt-1">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          Active Risk Tags
        </div>
        <div className="flex flex-wrap gap-1.5">
          {patient.riskTags.length === 0 && <p className="text-xs text-slate-500">No recorded risk tags</p>}
          {patient.riskTags
            .filter((tag) => !tag.label.toLowerCase().includes('missed follow-up'))
            .map((tag) => {
              const isHighRisk = tag.label.toLowerCase().includes('high risk');
              return (
                <span
                  key={tag.label}
                  className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                    isHighRisk
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {tag.label}
                </span>
              );
            })}
        </div>
      </div>

      {/* Verified Record subtle caption */}
      <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-center gap-1.5">
        <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-slate-400">verified_user</span>
        <span>Patient medical context</span>
      </div>

    </aside>
  );
};

import React from 'react';
import type { EhrPatientRecord } from '../data/ehrPatientData';

interface PatientSummaryStripProps {
  mrn: string;
  patient?: EhrPatientRecord;
}

export const PatientSummaryStrip: React.FC<PatientSummaryStripProps> = ({ mrn, patient }) => {
  return (
    <section
      id="patient"
      className="bg-white border border-slate-200/90 rounded-xl p-3 sm:px-4 sm:py-3 shadow-2xs print-break-avoid"
    >
      <div className="flex flex-wrap items-center justify-between gap-y-2.5 gap-x-4 text-xs divide-y sm:divide-y-0 divide-slate-100">
        {/* Name */}
        <div className="flex flex-col min-w-[100px]">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
            Patient
          </span>
          <span className="font-semibold text-slate-900 text-xs">
            {patient?.name || 'Not recorded'}
          </span>
        </div>

        {/* Age/Sex */}
        <div className="flex flex-col min-w-[75px]">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
            Age / Sex
          </span>
          <span className="font-semibold text-slate-800 tabular-nums">
            {patient ? `${patient.age} Y / ${patient.gender}` : 'Not recorded'}
          </span>
        </div>

        {/* MRN */}
        <div className="flex flex-col min-w-[85px]">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
            MRN
          </span>
          <span className="font-mono font-semibold text-slate-800 tabular-nums">
            {patient?.mrn || mrn}
          </span>
        </div>

        {/* CNIC */}
        <div className="flex flex-col min-w-[90px]">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
            Govt CNIC
          </span>
          <span className="font-mono font-semibold text-slate-800 tabular-nums">
            {patient?.cnic || '492 881 204'}
          </span>
        </div>

        {/* Encounter Date / Time */}
        <div className="flex flex-col min-w-[125px]">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
            Encounter Date
          </span>
          <span className="font-medium text-slate-800 tabular-nums">
            {patient
              ? `${patient.encounterDate} · ${patient.encounterTime}`
              : '28 Apr 2026 · 09:30 AM'}
          </span>
        </div>

        {/* Attending */}
        <div className="flex flex-col min-w-[110px]">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
            Attending
          </span>
          <span className="font-medium text-teal-800 truncate">
            {patient?.attending || 'Dr. Rehan Ahmed'}
          </span>
        </div>

        {/* Referred By */}
        <div className="flex flex-col min-w-[95px]">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
            Referred By
          </span>
          <span className="font-medium text-slate-800">
            {patient?.referringSource || 'Endocrinology 2'}
          </span>
        </div>

        {/* Tiny Urgent Diabetic Triage Chip */}
        <div className="flex items-center shrink-0 pt-1 sm:pt-0">
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide ${
              patient?.triagePriority === 'URGENT'
                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                : 'bg-amber-50 text-amber-900 border border-amber-200'
            }`}
          >
            {patient?.triageLabel || 'Urgent Diabetic Triage'}
          </span>
        </div>
      </div>
    </section>
  );
};

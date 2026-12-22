import React from 'react';
import type { EhrPatientRecord } from '../data/ehrPatientData';

interface ClinicalHistorySectionProps {
  patient?: EhrPatientRecord;
}

export const ClinicalHistorySection: React.FC<ClinicalHistorySectionProps> = ({ patient }) => {
  return (
    <section
      id="history"
      className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs space-y-4 print-break-avoid"
    >
      {/* Consistent Section Header */}
      <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
        <span className="w-5 h-5 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold flex items-center justify-center shrink-0">
          1
        </span>
        <div>
          <h2 className="text-sm font-bold text-slate-900 tracking-tight leading-none">
            Presenting Complaint &amp; Anamnesis
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Clinical intake history and chronological systemic baseline
          </p>
        </div>
      </div>

      {/* Clean 3-Column Layout without heavy borders */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs divide-y md:divide-y-0 md:divide-x divide-slate-100">
        {/* Chief Complaint */}
        <div className="space-y-1 md:pr-4 pt-2 md:pt-0">
          <div className="flex items-center gap-1.5 text-slate-500 font-medium">
            <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-teal-700">
              chat_bubble_outline
            </span>
            <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-700">
              Chief Complaint
            </span>
          </div>
          <p className="text-slate-600 leading-relaxed pt-0.5">
            {patient?.history.chiefComplaint ||
              'Sudden onset bilateral blurriness with prominent dark floaters and spots in right visual field over past 10 days.'}
          </p>
        </div>

        {/* Systemic & Ocular History */}
        <div className="space-y-1 md:px-4 pt-3 md:pt-0">
          <div className="flex items-center gap-1.5 text-slate-500 font-medium">
            <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-teal-700">
              medical_services
            </span>
            <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-700">
              Systemic &amp; Ocular History
            </span>
          </div>
          <p className="text-slate-600 leading-relaxed pt-0.5">
            {patient?.history.systemicHistory ||
              'Type 2 Diabetes Mellitus (8 years, HbA1c 8.9%), Essential Hypertension (controlled on Amlodipine 5mg daily).'}
          </p>
        </div>

        {/* Prior Baseline */}
        <div className="space-y-1 md:pl-4 pt-3 md:pt-0">
          <div className="flex items-center gap-1.5 text-slate-500 font-medium">
            <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-teal-700">
              history
            </span>
            <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-700">
              Prior Ophthalmic Baseline
            </span>
          </div>
          <p className="text-slate-600 leading-relaxed pt-0.5">
            {patient?.history.priorBaseline ||
              'March 2024 · Grade 1 Mild Non Proliferative Diabetic Retinopathy (isolated microaneurysms, macula clear bilaterally).'}
          </p>
        </div>
      </div>
    </section>
  );
};

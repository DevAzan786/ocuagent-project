import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PatientSignoffContext } from '../types/signoff';
import { PatientDossierDrawer } from './PatientDossierDrawer';

interface SignoffPatientHeaderProps {
  patient: PatientSignoffContext;
  onPreviewPdf: () => void;
  onEmergencyRefer?: () => void;
}

export const SignoffPatientHeader: React.FC<SignoffPatientHeaderProps> = ({
  patient,
  onPreviewPdf,
  onEmergencyRefer,
}) => {
  const [dossierOpen, setDossierOpen] = useState(false);

  return (
    <>
      <section className="bg-white border border-slate-200 rounded-xl py-3 px-4 sm:px-5 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Left: Patient Identity & Grouped Quick Badges */}
          <div className="flex items-center flex-wrap gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-700 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
              {patient.name.split(' ').map((n) => n[0]).join('').substring(0, 2)}
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-none">
                {patient.name}
              </span>
              <span className="text-xs font-mono text-slate-600">{patient.mrn}</span>
              <span className="text-xs text-slate-600">{patient.gender}, {patient.age}y</span>
            </div>

            {/* Expand Dossier Button */}
            <button
              type="button"
              onClick={() => setDossierOpen(true)}
              className="h-7 px-2.5 bg-slate-50 hover:bg-slate-100 text-teal-800 border border-teal-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition shadow-2xs ml-1"
              title="Open full structured patient clinical dossier"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-teal-700">clinical_notes</span>
              <span>Dossier</span>
            </button>

            {/* Compact Pipeline Chip */}
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold">
              <span aria-hidden="true" className="material-symbols-outlined text-[13px] text-emerald-600">verified</span>
              <span>Assessment</span>
            </span>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {onEmergencyRefer && (
              <button
                type="button"
                onClick={onEmergencyRefer}
                className="h-8 inline-flex items-center gap-1.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-lg text-xs font-semibold transition-colors shadow-2xs"
                title="Dispatch tertiary hospital referral"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-rose-600">local_hospital</span>
                <span className="whitespace-nowrap">Refer</span>
              </button>
            )}

            <Link
              to={`/doctor/document?mrn=${patient.mrn}`}
              className="h-8 inline-flex items-center gap-1.5 px-3 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-lg text-xs font-semibold transition-colors shadow-2xs"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[16px]">description</span>
              <span className="whitespace-nowrap">Full EHR</span>
            </Link>

            <button
              onClick={onPreviewPdf}
              className="h-8 inline-flex items-center gap-1.5 px-3 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-800 text-xs font-medium transition-colors shadow-2xs"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-slate-600 text-[16px]">
                picture_as_pdf
              </span>
              <span className="whitespace-nowrap font-semibold">PDF Preview</span>
            </button>

            <div
              className={`h-8 inline-flex items-center gap-1.5 px-2.5 rounded-full text-xs font-medium whitespace-nowrap border ${
                patient.status === 'Signed & Finalized'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  patient.status === 'Signed & Finalized'
                    ? 'bg-emerald-500'
                    : 'bg-amber-500 animate-pulse'
                }`}
              />
              <span className="font-semibold text-[11px]">{patient.status === 'Signed & Finalized' ? 'Approved' : patient.status}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Slide-over Patient Clinical Dossier Drawer */}
      <PatientDossierDrawer
        isOpen={dossierOpen}
        onClose={() => setDossierOpen(false)}
        patient={patient}
      />
    </>
  );
};

import React, { useState } from 'react';
import { PipelinePatientContext } from '../types/pipeline';

interface PipelinePatientBarProps {
  patient: PipelinePatientContext;
  isComplete?: boolean;
}

export const PipelinePatientBar: React.FC<PipelinePatientBarProps> = ({
  patient,
  isComplete = false,
}) => {
  const [showDossier, setShowDossier] = useState(false);
  const [activeGroup, setActiveGroup] = useState<'all' | 'vitals' | 'ocular' | 'history'>('all');

  return (
    <section className="w-full bg-white border-b border-slate-200 shadow-[0px_1px_2px_0px_rgba(15,23,42,0.02)] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Patient Identity Strip */}
        <div className="flex items-center flex-wrap gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-teal-100 border border-teal-200 text-teal-800 flex items-center justify-center font-bold text-xs shrink-0">
              {patient.name.split(' ').map((n) => n[0]).join('').substring(0, 2)}
            </div>
            <span className="font-headline-sm text-sm sm:text-base font-bold text-slate-900 tracking-tight">
              {patient.name}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-teal-50 text-teal-800 border border-teal-100">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
            {patient.procedure}
          </span>

          {/* Dossier Group Inspector Toggle */}
          <button
            type="button"
            onClick={() => setShowDossier(!showDossier)}
            className="h-7 px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 transition shadow-2xs"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-teal-700">clinical_notes</span>
            <span>{showDossier ? 'Hide Dossier' : 'Profile Dossier'}</span>
            <span aria-hidden="true" className="material-symbols-outlined text-[14px]">
              {showDossier ? 'expand_less' : 'expand_more'}
            </span>
          </button>
        </div>

        {/* Live Processing Indicator */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isComplete ? (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shadow-2xs">
              <span aria-hidden="true" className="material-symbols-outlined text-sm text-emerald-600">
                check_circle
              </span>
              <span>Diagnostics Complete</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold shadow-2xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              <span>AI Analysis in Progress</span>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Clinical Profile Groups Drawer */}
      {showDossier && (
        <div className="border-t border-slate-200 bg-slate-50/70 p-4 sm:p-5 animate-fadeIn">
          <div className="max-w-7xl mx-auto space-y-3">
            {/* Group Tabs */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mr-2">
                  Clinical Domains:
                </span>
                {[
                  { id: 'all', label: 'All Groups' },
                  { id: 'vitals', label: 'Vitals & Labs' },
                  { id: 'ocular', label: 'Ocular Status' },
                  { id: 'history', label: 'Medical History & Rx' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveGroup(tab.id as typeof activeGroup)}
                    className={`h-6 px-2.5 rounded-md text-xs font-medium transition ${
                      activeGroup === tab.id
                        ? 'bg-teal-700 text-white font-semibold shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <span className="text-[11px] text-slate-500 font-mono">
                Encounter: ENC-2026-0428
              </span>
            </div>

            {/* 3-Column Clinical Metric Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 text-xs">
              {/* Group 1: Vitals & Glycemic Labs */}
              {(activeGroup === 'all' || activeGroup === 'vitals') && (
                <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2 shadow-2xs">
                  <div className="flex items-center gap-1.5 text-teal-800 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100 pb-1">
                    <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-teal-700">vital_signs</span>
                    <span>Vitals &amp; Glycemic Labs</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Blood Pressure</span>
                      <span className="font-semibold text-slate-800">138/86 mmHg</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">HbA1c</span>
                      <span className="font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                        8.4% (Elevated)
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Plasma Glucose</span>
                      <span className="font-semibold text-slate-800">172 mg/dL</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">BMI</span>
                      <span className="font-semibold text-slate-800">27.4 kg/m²</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Group 2: Ocular Status */}
              {(activeGroup === 'all' || activeGroup === 'ocular') && (
                <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2 shadow-2xs">
                  <div className="flex items-center gap-1.5 text-teal-800 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100 pb-1">
                    <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-teal-700">visibility</span>
                    <span>Ocular Examination</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-500 block text-[10px]">BCVA (OD)</span>
                      <span className="font-bold text-amber-800">20/40 (Decreased)</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">BCVA (OS)</span>
                      <span className="font-semibold text-slate-800">20/20 (Normal)</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">IOP Tonometry</span>
                      <span className="font-semibold text-slate-800">16 mmHg · Normal</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Pupil Dilation</span>
                      <span className="font-semibold text-slate-800">6.2 mm · Tropicamide</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Group 3: Medical History & Rx */}
              {(activeGroup === 'all' || activeGroup === 'history') && (
                <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2 shadow-2xs">
                  <div className="flex items-center gap-1.5 text-teal-800 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100 pb-1">
                    <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-teal-700">medication</span>
                    <span>Medical History &amp; Rx</span>
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Comorbidities</span>
                      <span className="font-semibold text-slate-800">Type 2 Diabetes (12y) · HTN (6y)</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Current Regimen</span>
                      <span className="font-mono text-slate-700 text-[10px] bg-slate-50 px-1 py-0.5 rounded border border-slate-200 inline-block">
                        Metformin 1000mg BID · Lisinopril 20mg
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

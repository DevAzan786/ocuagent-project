import React, { useState } from 'react';
import { PatientSignoffContext } from '../types/signoff';

interface PatientProfileGroupCardProps {
  patient: PatientSignoffContext;
  defaultCollapsed?: boolean;
}

export const PatientProfileGroupCard: React.FC<PatientProfileGroupCardProps> = ({
  patient,
  defaultCollapsed = false,
}) => {
  const [activeGroup, setActiveGroup] = useState<'all' | 'vitals' | 'ocular' | 'medical'>('all');
  const [isCollapsed, setIsCollapsed] = useState<boolean>(defaultCollapsed);

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden transition-all">
      {/* Group Header & Tabs */}
      <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center shrink-0">
            <span aria-hidden="true" className="material-symbols-outlined text-[17px]">account_box</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-bold text-slate-900 tracking-tight">
                Patient Clinical Dossier
              </h2>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                {patient.mrn}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono">
              Encounter: {patient.encounterId} · {patient.examDate}
            </p>
          </div>
        </div>

        {/* Collapsed Compact Pills Preview */}
        {isCollapsed && (
          <div className="hidden md:flex items-center gap-2 text-[11px]">
            <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200 font-medium">
              HbA1c 8.4% · BP 138/86
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-medium">
              OD 20/40 · IOP 16 mmHg
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-medium">
              T2D 12y · HTN
            </span>
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* Group Category Tabs */}
          {!isCollapsed && (
            <div className="hidden sm:flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200 text-[11px]">
              {[
                { id: 'all', label: 'All Groups' },
                { id: 'vitals', label: 'Vitals & Labs' },
                { id: 'ocular', label: 'Ocular Status' },
                { id: 'medical', label: 'Medical History' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveGroup(tab.id as typeof activeGroup)}
                  className={`h-6 px-2.5 rounded-md font-medium transition ${
                    activeGroup === tab.id
                      ? 'bg-teal-700 text-white font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* Collapse/Expand Toggle */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="h-7 px-2.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition shadow-2xs"
          >
            <span>{isCollapsed ? 'Expand Dossier' : 'Collapse'}</span>
            <span aria-hidden="true" className="material-symbols-outlined text-sm">
              {isCollapsed ? 'expand_more' : 'expand_less'}
            </span>
          </button>
        </div>
      </div>

      {/* Grouped Information Grid */}
      {!isCollapsed && (
        <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          
          {/* GROUP 1: Vitals & Metabolic Status */}
          {(activeGroup === 'all' || activeGroup === 'vitals') && (
            <div className="bg-slate-50/70 border border-slate-200/80 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-teal-800 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200 pb-1">
                <span aria-hidden="true" className="material-symbols-outlined text-sm text-teal-700">vital_signs</span>
                <span>Vitals &amp; Glycemic Labs</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-500 block text-[10px]">Blood Pressure</span>
                  <span className="font-semibold text-slate-800">138/86 mmHg</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">HbA1c Level</span>
                  <span className="font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                    8.4% (Elevated)
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Plasma Glucose</span>
                  <span className="font-semibold text-slate-800">172 mg/dL</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">BMI Index</span>
                  <span className="font-semibold text-slate-800">27.4 kg/m²</span>
                </div>
              </div>
            </div>
          )}

          {/* GROUP 2: Ocular Anamnesis & Refraction */}
          {(activeGroup === 'all' || activeGroup === 'ocular') && (
            <div className="bg-slate-50/70 border border-slate-200/80 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-teal-800 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200 pb-1">
                <span aria-hidden="true" className="material-symbols-outlined text-sm text-teal-700">visibility</span>
                <span>Ocular Examination</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-500 block text-[10px]">Visual Acuity (OD)</span>
                  <span className="font-bold text-amber-800">20/40 (Decreased)</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Visual Acuity (OS)</span>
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
              <div className="pt-1 text-[11px] text-slate-600 border-t border-slate-200/60">
                <span className="text-slate-500 block text-[10px]">Chief Complaint:</span>
                <span className="line-clamp-1">{patient.chiefComplaint}</span>
              </div>
            </div>
          )}

          {/* GROUP 3: Systemic Medical History & Medications */}
          {(activeGroup === 'all' || activeGroup === 'medical') && (
            <div className="bg-slate-50/70 border border-slate-200/80 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-teal-800 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200 pb-1">
                <span aria-hidden="true" className="material-symbols-outlined text-sm text-teal-700">medication</span>
                <span>History &amp; Pharmacotherapy</span>
              </div>
              <div className="space-y-1.5 text-[11px]">
                <div>
                  <span className="text-slate-500 block text-[10px]">Active Comorbidities</span>
                  <span className="font-semibold text-slate-800">
                    Type 2 Diabetes (12y) · Essential HTN (6y)
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Current Regimen</span>
                  <span className="font-mono text-slate-700 text-[10px] bg-white px-1.5 py-0.5 rounded border border-slate-200 inline-block">
                    Metformin 1000mg BID · Lisinopril 20mg QD
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Ophthalmic Laser / Surgery</span>
                  <span className="text-slate-700">None to date (Phakic OU)</span>
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

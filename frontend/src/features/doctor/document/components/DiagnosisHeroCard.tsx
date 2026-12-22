import React from 'react';
import type { EhrPatientRecord } from '../data/ehrPatientData';

interface DiagnosisHeroCardProps {
  patient?: EhrPatientRecord;
}

export const DiagnosisHeroCard: React.FC<DiagnosisHeroCardProps> = ({ patient }) => {
  const isUrgent = !patient || patient.triagePriority === 'URGENT';
  const isRoutine = patient?.triagePriority === 'ROUTINE';

  const severityChipStyle = isUrgent
    ? 'bg-rose-50 border-rose-200 text-rose-700'
    : isRoutine
    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
    : 'bg-amber-50 border-amber-200 text-amber-900';

  const pulseDotColor = isUrgent
    ? 'bg-rose-600'
    : isRoutine
    ? 'bg-emerald-600'
    : 'bg-amber-600';

  const sparklineStroke = isUrgent
    ? 'text-rose-500'
    : isRoutine
    ? 'text-emerald-500'
    : 'text-amber-500';

  const progressionEndColor = isUrgent
    ? 'text-rose-700'
    : isRoutine
    ? 'text-emerald-700'
    : 'text-amber-800';

  return (
    <section
      id="summary"
      className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs space-y-4 print-break-avoid"
    >
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-3">
        {/* Hierarchy: Severity chip -> H1 Diagnosis -> Muted Staging */}
        <div className="space-y-1 min-w-0">
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-xs font-semibold tracking-wide ${severityChipStyle}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${pulseDotColor}`} />
            <span>
              {patient?.triageLabel || 'Urgent · specialist consult within 48h'}
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-tight pt-0.5">
            {patient?.diagnosisH1 || 'Moderate to severe NPDR · Right eye'}
          </h1>

          <p className="text-xs text-slate-500 font-medium">
            {patient?.diagnosisStaging || 'ETDRS Grade 3 · Non Proliferative Diabetic Retinopathy'}
          </p>
        </div>

        {/* Compact progression trend indicator */}
        <div className="shrink-0 self-start sm:self-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
            <span className="text-[11px] text-slate-500 font-medium">Progression:</span>
            <span className="font-medium text-slate-700">
              {patient?.progressionFrom || 'Grade 1'}
            </span>
            {/* Stepped sparkline indicating escalation */}
            <svg
              className={`w-5 h-2.5 stroke-current ${sparklineStroke}`}
              fill="none"
              viewBox="0 0 20 10"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="1,8 8,8 13,2 19,2" />
            </svg>
            <span className={`font-bold ${progressionEndColor}`}>
              {patient?.progressionTo || 'Grade 3'}
            </span>
            <span className="text-[11px] text-slate-500 font-mono">
              · {patient?.progressionDuration || '13 months'}
            </span>
          </div>
        </div>
      </div>

      {/* Merged two-column key-value area */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3.5 border-t border-slate-100 text-xs">
        <div className="bg-slate-50/80 rounded-lg p-3 border border-slate-200/80">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Clinician Secondary Assessment
          </span>
          <p className="text-slate-700 leading-relaxed">
            {patient?.secondaryAssessment ||
              'Incipient CSME Suspect (OD); Mild Background Microvascular Changes (OS).'}
          </p>
        </div>

        <div className="bg-slate-50/80 rounded-lg p-3 border border-slate-200/80">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Recommended Clinical Action
          </span>
          <p className="text-slate-700 leading-relaxed">
            {patient?.recommendedAction ||
              'Vitreoretinal Consult, Macular OCT, and Fluorescein Angiography.'}
          </p>
        </div>
      </div>
    </section>
  );
};

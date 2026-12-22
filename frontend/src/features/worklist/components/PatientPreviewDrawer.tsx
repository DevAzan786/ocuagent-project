import { useDialog } from '../../../components/common/useDialog';
import React, { useState } from 'react';
import { WorklistPatientItem } from '../types/worklist';

interface PatientPreviewDrawerProps {
  patient: WorklistPatientItem | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenFullReport: (patient: WorklistPatientItem) => void;
  onApprove: (patient: WorklistPatientItem) => void;
}

export const PatientPreviewDrawer: React.FC<PatientPreviewDrawerProps> = ({
  patient,
  isOpen,
  onClose,
  onOpenFullReport,
  onApprove,
}) => {
  const [showHeatmap, setShowHeatmap] = useState(true);

  const dialog = useDialog(isOpen && Boolean(patient), onClose);

  if (!isOpen || !patient) return null;

  const isUrgent = patient.priority === 'URGENT';
  const isModerate = patient.priority === 'MODERATE';

  const initials = patient.patientName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // Confidence color
  const confColor =
    patient.aiConfidence >= 90
      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
      : patient.aiConfidence >= 80
      ? 'text-teal-700 bg-teal-50 border-teal-200'
      : 'text-amber-700 bg-amber-50 border-amber-200';

  return (
    <>
      {/* Backdrop overlay (subtle so table is visible behind it) */}
      <div
        className="fixed inset-0 bg-slate-900/20 backdrop-blur-[1px] z-40 transition-opacity duration-200"
        onClick={onClose}
      />

      {/* Slide-over panel (420px width) */}
      <aside {...dialog} aria-label="Patient Preview"
        
        className="fixed inset-y-0 right-0 w-full sm:w-[420px] bg-white border-l border-slate-200 shadow-2xl z-50 flex flex-col justify-between transform transition-transform duration-200 ease-out animate-in slide-in-from-right"
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-900 leading-tight">
                  {patient.patientName}
                </h3>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${
                    isUrgent
                      ? 'bg-rose-100 text-rose-700'
                      : isModerate
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {patient.priority}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                {patient.gender}, {patient.age}y · <span className="text-slate-700">{patient.mrn}</span> · NHS {patient.nhsNumber}
              </p>
            </div>
          </div>

          <button
            aria-label="Close dialog" onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            title="Close preview (Esc)"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {/* Fundus Image Preview with Heatmap Toggle */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  Fundus Capture
                </span>
                <span className="px-1.5 py-0.2 bg-teal-50 text-teal-800 border border-teal-200 rounded font-mono text-[10px] font-semibold">
                  {patient.eye || 'OD'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowHeatmap(!showHeatmap)}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors border ${
                  showHeatmap
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {showHeatmap ? 'Heatmap: ON' : 'Heatmap: OFF'}
              </button>
            </div>

            <div className="relative aspect-4/3 rounded-lg overflow-hidden bg-slate-900 border border-slate-200 group">
              <img
                src={patient.thumbnailUrl || '/images/cases/case_dr_od.jpg'}
                alt={`Retinal scan for ${patient.patientName}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/hero-fundus.jpg';
                }}
              />

              {/* Heatmap overlay simulation */}
              {showHeatmap && (
                <div className="absolute inset-0 bg-radial from-rose-500/35 via-amber-400/20 to-transparent mix-blend-screen pointer-events-none flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full border-2 border-dashed border-rose-400/70 animate-pulse" />
                </div>
              )}

              <div className="absolute bottom-2 left-2 bg-slate-900/80 backdrop-blur text-white px-2 py-0.5 rounded text-[10px] font-mono">
                {patient.eye === 'OD' ? 'Right Eye (OD)' : patient.eye === 'OS' ? 'Left Eye (OS)' : 'Bilateral (OU)'}
              </div>
            </div>
          </div>

          {/* AI Assessment & Confidence */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                AI Diagnostic Assessment
              </span>
              <span className={`px-2 py-0.5 rounded border text-[11px] font-mono font-bold tabular-nums ${confColor}`}>
                {patient.aiConfidence}% Conf.
              </span>
            </div>

            <div className="text-sm font-semibold text-slate-900">
              {patient.aiAssessment}
            </div>

            {/* Confidence Progress Bar */}
            <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  patient.aiConfidence >= 90
                    ? 'bg-emerald-600'
                    : patient.aiConfidence >= 80
                    ? 'bg-teal-600'
                    : 'bg-amber-500'
                }`}
                style={{ width: `${patient.aiConfidence}%` }}
              />
            </div>
          </div>

          {/* Key Biomarkers & Clinical Findings */}
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Key Biomarkers &amp; Findings
            </span>
            <div className="p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 font-medium leading-relaxed">
              {patient.keyBiomarker}
            </div>
          </div>

          {/* Presenting Complaint */}
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Presenting Complaint
            </span>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 italic">
              &ldquo;{patient.presentingComplaint}&rdquo;
            </div>
          </div>

          {/* SLA Tracking Info */}
          <div className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-500 font-medium block">Triage Queue Time</span>
              <span className="text-xs font-semibold text-slate-800 font-mono">{patient.queueTime}</span>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-slate-500 font-medium block">SLA Remaining</span>
              <span
                className={`text-xs font-bold font-mono tabular-nums ${
                  isUrgent ? 'text-rose-600' : 'text-emerald-700'
                }`}
              >
                {patient.slaRemaining}
              </span>
            </div>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-white flex items-center gap-2.5">
          <button
            onClick={() => onApprove(patient)}
            className="flex-1 h-9 bg-teal-700 hover:bg-teal-800 active:scale-[0.99] text-white rounded-lg text-xs font-semibold transition-all shadow-2xs flex items-center justify-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[17px]">check_circle</span>
            <span>Approve &amp; Sign</span>
          </button>

          <button
            onClick={() => onOpenFullReport(patient)}
            className="h-9 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <span>Full Report</span>
            <span aria-hidden="true" className="material-symbols-outlined text-[16px]">open_in_new</span>
          </button>
        </div>
      </aside>
    </>
  );
};

import React from 'react';
import { UrgentCase } from '../types/dashboard';

interface UrgentCaseCardProps {
  urgentCase: UrgentCase;
  onOpenExamination: (urgentCase: UrgentCase) => void;
  onInspectImage?: (imageUrl: string, patientName: string) => void;
}

export const UrgentCaseCard: React.FC<UrgentCaseCardProps> = ({
  urgentCase,
  onOpenExamination,
  onInspectImage,
}) => {
  return (
    <div className="clinical-panel p-4 flex flex-col sm:flex-row items-start gap-4">
      {/* Retinal fundus image thumbnail (120x120px) */}
      <button
        type="button"
        aria-label={`Inspect retinal image for ${urgentCase.patientName}`}
        className="w-[88px] h-[88px] rounded-lg shrink-0 border border-slate-200 relative overflow-hidden bg-slate-950 cursor-pointer group"
        onClick={() => onInspectImage && onInspectImage(urgentCase.thumbnailUrl, urgentCase.patientName)}
        title="Click to view full retinal photograph"
      >
        <img
          src={urgentCase.thumbnailUrl}
          alt={`Clinical retinal photograph of ${urgentCase.patientName} (${urgentCase.laterality})`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          onError={(e) => {
            // fallback if local path has issue
            (e.target as HTMLImageElement).src = '/images/hero-fundus.jpg';
          }}
        />
        <span className="absolute bottom-1.5 right-1.5 bg-black/80 backdrop-blur-sm text-white text-[10px] font-bold px-1.5 py-0.5 rounded font-mono leading-none shadow-sm">
          {urgentCase.laterality}
        </span>
        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
          <span aria-hidden="true" className="material-symbols-outlined text-[20px]">zoom_in</span>
        </div>
      </button>

      {/* Middle info block with structured clinical groupings */}
      <div className="flex-1 min-w-0 space-y-2 w-full">
        {/* Group 1: Identity & Demographics */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm sm:text-base font-bold text-slate-900 truncate">
            {urgentCase.patientName}
          </span>
          <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold border border-slate-200">
            {urgentCase.mrn}
          </span>
          <span className="text-xs text-slate-500 font-normal">
            {urgentCase.gender}, {urgentCase.age}y
          </span>
          <span className="text-slate-300">·</span>
          <span className="text-xs text-slate-500 font-medium">
            {urgentCase.scannedTimeAgo}
          </span>
        </div>

        {/* Group 2: AI Diagnosis & Eye Laterality */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            {urgentCase.aiDiagnosis}
          </span>
          <span className="text-xs text-slate-600 font-medium bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
            {urgentCase.lateralityLabel}
          </span>
        </div>

        {/* Group 3: Clinical Findings Trigger */}
        <div className="flex items-start gap-1.5 text-xs leading-relaxed text-slate-600">
          <span className="text-slate-500 font-medium shrink-0">Finding:</span>
          <span className="text-slate-700 font-normal" title={urgentCase.triggerReason}>
            {urgentCase.triggerReason}
          </span>
        </div>
      </div>

      {/* Right Action Button with SaaS Sizing */}
      <div className="shrink-0 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 flex justify-end">
        <button
          onClick={() => onOpenExamination(urgentCase)}
          className="h-8 w-full sm:w-auto bg-teal-700 hover:bg-teal-800 active:bg-teal-900 text-white text-xs font-semibold px-3.5 rounded-lg whitespace-nowrap flex items-center justify-center gap-1.5 shadow-2xs transition-colors"
        >
          <span>Review Case</span>
          <span aria-hidden="true" className="material-symbols-outlined text-[15px]">arrow_forward</span>
        </button>
      </div>
    </div>
  );
};

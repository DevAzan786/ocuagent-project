import React from 'react';
import { TriageUrgencyLevel } from '../types/signoff';

interface TriageUrgencySelectorProps {
  selectedLevel: TriageUrgencyLevel;
  onSelectLevel: (level: TriageUrgencyLevel) => void;
}

export const TriageUrgencySelector: React.FC<TriageUrgencySelectorProps> = ({
  selectedLevel,
  onSelectLevel,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-[0px_1px_2px_0px_rgba(15,23,42,0.04)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-100 mb-4">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="material-symbols-outlined text-rose-600 text-[20px]">
            emergency
          </span>
          <h2 className="text-base font-semibold text-slate-900">Clinical Triage Urgency</h2>
        </div>
        <span className="text-xs font-medium text-slate-500">Physician Override</span>
      </div>

      <p className="text-xs text-slate-500 mb-3">
        Select the review priority.
      </p>

      {/* 3-Option Urgency Radio Segment */}
      <div className="grid grid-cols-3 gap-2 sm:gap-2.5 mb-3">
        {/* Option 1: Urgent (AI Pre-selected) */}
        <button
          type="button"
          onClick={() => onSelectLevel('urgent')}
          aria-pressed={selectedLevel === 'urgent'}
          className={`relative cursor-pointer rounded-lg p-3 flex flex-col items-center justify-center text-center transition-all ${
            selectedLevel === 'urgent'
              ? 'border-2 border-rose-500 bg-rose-50/80 shadow-xs'
              : 'border border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <div className="absolute -top-2.5 -right-1 bg-rose-100 text-rose-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-rose-200 whitespace-nowrap flex items-center gap-1 shadow-xs">
            <span aria-hidden="true" className="material-symbols-outlined text-[12px] leading-none">check</span>
            <span>Suggested</span>
          </div>

          <div className="flex items-center gap-1.5 text-rose-700 font-bold text-xs whitespace-nowrap mt-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block shrink-0"></span>
            <span>Urgent</span>
          </div>
          <span className="text-[10px] text-rose-800 font-medium mt-1 whitespace-nowrap">
            Policy pending
          </span>
        </button>

        {/* Option 2: Moderate */}
        <button
          type="button"
          onClick={() => onSelectLevel('moderate')}
          aria-pressed={selectedLevel === 'moderate'}
          className={`cursor-pointer rounded-lg p-3 flex flex-col items-center justify-center text-center transition-all ${
            selectedLevel === 'moderate'
              ? 'border-2 border-amber-500 bg-amber-50/80 shadow-xs'
              : 'border border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-1.5 text-slate-700 font-semibold text-xs mt-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block shrink-0"></span>
            <span>Moderate</span>
          </div>
          <span className="text-[10px] text-slate-500 font-medium mt-1 whitespace-nowrap">
            Policy pending
          </span>
        </button>

        {/* Option 3: Routine */}
        <button
          type="button"
          onClick={() => onSelectLevel('routine')}
          aria-pressed={selectedLevel === 'routine'}
          className={`cursor-pointer rounded-lg p-3 flex flex-col items-center justify-center text-center transition-all ${
            selectedLevel === 'routine'
              ? 'border-2 border-teal-600 bg-teal-50/80 shadow-xs'
              : 'border border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-1.5 text-slate-700 font-semibold text-xs mt-1">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block shrink-0"></span>
            <span>Routine</span>
          </div>
          <span className="text-[10px] text-slate-500 font-medium mt-1 whitespace-nowrap">
            Policy pending
          </span>
        </button>
      </div>

      <div className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-1">
        <span aria-hidden="true" className="material-symbols-outlined text-slate-400 text-[15px]">info</span>
        <span>
          {selectedLevel !== 'urgent'
            ? 'Priority changes are saved with this review.'
            : 'Priority changes are saved with this review.'}
        </span>
      </div>
    </div>
  );
};

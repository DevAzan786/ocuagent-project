import React from 'react';
import { TriageDistribution } from '../types/dashboard';

interface TriageDistributionCardProps {
  distribution: TriageDistribution;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
}

export const TriageDistributionCard: React.FC<TriageDistributionCardProps> = ({
  distribution,
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <div className="p-4 border border-slate-200 rounded-xl bg-white shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-900">Today's Triage Distribution</h3>
        <span className="text-xs text-slate-500 font-mono">{distribution.totalScans} scans</span>
      </div>

      {/* 3 Count boxes in a 3-col grid */}
      <div className="grid grid-cols-3 gap-2">
        {/* Urgent Box */}
        <button
          onClick={() => onSelectCategory && onSelectCategory('urgent')}
          className={`bg-white border border-slate-200 rounded-lg p-2.5 text-center transition-all hover:bg-red-100/70 ${
            selectedCategory === 'urgent' ? 'ring-2 ring-red-500' : ''
          }`}
        >
          <div className="text-[10px] uppercase font-bold text-red-600 tracking-wider">Urgent</div>
          <div className="text-xl font-bold text-red-700 mt-0.5">{distribution.urgentCount}</div>
          <div className="text-[11px] text-red-700 font-medium">{distribution.urgentPercent}%</div>
        </button>

        {/* Moderate Box */}
        <button
          onClick={() => onSelectCategory && onSelectCategory('moderate')}
          className={`bg-white border border-slate-200 rounded-lg p-2.5 text-center transition-all hover:bg-amber-100/70 ${
            selectedCategory === 'moderate' ? 'ring-2 ring-amber-500' : ''
          }`}
        >
          <div className="text-[10px] uppercase font-bold text-amber-600 tracking-wider">Moderate</div>
          <div className="text-xl font-bold text-amber-700 mt-0.5">{distribution.moderateCount}</div>
          <div className="text-[11px] text-amber-700 font-medium">{distribution.moderatePercent}%</div>
        </button>

        {/* Routine Box */}
        <button
          onClick={() => onSelectCategory && onSelectCategory('normal')}
          className={`bg-white border border-slate-200 rounded-lg p-2.5 text-center transition-all hover:bg-emerald-100/70 ${
            selectedCategory === 'normal' ? 'ring-2 ring-emerald-500' : ''
          }`}
        >
          <div className="text-[10px] uppercase font-bold text-emerald-600 tracking-wider">Routine</div>
          <div className="text-xl font-bold text-emerald-700 mt-0.5">{distribution.normalCount}</div>
          <div className="text-[11px] text-emerald-700 font-medium">{distribution.normalPercent}%</div>
        </button>
      </div>

      {/* Proportional Stacked Progress Bar */}
      <div className="space-y-1.5">
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
          <div
            className="bg-red-600 h-full transition-all duration-300"
            style={{ width: `${distribution.urgentPercent}%` }}
            title={`Urgent: ${distribution.urgentPercent}% (${distribution.urgentCount} cases)`}
          />
          <div
            className="bg-amber-500 h-full transition-all duration-300"
            style={{ width: `${distribution.moderatePercent}%` }}
            title={`Moderate: ${distribution.moderatePercent}% (${distribution.moderateCount} cases)`}
          />
          <div
            className="bg-emerald-500 h-full transition-all duration-300"
            style={{ width: `${distribution.normalPercent}%` }}
            title={`Routine: ${distribution.normalPercent}% (${distribution.normalCount} cases)`}
          />
        </div>
        <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      </div>
    </div>
  );
};

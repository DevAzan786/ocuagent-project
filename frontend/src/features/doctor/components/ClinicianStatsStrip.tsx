import React from 'react';
import { ClinicianStats } from '../types/dashboard';

interface ClinicianStatsStripProps {
  stats: ClinicianStats;
  selectedFilter?: string;
  onFilterSelect?: (filter: string) => void;
}

export const ClinicianStatsStrip: React.FC<ClinicianStatsStripProps> = ({
  stats,
  selectedFilter,
  onFilterSelect,
}) => {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {/* Card 1: Patients Today */}
      <div
        role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onFilterSelect?.('all'); } }}
        onClick={() => onFilterSelect?.('all')}
        className={`metric-card flex flex-col justify-between cursor-pointer transition-colors hover:bg-slate-50 ${
          selectedFilter === 'all' ? 'ring-1 ring-teal-700' : ''
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 shrink-0 whitespace-nowrap">
            PATIENTS TODAY
          </span>
          <span aria-hidden="true" className="material-symbols-outlined text-slate-400 text-[20px] shrink-0">
            group
          </span>
        </div>
        <div className="mt-2">
          <div className="metric-value leading-tight flex items-center">
            {stats.patientsToday}
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"></span>
            <span className="truncate">Scheduled OPD list</span>
          </div>
        </div>
      </div>

      {/* Card 2: Urgent · Review */}
      <div
        role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onFilterSelect?.('urgent'); } }}
        onClick={() => onFilterSelect?.('urgent')}
        className={`metric-card flex flex-col justify-between cursor-pointer transition-colors hover:bg-slate-50 ${
          selectedFilter === 'urgent' ? 'ring-1 ring-teal-700' : ''
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-red-600 shrink-0 whitespace-nowrap">
            URGENT · REVIEW
          </span>
          <span aria-hidden="true" className="material-symbols-outlined text-red-600 text-[20px] shrink-0">
            priority_high
          </span>
        </div>
        <div className="mt-2">
          <div className="metric-value leading-tight flex items-center">
            {stats.urgentReview}
          </div>
          <div className="text-xs text-red-600 mt-1 flex items-center gap-1.5 font-medium truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0"></span>
            <span className="truncate">Immediate intervention flagged</span>
          </div>
        </div>
      </div>

      {/* Card 3: Ready for Sign-off */}
      <div
        role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onFilterSelect?.('signoff'); } }}
        onClick={() => onFilterSelect?.('signoff')}
        className={`metric-card flex flex-col justify-between cursor-pointer transition-colors hover:bg-slate-50 ${
          selectedFilter === 'signoff' ? 'ring-1 ring-teal-700' : ''
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-amber-700 shrink-0 whitespace-nowrap">
            READY FOR SIGNOFF
          </span>
          <span aria-hidden="true" className="material-symbols-outlined text-amber-500 text-[20px] shrink-0">
            assignment_turned_in
          </span>
        </div>
        <div className="mt-2">
          <div className="metric-value leading-tight flex items-center">
            {stats.readyForSignoff}
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
            <span className="truncate">Diagnostic summary ready</span>
          </div>
        </div>
      </div>

      {/* Card 4: Completed & Discharged */}
      <div
        role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onFilterSelect?.('completed'); } }}
        onClick={() => onFilterSelect?.('completed')}
        className={`metric-card flex flex-col justify-between cursor-pointer transition-colors hover:bg-slate-50 ${
          selectedFilter === 'completed' ? 'ring-1 ring-teal-700' : ''
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-emerald-700 shrink-0 whitespace-nowrap">
            COMPLETED &amp; DISCHARGED
          </span>
          <span aria-hidden="true" className="material-symbols-outlined text-emerald-500 text-[20px] shrink-0">
            check_circle
          </span>
        </div>
        <div className="mt-2">
          <div className="metric-value leading-tight flex items-center">
            {stats.completedDischarged}
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
            <span className="truncate">Signoffs finalized today</span>
          </div>
        </div>
      </div>
    </section>
  );
};

import React from 'react';
import { SlaSummary } from '../types/worklist';

interface SlaTrackerRowProps {
  summary: SlaSummary;
  normalCount?: number;
  onUrgentFilterClick?: () => void;
  onModerateFilterClick?: () => void;
  onSignoffFilterClick?: () => void;
  onNormalFilterClick?: () => void;
  activeFilter?: 'urgent' | 'moderate' | 'normal' | 'all_signoffs' | string;
  showUrgentCard?: boolean;
}

export const SlaTrackerRow: React.FC<SlaTrackerRowProps> = ({
  summary,
  normalCount = 3,
  onUrgentFilterClick,
  onModerateFilterClick,
  onSignoffFilterClick,
  onNormalFilterClick,
  activeFilter,
  showUrgentCard = false,
}) => {
  const urgentCountdownText = 'Policy pending';
  // If showUrgentCard is true (e.g. on Urgent Triage queue screen)
  if (showUrgentCard) {
    return (
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full">
        {/* Card 1: Urgent · Review */}
        <div
          role="button"
          tabIndex={0}
          onClick={onUrgentFilterClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onUrgentFilterClick?.();
            }
          }}
          className={`metric-card flex flex-col justify-between cursor-pointer transition-colors hover:bg-slate-50 ${
            activeFilter === 'urgent' ? 'ring-1 ring-teal-700' : ''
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
            <div className="metric-value leading-tight flex items-center justify-between">
              <span>{summary.urgentPending}</span>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                {urgentCountdownText}
              </span>
            </div>
            <div className="text-xs text-red-600 mt-1 flex items-center gap-1.5 font-medium truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0"></span>
              <span className="truncate">Urgent priority</span>
            </div>
          </div>
        </div>

        {/* Card 2: Moderate · Review */}
        <div
          role="button"
          tabIndex={0}
          onClick={onModerateFilterClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onModerateFilterClick?.();
            }
          }}
          className={`metric-card flex flex-col justify-between cursor-pointer transition-colors hover:bg-slate-50 ${
            activeFilter === 'moderate' ? 'ring-1 ring-teal-700' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-amber-700 shrink-0 whitespace-nowrap">
              MODERATE · REVIEW
            </span>
            <span aria-hidden="true" className="material-symbols-outlined text-amber-500 text-[20px] shrink-0">
              schedule
            </span>
          </div>
          <div className="mt-2">
            <div className="metric-value leading-tight flex items-center justify-between">
              <span>{summary.moderatePending}</span>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                ≤ 48h SLA
              </span>
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
              <span className="truncate">Diagnostic summary ready</span>
            </div>
          </div>
        </div>

        {/* Card 3: Ready for Sign-off */}
        <div
          role="button"
          tabIndex={0}
          onClick={onSignoffFilterClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSignoffFilterClick?.();
            }
          }}
          className={`metric-card flex flex-col justify-between cursor-pointer transition-colors hover:bg-slate-50 ${
            activeFilter === 'all_signoffs' ? 'ring-1 ring-teal-700' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-700 shrink-0 whitespace-nowrap">
              READY FOR SIGNOFF
            </span>
            <span aria-hidden="true" className="material-symbols-outlined text-emerald-500 text-[20px] shrink-0">
              assignment_turned_in
            </span>
          </div>
          <div className="mt-2">
            <div className="metric-value leading-tight flex items-center justify-between">
              <span>{summary.awaitingSignoff}</span>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                AI Verified
              </span>
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
              <span className="truncate">Awaiting physician review</span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Default: Patient Worklist Screen (All Pending Sign-offs is FIRST, Urgent removed)
  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full">
      {/* Card 1: All Pending Sign-offs (Moved to FIRST in place of Urgent cases) */}
      <div
        role="button"
        tabIndex={0}
        onClick={onSignoffFilterClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSignoffFilterClick?.();
          }
        }}
        className={`metric-card flex flex-col justify-between cursor-pointer transition-colors hover:bg-slate-50 ${
          activeFilter === 'all_signoffs' ? 'ring-1 ring-teal-700' : ''
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-emerald-700 shrink-0 whitespace-nowrap">
            ALL PENDING SIGNOFFS
          </span>
          <span aria-hidden="true" className="material-symbols-outlined text-emerald-500 text-[20px] shrink-0">
            assignment_turned_in
          </span>
        </div>
        <div className="mt-2">
          <div className="metric-value leading-tight flex items-center justify-between">
            <span>{summary.awaitingSignoff}</span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Full Queue
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
            <span className="truncate">All clinical signoffs pending</span>
          </div>
        </div>
      </div>

      {/* Card 2: Moderate · Review */}
      <div
        role="button"
        tabIndex={0}
        onClick={onModerateFilterClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onModerateFilterClick?.();
          }
        }}
        className={`metric-card flex flex-col justify-between cursor-pointer transition-colors hover:bg-slate-50 ${
          activeFilter === 'moderate' ? 'ring-1 ring-teal-700' : ''
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-amber-700 shrink-0 whitespace-nowrap">
            MODERATE · REVIEW
          </span>
          <span aria-hidden="true" className="material-symbols-outlined text-amber-500 text-[20px] shrink-0">
            schedule
          </span>
        </div>
        <div className="mt-2">
          <div className="metric-value leading-tight flex items-center justify-between">
            <span>{summary.moderatePending}</span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              ≤ 48h SLA
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
            <span className="truncate">Diagnostic summary ready</span>
          </div>
        </div>
      </div>

      {/* Card 3: Routine Followups */}
      <div
        role="button"
        tabIndex={0}
        onClick={onNormalFilterClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onNormalFilterClick?.();
          }
        }}
        className={`metric-card flex flex-col justify-between cursor-pointer transition-colors hover:bg-slate-50 ${
          activeFilter === 'normal' ? 'ring-1 ring-teal-700' : ''
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-teal-700 shrink-0 whitespace-nowrap">
            NORMAL · FOLLOW UPS
          </span>
          <span aria-hidden="true" className="material-symbols-outlined text-teal-600 text-[20px] shrink-0">
            check_circle
          </span>
        </div>
        <div className="mt-2">
          <div className="metric-value leading-tight flex items-center justify-between">
            <span>{normalCount}</span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
              Policy pending
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-600 shrink-0"></span>
            <span className="truncate">Routine follow ups on track</span>
          </div>
        </div>
      </div>
    </section>
  );
};

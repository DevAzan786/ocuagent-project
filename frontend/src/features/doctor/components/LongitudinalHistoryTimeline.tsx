import React from 'react';
import { LongitudinalEntry } from '../types/signoff';

interface LongitudinalHistoryTimelineProps {
  entries: LongitudinalEntry[];
  onOpenDeltaModal?: () => void;
}

export const LongitudinalHistoryTimeline: React.FC<LongitudinalHistoryTimelineProps> = ({
  entries,
  onOpenDeltaModal,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-[0px_1px_2px_0px_rgba(15,23,42,0.04)]">
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="material-symbols-outlined text-slate-700 text-[20px]">
            history
          </span>
          <h2 className="text-base font-semibold text-slate-900">Longitudinal History</h2>
        </div>
        <div className="flex items-center gap-2">
          {onOpenDeltaModal && (
            <button
              type="button"
              onClick={onOpenDeltaModal}
              className="h-7 px-2.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-md text-xs font-semibold flex items-center gap-1 transition shadow-2xs"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[15px]">compare</span>
              <span>Delta Map</span>
            </button>
          )}
          <span className="text-xs font-medium text-slate-500">
            {entries.length - 1} Prior Exams
          </span>
        </div>
      </div>

      {/* Shortened Single-Line Rapid Progression Alert Banner */}
      <div className="bg-amber-50 border border-amber-300 rounded-lg px-3 py-2.5 mb-5 flex items-center gap-2 text-xs text-amber-900 shadow-xs">
        <span aria-hidden="true" className="material-symbols-outlined text-amber-700 shrink-0 text-[18px]">
          warning
        </span>
        <div className="truncate">
          <strong className="font-bold">Rapid Progression Alert:</strong> Grade 1 to Grade 3
          transition detected in 13 months.
        </div>
      </div>

      {/* Vertical Step Timeline */}
      <div className="relative pl-6 space-y-5 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200">
        {entries.map((entry) => {
          const isRose = entry.badgeVariant === 'rose';
          const isAmber = entry.badgeVariant === 'amber';
          const isEmerald = entry.badgeVariant === 'emerald';

          const dotColor = isRose
            ? 'bg-rose-600 ring-4 ring-rose-100'
            : isAmber
            ? 'bg-amber-500 ring-4 ring-amber-100'
            : isEmerald
            ? 'bg-emerald-500 ring-4 ring-emerald-100'
            : 'bg-slate-300 ring-4 ring-slate-100';

          const badgeClasses = isRose
            ? 'text-rose-700 bg-rose-50 border-rose-200 font-bold'
            : isAmber
            ? 'text-amber-800 bg-amber-50 border-amber-200 font-medium'
            : isEmerald
            ? 'text-emerald-700 bg-emerald-50 border-emerald-200 font-medium'
            : 'text-slate-600 bg-slate-100 border-slate-200 font-medium';

          return (
            <div
              key={entry.id}
              className="relative text-xs flex items-start justify-between gap-3"
            >
              <span className={`absolute -left-6 top-1 w-2.5 h-2.5 rounded-full ${dotColor}`} />

              <div className="min-w-0 pr-2">
                <div
                  className={`font-semibold ${
                    entry.isCurrent ? 'font-bold text-slate-900' : 'text-slate-700'
                  }`}
                >
                  {entry.dateLabel}
                </div>
                <p className="text-slate-500 mt-0.5 leading-relaxed">{entry.description}</p>
              </div>

              <span
                className={`h-5 px-2 text-[11px] border rounded whitespace-nowrap shrink-0 inline-flex items-center ${badgeClasses}`}
              >
                {entry.badgeLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

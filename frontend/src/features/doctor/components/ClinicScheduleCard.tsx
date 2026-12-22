import React from 'react';
import { ScheduleSlot } from '../types/dashboard';

interface ClinicScheduleCardProps {
  slots: ScheduleSlot[];
  onOpenFullSchedule: () => void;
  onSelectSlot?: (slot: ScheduleSlot) => void;
}

export const ClinicScheduleCard: React.FC<ClinicScheduleCardProps> = ({
  slots,
  onOpenFullSchedule,
  onSelectSlot,
}) => {
  // Show first 5 items on the card
  const displaySlots = slots.slice(0, 5);

  return (
    <div className="p-4 border border-slate-200 rounded-xl bg-white shadow-sm space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div className="flex items-center gap-1.5">
          <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-slate-500">
            calendar_month
          </span>
          <h3 className="text-sm font-semibold text-slate-900">Today's Clinic Schedule</h3>
        </div>
        <span className="text-xs text-slate-500 font-medium">Room 3 OPD</span>
      </div>

      {/* List rows */}
      <div className="divide-y divide-slate-100">
        {displaySlots.map((slot) => {
          const isNow = slot.status === 'NOW';
          const isDone = slot.status === 'Done';

          return (
            <div
              key={slot.id}
              onClick={() => onSelectSlot && onSelectSlot(slot)}
              className={`py-2.5 flex items-center justify-between gap-3 cursor-pointer rounded px-1 transition-colors hover:bg-slate-50 ${
                isDone ? 'opacity-70' : ''
              }`}
            >
              <span
                className={`w-16 shrink-0 text-xs font-mono font-semibold ${
                  isDone ? 'text-slate-600' : isNow ? 'text-amber-800' : 'text-slate-700'
                }`}
              >
                {slot.time}
              </span>

              <div className="flex-1 min-w-0">
                <div
                  className={`text-xs font-semibold truncate ${
                    isDone ? 'text-slate-600 line-through' : 'text-slate-900'
                  }`}
                >
                  {slot.patientName}
                </div>
                <div className="text-[11px] text-slate-500 truncate">{slot.visitReason}</div>
              </div>

              <span
                className={`min-w-[70px] text-center shrink-0 px-2 py-0.5 text-[11px] font-semibold rounded-full whitespace-nowrap border ${
                  isNow
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : isDone
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {slot.status}
              </span>
            </div>
          );
        })}
      </div>

      {/* Bottom Link to open full schedule */}
      <button
        onClick={onOpenFullSchedule}
        className="w-full text-xs font-semibold text-teal-700 hover:text-teal-800 text-center py-2 border-t border-slate-100 mt-2 block transition-colors hover:bg-teal-50/40 rounded"
      >
        View Full Daily Schedule ({slots.length} slots)
      </button>
    </div>
  );
};

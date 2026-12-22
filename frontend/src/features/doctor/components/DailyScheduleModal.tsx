import { useDialog } from '../../../components/common/useDialog';
import React, { useState } from 'react';
import { ScheduleSlot } from '../types/dashboard';

interface DailyScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  slots: ScheduleSlot[];
  onSelectSlotPatient?: (slot: ScheduleSlot) => void;
}

export const DailyScheduleModal: React.FC<DailyScheduleModalProps> = ({
  isOpen,
  onClose,
  slots,
  onSelectSlotPatient,
}) => {
  const [filter, setFilter] = useState<'all' | 'now' | 'upcoming' | 'done'>('all');
  const [search, setSearch] = useState('');

  const dialog = useDialog(isOpen, onClose);

  if (!isOpen) return null;

  const filteredSlots = slots.filter((slot) => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'now' && slot.status === 'NOW') ||
      (filter === 'upcoming' && slot.status === 'Upcoming') ||
      (filter === 'done' && slot.status === 'Done');

    const matchesSearch =
      slot.patientName.toLowerCase().includes(search.toLowerCase()) ||
      slot.mrn.toLowerCase().includes(search.toLowerCase()) ||
      slot.visitReason.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <div {...dialog} aria-label="Daily Schedule" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-2xl max-h-[calc(100dvh-2rem)] overflow-y-auto w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-teal-700 text-white flex items-center justify-center shadow-sm">
              <span aria-hidden="true" className="material-symbols-outlined text-[20px]">calendar_month</span>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Today's Clinic Schedule</h2>
              <p className="text-xs text-slate-500">Room 3 OPD · 18 Total Appointments Scheduled</p>
            </div>
          </div>
          <button
            aria-label="Close dialog" onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Filters and Search Bar */}
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
            {(['all', 'now', 'upcoming', 'done'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 rounded-md text-xs font-semibold capitalize transition-all ${
                  filter === tab
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab === 'now' ? 'Current (NOW)' : tab}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-60">
            <span aria-hidden="true" className="material-symbols-outlined absolute left-2.5 top-2 text-[16px] text-slate-400">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search schedule..."
              className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
            />
          </div>
        </div>

        {/* Schedule List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2">
          {filteredSlots.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              No appointments matching your criteria.
            </div>
          ) : (
            filteredSlots.map((slot) => {
              const isNow = slot.status === 'NOW';
              const isDone = slot.status === 'Done';

              return (
                <div
                  key={slot.id}
                  className={`p-3 rounded-lg flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors ${
                    isNow ? 'bg-amber-50/50 border border-amber-200/60' : ''
                  }`}
                >
                  {/* Time */}
                  <span
                    className={`w-20 shrink-0 text-xs font-mono font-semibold ${
                      isDone ? 'text-slate-400' : isNow ? 'text-amber-800' : 'text-slate-700'
                    }`}
                  >
                    {slot.time}
                  </span>

                  {/* Patient Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-semibold truncate ${
                          isDone ? 'text-slate-500 line-through' : 'text-slate-900'
                        }`}
                      >
                        {slot.patientName}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">({slot.mrn})</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                        {slot.eye}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">
                      {slot.visitReason}
                    </div>
                  </div>

                  {/* Status Badge & Action */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`min-w-[70px] text-center px-2 py-0.5 text-[11px] font-semibold rounded-full whitespace-nowrap border ${
                        isNow
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : isDone
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {slot.status}
                    </span>

                    {onSelectSlotPatient && (
                      <button
                        onClick={() => {
                          onSelectSlotPatient(slot);
                          onClose();
                        }}
                        className="p-1 text-slate-400 hover:text-teal-700 rounded hover:bg-slate-200/50"
                        title="View Patient Record"
                      >
                        <span aria-hidden="true" className="material-symbols-outlined text-base">chevron_right</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <span>Schedule synchronized with Hospital HIS</span>
          <button
            aria-label="Close dialog" onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

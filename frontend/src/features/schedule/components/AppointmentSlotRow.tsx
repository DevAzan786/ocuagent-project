import React, { useState, useEffect } from 'react';
import { AppointmentSlot } from '../types/schedule';

interface AppointmentSlotRowProps {
  slot: AppointmentSlot;
  isSelected?: boolean;
  onPrimaryAction: (slot: AppointmentSlot) => void;
  onCancelAppointment?: (slot: AppointmentSlot) => void;
  onSelectSlot?: (slot: AppointmentSlot) => void;
}

export const AppointmentSlotRow: React.FC<AppointmentSlotRowProps> = ({
  slot,
  isSelected = false,
  onPrimaryAction,
  onCancelAppointment,
  onSelectSlot,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  // Live ticking countdown for dilating (e.g. 5 mins = 300s)
  const [dilatingSecsRemaining, setDilatingSecsRemaining] = useState(
    (slot.dilatingMinutes ?? 5) * 60
  );
  // Live ticking counter for waiting lounge
  const [waitingSecsElapsed, setWaitingSecsElapsed] = useState(
    (slot.waitingMinutes ?? 12) * 60
  );

  useEffect(() => {
    if (slot.status === 'Dilating') {
      const timer = setInterval(() => {
        setDilatingSecsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    } else if (slot.status === 'Lounge') {
      const timer = setInterval(() => {
        setWaitingSecsElapsed((prev) => prev + 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [slot.status]);

  const isDone = slot.status === 'Done';
  const isInConsultation = slot.status === 'In Consultation';
  const isDilating = slot.status === 'Dilating';
  const isLounge = slot.status === 'Lounge';
  const isUpcoming = slot.status === 'Upcoming';
  const isAvailable = slot.status === 'Available';
  const isRequested = slot.status === 'Requested';
  const isCancelled = slot.status === 'Cancelled';
  const isPriority1 = slot.status === 'Priority 1' || slot.isUrgent;

  // Clean formatted time: 08:30 – 08:50 (strip AM/PM for dense display)
  const formatTime = (timeStr: string) => timeStr.replace(/\s*[AP]M/i, '').trim();
  const startTime = formatTime(slot.timeStart);
  const endTime = formatTime(slot.timeEnd);

  // Initials avatar
  const initials = slot.mrn ? slot.patientName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() : '+';

  // Row borders & backgrounds
  let rowClasses = 'bg-white hover:bg-slate-50/80 border-l-[3px] border-l-transparent';
  if (isDone) {
    rowClasses = 'bg-white hover:bg-slate-50/50 opacity-75 hover:opacity-100 border-l-[3px] border-l-transparent text-slate-500';
  } else if (isInConsultation) {
    rowClasses = 'bg-teal-50/40 hover:bg-teal-50/70 border-l-[3px] border-l-teal-600';
  } else if (isPriority1) {
    rowClasses = 'bg-white hover:bg-rose-50/30 border-l-[3px] border-l-rose-600';
  }

  if (isSelected && !isInConsultation) {
    rowClasses += ' ring-1 ring-teal-500/20 bg-teal-50/20';
  }

  // Live timer text
  const dilatingMins = Math.floor(dilatingSecsRemaining / 60);
  const dilatingSecs = dilatingSecsRemaining % 60;
  const dilatingCountdownText =
    dilatingSecsRemaining <= 0
      ? 'Ready'
      : `${dilatingMins}m ${dilatingSecs < 10 ? `0${dilatingSecs}` : dilatingSecs}s left`;

  const waitingMins = Math.floor(waitingSecsElapsed / 60);

  return (
    <div
      role="row"
      tabIndex={0}
      onClick={() => onSelectSlot && onSelectSlot(slot)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          onSelectSlot?.(slot);
        }
      }}
      className={`grid grid-cols-[110px_200px_1fr_135px_130px] items-center gap-3 px-4 py-2.5 text-xs transition-colors cursor-pointer border-b border-slate-100 last:border-b-0 focus:outline-none focus-visible:bg-slate-100/80 ${rowClasses}`}
    >
      {/* 1. Time Interval: One line with start stronger than end */}
      <div className="font-mono tabular-nums text-left select-none truncate">
        <span
          className={`font-semibold ${
            isInConsultation
              ? 'text-teal-900 font-bold'
              : isPriority1
              ? 'text-rose-700 font-bold'
              : isDone
              ? 'text-slate-500 font-medium'
              : 'text-slate-800'
          }`}
        >
          {startTime}
        </span>
        <span className="text-slate-500 font-normal"> to {endTime}</span>
      </div>

      {/* 2. Patient: Initials Avatar + Name + F · 45 · MRN-8841 */}
      <div className="min-w-0 pr-1 flex items-center gap-2.5">
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center shrink-0">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div
            className={`font-medium truncate ${
              isDone ? 'text-slate-600' : 'text-slate-900'
            }`}
          >
            {slot.patientName}
          </div>
          <div className="text-[11px] text-slate-500 font-mono truncate">
            {slot.mrn ? `${slot.gender} · ${slot.age} · ${slot.mrn}` : 'No patient assigned'}
          </div>
        </div>
      </div>

      {/* 3. Reason & Location: Bold visit type + muted location + AI flag chip */}
      <div className="min-w-0 pr-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className={`font-semibold truncate ${
              isPriority1
                ? 'text-rose-800'
                : isInConsultation
                ? 'text-slate-900'
                : isDone
                ? 'text-slate-600 font-medium'
                : 'text-slate-800'
            }`}
          >
            {slot.reason}
          </span>

          {/* AI Flag Chip */}
          {slot.aiFlag && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-mono font-medium bg-teal-50 text-teal-800 border border-teal-200 shrink-0">
              AI flagged {slot.aiFlag}
            </span>
          )}
        </div>

        <div className="text-[11px] text-slate-500 truncate mt-0.5">
          {slot.locationDetails}
        </div>
      </div>

      {/* 4. Status: Consistent pill style (dot + label) */}
      <div className="flex items-center min-w-0">
        {isDone && (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            <span>Done</span>
          </span>
        )}

        {isInConsultation && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-900 border border-teal-200 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-600 animate-pulse shrink-0" />
            <span>In consult</span>
          </span>
        )}

        {isDilating && (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200 truncate font-mono tabular-nums">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
            <span>Dilating · {dilatingCountdownText}</span>
          </span>
        )}

        {isLounge && (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200 truncate font-mono tabular-nums">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-500 shrink-0" />
            <span>Waiting · {waitingMins}m</span>
          </span>
        )}

        {isUpcoming && (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-white text-slate-600 border border-slate-200 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
            <span>Upcoming</span>
          </span>
        )}

        {isPriority1 && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse shrink-0" />
            <span>Priority 1</span>
          </span>
        )}
        {(isAvailable || isRequested || isCancelled) && (
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border truncate ${isRequested ? 'bg-amber-50 text-amber-800 border-amber-200' : isCancelled ? 'bg-slate-100 text-slate-600 border-slate-200' : 'bg-teal-50 text-teal-800 border-teal-200'}`}>
            {isAvailable ? 'Available for booking' : isRequested ? 'Needs confirmation' : 'Cancelled'}
          </span>
        )}
      </div>

      {/* 5. Actions: Single contextual button + kebab menu */}
      <div className="flex items-center justify-end gap-1.5 relative">
        {/* Next-best filled primary action (In Consultation) */}
        {isAvailable ? (
          <button type="button" disabled className="h-7.5 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-xs font-medium whitespace-nowrap cursor-default">
            <span>Open slot</span>
          </button>
        ) : isRequested ? (
          <button
            onClick={(e) => { e.stopPropagation(); onPrimaryAction(slot); }}
            className="h-7.5 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap"
          >
            <span>Confirm booking</span>
          </button>
        ) : isCancelled ? (
          <button type="button" disabled className="h-7.5 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-400 text-xs font-medium whitespace-nowrap cursor-default">
            <span>Cancelled</span>
          </button>
        ) : isInConsultation ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrimaryAction(slot);
            }}
            className="h-7.5 px-3 rounded-lg bg-teal-700 hover:bg-teal-800 active:scale-[0.99] text-white text-xs font-semibold shadow-2xs transition-all flex items-center gap-1 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <span>Open review</span>
          </button>
        ) : isPriority1 ? (
          // Fast-track filled red
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrimaryAction(slot);
            }}
            className="h-7.5 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 active:scale-[0.99] text-white text-xs font-semibold shadow-2xs transition-all flex items-center gap-1 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <span>Open review</span>
          </button>
        ) : isDone ? (
          // Completed row ghost button
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrimaryAction(slot);
            }}
            className="h-7.5 px-2.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 text-xs font-medium transition-colors whitespace-nowrap"
          >
            <span>Open review</span>
          </button>
        ) : isDilating ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrimaryAction(slot);
            }}
            className="h-7.5 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors shadow-2xs whitespace-nowrap"
          >
            <span>Open review</span>
          </button>
        ) : isLounge ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrimaryAction(slot);
            }}
            className="h-7.5 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors shadow-2xs whitespace-nowrap"
          >
            <span>Open review</span>
          </button>
        ) : (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrimaryAction(slot);
            }}
            className="h-7.5 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors shadow-2xs whitespace-nowrap"
          >
            <span>Open review</span>
          </button>
        )}

        {/* Kebab Menu */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(!menuOpen);
            }}
            className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors"
            title="More options"
            aria-label="More options"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[17px]">more_vert</span>
          </button>

          {menuOpen && (
            <div
              className="absolute right-0 top-8 w-44 bg-white border border-slate-200 rounded-lg shadow-lg p-1 z-30 text-xs text-slate-700 animate-in fade-in zoom-in-95"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                disabled title="This action requires backend scheduling" onClick={() => setMenuOpen(false)}
                className="w-full text-left px-2.5 py-1.5 hover:bg-slate-50 rounded flex items-center gap-2"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-sm text-slate-400">schedule</span>
                <span>Reschedule Slot</span>
              </button>
              <button
                disabled title="This action requires backend scheduling" onClick={() => setMenuOpen(false)}
                className="w-full text-left px-2.5 py-1.5 hover:bg-slate-50 rounded flex items-center gap-2"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-sm text-slate-400">print</span>
                <span>Print Route Slip</span>
              </button>
              <button
                disabled={!slot.mrn || !slot.version || !onCancelAppointment}
                title={!slot.mrn ? 'Open availability is not an appointment' : undefined}
                onClick={() => {
                  setMenuOpen(false);
                  if (onCancelAppointment && slot.version && window.confirm('Cancel this appointment? The released slot will become available for patient booking.')) onCancelAppointment(slot);
                }}
                className="w-full text-left px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 disabled:text-slate-400 disabled:cursor-not-allowed rounded flex items-center gap-2 border-t border-slate-100 mt-0.5"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-sm text-rose-500">cancel</span>
                <span>Cancel Appointment</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

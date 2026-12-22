import React, { useState } from 'react';
import { RoomStaffResource } from '../types/schedule';

interface RoomResourcesCardProps {
  resources?: RoomStaffResource[];
  roomNumber?: string;
  onManageStaff?: () => void;
}

export const RoomResourcesCard: React.FC<RoomResourcesCardProps> = ({
  resources = [
    {
      role: 'Nurse',
      name: 'Elena Vance (RN)',
    },
    {
      role: 'Optometry Tech',
      name: 'Bilal S. (Tech)',
    },
    {
      role: 'Laser Bay 1',
      name: 'Ready & Calibrated',
      status: 'ready',
    },
  ],
  roomNumber = 'Room 3',
  onManageStaff,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs text-xs">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-1.5 font-semibold text-slate-700 hover:text-slate-900 text-left transition-colors"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[17px] text-slate-400">
            {isExpanded ? 'expand_less' : 'expand_more'}
          </span>
          <span className="text-xs font-semibold">{roomNumber} Resources &amp; Staff</span>
        </button>

        {onManageStaff && (
          <button
            onClick={onManageStaff}
            className="text-[11px] text-teal-700 hover:text-teal-900 font-medium hover:underline"
          >
            Manage
          </button>
        )}
      </div>

      {/* When collapsed: compact 1-line muted summary */}
      {!isExpanded && (
        <div className="mt-1.5 pl-6 text-[11px] text-slate-500 truncate">
          Elena Vance (RN) · Bilal S. (Tech) · Bay 1 Ready
        </div>
      )}

      {/* Expanded detailed lines */}
      {isExpanded && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 space-y-1.5 animate-in fade-in duration-150 pl-1">
          {resources.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between py-1 text-[11px]">
              <span className="text-slate-500">{item.role}</span>
              {item.status === 'ready' ? (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {item.name}
                </span>
              ) : (
                <span className="font-medium text-slate-800">{item.name}</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

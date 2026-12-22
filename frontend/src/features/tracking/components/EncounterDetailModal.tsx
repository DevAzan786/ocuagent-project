import { useDialog } from '../../../components/common/useDialog';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HistoricalEncounter } from '../types/tracking';

interface EncounterDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  encounter: HistoricalEncounter | null;
  patientName: string;
  mrn: string;
}

export const EncounterDetailModal: React.FC<EncounterDetailModalProps> = ({
  isOpen,
  onClose,
  encounter,
  patientName,
  mrn,
}) => {
  const navigate = useNavigate();

  const dialog = useDialog(isOpen && Boolean(encounter), onClose);

  if (!isOpen || !encounter) return null;

  return (
    <div {...dialog} aria-label="Encounter Detail"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-xs">
              <span aria-hidden="true" className="material-symbols-outlined text-2xl">visibility</span>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">{encounter.examTitle}</h2>
              <p className="text-xs text-slate-500">
                {patientName} · <span className="font-mono">{mrn}</span> · {encounter.date}
              </p>
            </div>
          </div>

          <button
            aria-label="Close dialog" onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <div>
              <span className="text-[10px] uppercase text-slate-500 font-bold block">
                Exam Timestamp
              </span>
              <span className="font-medium text-slate-900">
                {encounter.date} at {encounter.time}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase text-slate-500 font-bold block">
                Priority Tier
              </span>
              <span
                className={`font-bold inline-block px-2 py-0.5 rounded text-[11px] ${
                  encounter.priority === 'Urgent'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {encounter.priority}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] uppercase text-slate-500 font-bold block">
              Attending Clinician / Agent
            </span>
            <div className="text-slate-900 font-semibold">{encounter.clinicianName}</div>
            <div className="text-slate-500">{encounter.clinicianRole}</div>
          </div>

          <div className="space-y-1 pt-2 border-t border-slate-100">
            <span className="text-[10px] uppercase text-slate-500 font-bold block">
              Synthesized Findings
            </span>
            <div className="text-slate-900 font-bold text-sm">{encounter.findingTitle}</div>
            <p className="text-slate-600 mt-1 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
              {encounter.findingDetails}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={() => {
              onClose();
              navigate('/doctor/signoff');
            }}
            className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <span>Open in Clinical Signoff</span>
            <span aria-hidden="true" className="material-symbols-outlined text-sm">open_in_new</span>
          </button>

          <button
            aria-label="Close dialog" onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

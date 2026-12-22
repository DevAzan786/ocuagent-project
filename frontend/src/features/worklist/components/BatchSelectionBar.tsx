import { useDialog } from '../../../components/common/useDialog';
import React, { useState } from 'react';
import { WorklistPatientItem } from '../types/worklist';

interface BatchSelectionBarProps {
  selectedPatients: WorklistPatientItem[];
  onClearSelection: () => void;
  onConfirmSignBatch: (patients: WorklistPatientItem[]) => void;
}

export const BatchSelectionBar: React.FC<BatchSelectionBarProps> = ({
  selectedPatients,
  onClearSelection,
  onConfirmSignBatch,
}) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const dialog = useDialog(showConfirmModal && selectedPatients.length > 0, () => setShowConfirmModal(false));

  if (selectedPatients.length === 0) return null;

  const count = selectedPatients.length;

  return (
    <>
      {/* Floating Bottom Pill Action Bar */}
      <div
        role="region"
        aria-label="Bulk actions toolbar"
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl shadow-2xl flex flex-wrap justify-center max-w-[calc(100vw-2rem)] w-max items-center gap-3 sm:gap-4 border border-slate-700/80 animate-in fade-in slide-in-from-bottom-4 duration-150"
      >
        <div className="flex items-center gap-2 pr-2 border-r border-slate-700">
          <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
          <span className="text-xs sm:text-sm font-semibold font-mono tabular-nums whitespace-nowrap">
            {count} {count === 1 ? 'patient' : 'patients'} selected
          </span>
        </div>

        <button
          onClick={() => setShowConfirmModal(true)}
          className="h-8 px-3.5 bg-teal-600 hover:bg-teal-500 active:scale-[0.99] text-white rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[17px]">draw</span>
          <span>Sign &amp; Finalize</span>
        </button>

        <button
          onClick={onClearSelection}
          className="h-8 px-2.5 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
        >
          Clear
        </button>
      </div>

      {/* Confirmation Dialog before batch signing */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div
            {...dialog}
            aria-labelledby="batch-confirm-title"
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-150"
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50/50 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                  <span aria-hidden="true" className="material-symbols-outlined text-[22px]">verified</span>
                </div>
                <div>
                  <h3 id="batch-confirm-title" className="text-sm font-bold text-slate-900">
                    Selected case previewoff
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Batch signing is not connected. Review each of these {count} cases individually.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowConfirmModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Modal Body: Selected Patient List */}
            <div className="p-5 max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
              {selectedPatients.map((patient) => (
                <div key={patient.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-900">
                      {patient.patientName}{' '}
                      <span className="font-mono text-slate-500 font-normal">({patient.mrn})</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate max-w-xs">
                      {patient.aiAssessment} · {patient.aiConfidence}% conf.
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase shrink-0 ${
                      patient.priority === 'URGENT'
                        ? 'bg-rose-100 text-rose-700'
                        : patient.priority === 'MODERATE'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {patient.priority}
                  </span>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-200/60 transition-colors"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  setShowConfirmModal(false);
                  onConfirmSignBatch(selectedPatients);
                }}
                className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[17px]">draw</span>
                <span>Close preview</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

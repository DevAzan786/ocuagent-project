import React from 'react';

interface AutonomousProtocolStripProps {
  onPreviewPdf: () => void;
  onSignBatch: () => void;
}

export const AutonomousProtocolStrip: React.FC<AutonomousProtocolStripProps> = ({
  onPreviewPdf,
  onSignBatch,
}) => {
  return (
    <div className="bg-white border-l-4 border-l-teal-700 border-y border-r border-slate-200 p-4 rounded-xl shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shrink-0">
          <span aria-hidden="true" className="material-symbols-outlined text-[22px]">psychology</span>
        </div>
        <div>
          <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
            <span>Autonomous Decision Support Active</span>
            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 text-[10px] rounded-full font-bold border border-emerald-200">
              High Sensitivity Mode
            </span>
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            All 3 urgent classifications have been pre segmented with heatmaps and lesion counts
            ready for clinical signoff.
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 self-end md:self-auto">
        <button
          onClick={onPreviewPdf}
          className="px-3.5 py-1.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shadow-2xs"
        >
          Preview EHR PDF
        </button>
        <button
          onClick={onSignBatch}
          className="px-4 py-1.5 bg-teal-700 hover:bg-teal-800 active:scale-[0.99] text-white text-xs font-bold rounded-lg transition-all whitespace-nowrap shadow-2xs flex items-center gap-1.5"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[16px]">draw</span>
          <span>Sign &amp; Finalize Batch</span>
        </button>
      </div>
    </div>
  );
};

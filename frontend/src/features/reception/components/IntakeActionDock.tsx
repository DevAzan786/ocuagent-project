import React from 'react';

interface IntakeActionDockProps {
  onPauseDraft: () => void;
  onExportTranscript: () => void;
  onProceed: () => void;
}

export const IntakeActionDock: React.FC<IntakeActionDockProps> = ({
  onPauseDraft,
  onExportTranscript,
  onProceed,
}) => {
  return (
    <footer className="w-full bg-white border-t border-slate-200 py-3.5 sm:py-4 mt-auto">
      <div className="clinical-action-bar">
        
        {/* Left Secondary Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onPauseDraft}
            className="h-10 px-4 border border-slate-300 rounded-lg text-slate-700 bg-white hover:bg-slate-50 text-sm font-semibold transition-colors shadow-xs inline-flex items-center justify-center active:scale-[0.98]"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={onExportTranscript}
            className="h-10 px-3 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[18px]">download</span>
            <span>Export</span>
          </button>
        </div>

        {/* Right Primary Action */}
        <div>
          <button
            type="button"
            onClick={onProceed}
            className="h-10 bg-primary hover:bg-[#004f49] text-white font-semibold text-sm px-5 rounded-lg shadow-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <span>Fundus Capture</span>
            <span aria-hidden="true" className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>

      </div>
    </footer>
  );
};

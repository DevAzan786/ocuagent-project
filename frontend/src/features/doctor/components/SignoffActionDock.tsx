import React from 'react';

interface SignoffActionDockProps {
  onRejectCase: () => void;
  onModifyFindings: () => void;
  onSaveDraft: () => void;
  onSignAndFinalize: () => void;
  isSavingDraft?: boolean;
  closed?: boolean;
}

export const SignoffActionDock: React.FC<SignoffActionDockProps> = ({
  onRejectCase,
  onModifyFindings,
  onSaveDraft,
  onSignAndFinalize,
  isSavingDraft = false,
  closed = false,
}) => {
  return (
    <footer className="sticky bottom-0 z-30 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] py-2.5 sm:py-3 px-4 sm:px-6 lg:px-8 w-full no-print">
      <div className="max-w-[1600px] mx-auto flex flex-col xl:flex-row items-center justify-between gap-3">
        {/* Left: Secondary Clinical Actions */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button" disabled={closed || isSavingDraft}
            onClick={onRejectCase}
            className="h-9 sm:h-10 px-4 text-rose-700 hover:text-rose-800 bg-white hover:bg-rose-50 active:bg-rose-100 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap border border-rose-200 cursor-pointer shadow-2xs inline-flex items-center justify-center gap-2"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-rose-600">cancel</span>
            <span>Reject Case</span>
          </button>
          <button
            type="button" disabled={closed || isSavingDraft}
            onClick={onModifyFindings}
            className="h-9 sm:h-10 px-4 text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 active:bg-slate-100 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap border border-slate-300 cursor-pointer shadow-2xs inline-flex items-center justify-center gap-2"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-slate-600">tune</span>
            <span>Edit Findings</span>
          </button>
        </div>

        {/* Right: Draft Save & Primary Legal Sign-off */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <button
            type="button" disabled={closed || isSavingDraft}
            onClick={onSaveDraft}
            className="h-9 sm:h-10 px-4 sm:px-5 border border-slate-300 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 hover:text-slate-900 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shadow-2xs disabled:opacity-60 cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-slate-500">
              {isSavingDraft ? 'progress_activity' : 'save'}
            </span>
            <span>{isSavingDraft ? 'Saving…' : 'Save Draft'}</span>
          </button>

          <button
            type="button" disabled={closed || isSavingDraft}
            onClick={onSignAndFinalize}
            className="h-9 sm:h-10 px-3 sm:px-5 bg-teal-700 hover:bg-teal-800 active:bg-teal-900 active:scale-[0.99] text-white text-xs sm:text-sm font-bold rounded-lg shadow-sm inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[19px]">verified</span>
            <span>Approve Review</span>
          </button>
        </div>
      </div>
    </footer>
  );
};

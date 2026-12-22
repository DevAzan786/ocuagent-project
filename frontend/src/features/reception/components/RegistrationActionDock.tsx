import React from 'react';

interface RegistrationActionDockProps {
  onClear: () => void;
  onSaveDraft: () => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export const RegistrationActionDock: React.FC<RegistrationActionDockProps> = ({
  onClear,
  onSaveDraft,
  onSubmit,
  isSubmitting = false,
}) => {
  return (
    <footer className="w-full bg-white border-t border-slate-200 py-3.5 sm:py-4 mt-auto">
      <div className="clinical-action-bar">
        {/* Left: Clear text button */}
        <div>
          <button
            type="button"
            onClick={onClear}
            className="px-3 py-2 text-sm font-medium text-slate-500 hover:text-rose-600 transition-colors rounded-lg hover:bg-slate-100 flex items-center gap-1.5"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[16px]">refresh</span>
            <span>Clear Form</span>
          </button>
        </div>

        {/* Right: Save Draft & Primary CTA */}
        <div className="flex flex-wrap items-center justify-end gap-2 ml-auto">
          <button
            type="button"
            onClick={onSaveDraft}
            className="h-10 px-4 text-sm font-semibold rounded-lg border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 transition-colors shadow-xs active:scale-[0.98]"
          >
            Save Draft
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isSubmitting}
            className="h-10 px-5 text-sm font-semibold rounded-lg bg-primary hover:bg-[#004f49] text-white shadow-sm transition-all active:scale-[0.98] flex items-center justify-center space-x-2"
          >
            <span>{isSubmitting ? 'Registering...' : 'Start Interview'}</span>
            <span aria-hidden="true" className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
      </div>
    </footer>
  );
};

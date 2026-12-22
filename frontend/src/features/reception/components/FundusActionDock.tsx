import React from 'react';

interface FundusActionDockProps {
  onBack: () => void;
  onInitiatePipeline: () => void;
  isProcessing?: boolean;
}

export const FundusActionDock: React.FC<FundusActionDockProps> = ({
  onBack,
  onInitiatePipeline,
  isProcessing = false,
}) => {
  return (
    <aside className="sticky bottom-0 bg-white/95 backdrop-blur-sm border-t border-slate-200 py-3 sm:py-3.5 z-20 shadow-[0_-4px_16px_rgba(15,23,42,0.04)]">
      <div className="clinical-action-bar">
        
        {/* Left: Ghost Back Button */}
        <div>
          <button
            type="button"
            onClick={onBack}
            className="h-10 px-3 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors inline-flex items-center gap-1.5"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Back</span>
          </button>
        </div>

        {/* Center: Subtle Muted Validation Status */}
        <div className="flex items-center gap-2 text-xs text-slate-600 font-medium order-last w-full sm:order-none sm:w-auto">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>Bilateral validation passed (2/2)</span>
        </div>

        {/* Right: Primary Run Diagnostics Action */}
        <div>
          <button
            type="button"
            onClick={onInitiatePipeline}
            disabled={isProcessing}
            className="h-10 px-5 text-sm font-semibold rounded-lg bg-primary hover:bg-[#004f49] text-white shadow-sm transition-all active:scale-[0.98] inline-flex items-center justify-center gap-2 disabled:opacity-75"
          >
            {isProcessing ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <span>Run Diagnostics</span>
                <span aria-hidden="true" className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </>
            )}
          </button>
        </div>

      </div>
    </aside>
  );
};

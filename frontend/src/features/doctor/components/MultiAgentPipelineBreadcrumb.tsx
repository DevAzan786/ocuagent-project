import React, { useState } from 'react';

interface MultiAgentPipelineBreadcrumbProps {
  currentStep?: number;
}

export const MultiAgentPipelineBreadcrumb: React.FC<MultiAgentPipelineBreadcrumbProps> = ({
  currentStep = 7,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const steps = [
    { number: 1, title: '1. Intake', sub: 'Intake Agent' },
    { number: 2, title: '2. History', sub: 'EHR Synthesis' },
    { number: 3, title: '3. Imaging', sub: 'Vision Agent' },
    { number: 4, title: '4. Diagnosis', sub: 'Pathology Agent' },
    { number: 5, title: '5. Triage', sub: 'Acuity Stratifier' },
    { number: 6, title: '6. Report', sub: 'Report Drafter' },
    { number: 7, title: '7. Doctor Review', sub: 'Human Sign Off' },
  ];

  return (
    <section className="bg-white border-b border-slate-200 px-4 sm:px-6 py-2 transition-all">
      <div className="max-w-[1600px] mx-auto flex flex-col gap-2">
        {/* Compact Status Baseline */}
        <div className="flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-bold text-slate-900">Multi Agent Pipeline:</span>
            <span className="text-slate-600 hidden sm:inline">
              6/6 Agents Succeeded · Latency: 842ms ·
            </span>
            <span className="text-teal-800 font-semibold bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
              Stage 7: Attending Sign Off
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 flex items-center gap-1 transition"
          >
            <span>{isExpanded ? 'Hide Trace' : 'View Pipeline Trace'}</span>
            <span aria-hidden="true" className="material-symbols-outlined text-[15px]">
              {isExpanded ? 'expand_less' : 'expand_more'}
            </span>
          </button>
        </div>

        {/* Expandable Trace Timeline */}
        {isExpanded && (
          <div className="pt-2 pb-1 min-w-[800px] overflow-x-auto grid grid-cols-7 gap-2 items-center border-t border-slate-100 animate-fadeIn">
            {steps.map((step, idx) => {
              const isCompleted = step.number < currentStep;
              const isActive = step.number === currentStep;

              return (
                <div key={step.number} className="flex items-center gap-2">
                  <div className="flex items-center gap-2 text-xs flex-1 min-w-0">
                    {isCompleted ? (
                      <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-[10px] shrink-0">
                        ✓
                      </span>
                    ) : isActive ? (
                      <span className="w-5 h-5 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold text-[10px] shrink-0 ring-2 ring-teal-200 shadow-2xs">
                        7
                      </span>
                    ) : (
                      <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-[10px] shrink-0">
                        {step.number}
                      </span>
                    )}

                    <div className="flex flex-col min-w-0">
                      <span
                        className={`text-[11px] truncate ${
                          isActive
                            ? 'font-bold text-teal-800'
                            : isCompleted
                            ? 'font-medium text-slate-700'
                            : 'text-slate-400'
                        }`}
                      >
                        {step.title}
                      </span>
                      <span className="text-[9px] text-slate-500 truncate">{step.sub}</span>
                    </div>
                  </div>

                  {idx < steps.length - 1 && (
                    <div className="h-[1px] bg-slate-200 flex-1 hidden sm:block"></div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

import React from 'react';
import { PipelineAgentStep } from '../types/pipeline';

interface AgentStepItemProps {
  step: PipelineAgentStep;
}

export const AgentStepItem: React.FC<AgentStepItemProps> = ({ step }) => {
  const isCompleted = step.status === 'completed';
  const isActive = step.status === 'active';

  if (isCompleted) {
    return (
      <div className="relative z-10 flex items-start gap-4 p-3.5 rounded-xl bg-white">
        <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0 shadow-xs">
          <span aria-hidden="true" className="material-symbols-outlined text-[18px]">check</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900 leading-snug">
              {step.name}
            </h2>
            {step.executionTime && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <span aria-hidden="true" className="material-symbols-outlined text-[13px]">check_circle</span>
                <span>{step.executionTime}</span>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 mt-0.5">{step.description}</p>
        </div>
      </div>
    );
  }

  if (isActive) {
    return (
      <div className="relative z-10 flex items-start gap-4 p-4 rounded-xl border border-teal-700 bg-teal-50/50">
        <div className="w-8 h-8 rounded-full bg-white border-2 border-teal-700 flex items-center justify-center shrink-0 relative shadow-xs">
          <div className="w-2.5 h-2.5 rounded-full bg-teal-700 animate-ping absolute"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-teal-700"></div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900 leading-snug">
                {step.name}
              </h2>
              <span className="px-2 py-0.5 bg-teal-700 text-white text-[10px] font-bold rounded uppercase tracking-wider">
                Active Step
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-900 border border-amber-300 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
              <span>Processing</span>
            </span>
          </div>

          <p className="text-xs text-slate-800 font-medium mt-1">
            {step.description}
          </p>

          {step.activeMessage && (
            <div className="mt-2.5 text-[11px] text-teal-900 font-medium flex items-center gap-2 bg-teal-100/70 border border-teal-200 px-3 py-1.5 rounded-lg">
              <span aria-hidden="true" className="material-symbols-outlined text-[15px] animate-spin text-teal-700">
                sync
              </span>
              <span>{step.activeMessage}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Queued state
  return (
    <div className="relative z-10 flex items-start gap-4 p-3.5 rounded-xl border border-slate-200 border-dashed bg-white/70 opacity-80">
      <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-300 text-slate-500 flex items-center justify-center shrink-0">
        <span aria-hidden="true" className="material-symbols-outlined text-[16px]">hourglass_empty</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-600 leading-snug">
            {step.name}
          </h2>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
            <span aria-hidden="true" className="material-symbols-outlined text-[12px] text-slate-400">schedule</span>
            <span>Queued</span>
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">{step.description}</p>
      </div>
    </div>
  );
};

import React from 'react';
import { PipelineAgentStep } from '../types/pipeline';
import { AgentStepItem } from './AgentStepItem';

interface PipelineOrchestrationCardProps {
  steps: PipelineAgentStep[];
  progressPercent: number;
  completedCount: number;
  estimatedSecondsRemaining: number;
  onRunInBackground: () => void;
  onOpenCaseSummary: () => void;
  onFastForward?: () => void;
  unavailable?: boolean;
}

export const PipelineOrchestrationCard: React.FC<PipelineOrchestrationCardProps> = ({
  steps,
  progressPercent,
  completedCount,
  estimatedSecondsRemaining,
  onRunInBackground,
  onOpenCaseSummary,
  onFastForward,
  unavailable = false,
}) => {
  const isComplete = progressPercent >= 100;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden ring-1 ring-slate-100">
      {/* Card Header & Progress Overview */}
      <div className="p-5 sm:p-6 border-b border-slate-100 bg-gradient-to-b from-slate-50/50 to-white">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-headline-md text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              Diagnostic Pipeline Orchestration
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Autonomous Clinical Reasoning Engine <span className="text-slate-300">·</span>{' '}
              Automated Fundus Screening
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold shrink-0 border border-slate-200">
              <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-teal-700">
                verified
              </span>
              <span>Clinical Protocol</span>
            </span>

            {/* Fast forward toggle */}
            {!isComplete && onFastForward && (
              <button
                onClick={onFastForward}
                className="hidden sm:inline-flex items-center gap-1 text-[11px] text-teal-700 hover:text-teal-900 font-semibold px-2 py-0.5 rounded hover:bg-teal-50"
                title="Fast forward simulated pipeline"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[14px]">fast_forward</span>
                <span>Fast-Forward</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar & ETA */}
        <div className="mt-5 sm:mt-6">
          <div className="flex flex-wrap gap-2 items-center justify-between text-xs mb-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800">
                Pipeline Execution: {progressPercent}% Complete
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                ({completedCount} of {steps.length} completed)
              </span>
            </div>

            {isComplete ? (
              <span className="font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 inline-flex items-center gap-1">
                <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-emerald-600">
                  check_circle
                </span>
                <span>Complete</span>
              </span>
            ) : (
              <span className="font-semibold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200 inline-flex items-center gap-1">
                <span aria-hidden="true" className={`material-symbols-outlined text-[13px] text-teal-700 ${unavailable ? '' : 'animate-spin'}`}>
                  sync
                </span>
                <span>{unavailable ? 'Analysis unavailable' : `Estimated ~${estimatedSecondsRemaining}s remaining`}</span>
              </span>
            )}
          </div>

          {/* Shimmer progress bar */}
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden relative border border-slate-200/60 shadow-inner">
            <div
              className={`h-full rounded-full relative overflow-hidden transition-all duration-500 ${
                isComplete ? 'bg-emerald-600' : 'bg-gradient-to-r from-teal-600 to-teal-700'
              }`}
              style={{ width: `${progressPercent}%` }}
            >
              {!isComplete && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent w-full animate-pulse" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Agents Timeline Execution Stack */}
      <div className="p-5 sm:p-6 bg-slate-50/40">
        <div className="relative">
          {/* Connector Line */}
          <div className="absolute left-4 top-4 bottom-5 w-0.5 bg-slate-200 z-0"></div>

          <div className="space-y-3.5 relative z-10">
            {steps.map((step) => (
              <AgentStepItem key={step.id} step={step} />
            ))}
          </div>
        </div>
      </div>

      {unavailable && <p className="px-5 sm:px-6 py-3 text-sm text-slate-500">Image processing is not connected yet.</p>}
      {/* Physician-in-the-Loop Gateway Alert Banner */}
      <div className="px-5 sm:px-6 py-3.5 bg-gradient-to-r from-teal-50/70 to-slate-50 border-t border-slate-200 flex items-center gap-3">
        <div className="w-7 h-7 rounded-full bg-teal-100 flex items-center justify-center text-teal-800 shrink-0">
          <span aria-hidden="true" className="material-symbols-outlined text-[18px]">verified_user</span>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">
          <strong className="font-bold text-slate-900">Physician in the Loop Gateway:</strong>{' '}
          Final diagnosis and treatment plan require signoff from{' '}
          <strong className="font-semibold text-slate-800">Dr. Rehan Ahmed</strong> prior to
          EHR commit.
        </p>
      </div>

      {/* Action Footer */}
      <div className="p-4 sm:p-6 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
        <button
          type="button"
          onClick={onRunInBackground}
          className="w-full sm:w-auto h-9 px-3.5 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 transition-all shadow-xs flex items-center justify-center gap-1.5"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[16px]">tab_unselected</span>
          <span>{unavailable ? 'Return to directory' : 'Background'}</span>
        </button>

        <div className="w-full sm:w-auto relative group">
          <button
            type="button"
            onClick={onOpenCaseSummary}
            disabled={!isComplete}
            className={`w-full sm:w-auto h-9 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm ${
              isComplete
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer active:scale-[0.99]'
                : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed select-none'
            }`}
          >
            <span>{isComplete ? 'Open Signoff' : 'Case Summary'}</span>
            <span aria-hidden="true" className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>

          {!isComplete && (
            <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block z-20">
              <div className="bg-slate-900 text-white text-[11px] font-medium py-1.5 px-3 rounded-lg shadow-lg whitespace-nowrap">
                Available once Triage &amp; Report finalize
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

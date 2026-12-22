import React from 'react';
import { DifferentialCandidate } from '../types/signoff';

interface DifferentialDiagnosesCardProps {
  candidates: DifferentialCandidate[];
}

export const DifferentialDiagnosesCard: React.FC<DifferentialDiagnosesCardProps> = ({
  candidates,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-[0px_1px_2px_0px_rgba(15,23,42,0.04)]">
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="material-symbols-outlined text-slate-700 text-[20px]">
            account_tree
          </span>
          <h2 className="text-base font-semibold text-slate-900">
            Differential Diagnoses Considered
          </h2>
        </div>
        <span className="text-xs font-medium text-slate-500">
          {candidates.length} Candidates Ranked
        </span>
      </div>

      {/* Candidate List */}
      <div className="space-y-4">
        {candidates.map((candidate) => (
          <div key={candidate.rank} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span
                className={`font-semibold ${
                  candidate.isPrimary ? 'text-slate-900 font-bold' : 'text-slate-700'
                }`}
              >
                {candidate.rank}. {candidate.title}
              </span>
              <span
                className={`text-xs sm:text-sm font-semibold w-12 text-right shrink-0 ${
                  candidate.isPrimary ? 'text-teal-700' : 'text-slate-700'
                }`}
              >
                {candidate.confidencePercent}%
              </span>
            </div>

            {/* Progress Bar */}
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-2.5 rounded-full transition-all duration-500 ${
                    candidate.isPrimary ? 'bg-teal-700' : 'bg-slate-400'
                  }`}
                  style={{ width: `${candidate.confidencePercent}%` }}
                />
              </div>
            </div>

            {/* Rationale text */}
            <p className="text-[11px] text-slate-500 leading-normal pt-0.5">
              {candidate.rationale}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

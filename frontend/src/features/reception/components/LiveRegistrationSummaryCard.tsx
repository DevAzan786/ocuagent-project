import React from 'react';
import { PatientRegistrationFormState, RiskTag } from '../types/registration';

interface LiveRegistrationSummaryCardProps {
  form: PatientRegistrationFormState;
  riskTags: RiskTag[];
}

export const LiveRegistrationSummaryCard: React.FC<LiveRegistrationSummaryCardProps> = ({
  form,
  riskTags,
}) => {
  // Compute initials dynamically from full name
  const initials = React.useMemo(() => {
    if (!form.fullName.trim()) return 'PT';
    const parts = form.fullName.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }, [form.fullName]);

  return (
    <aside className="sticky top-20 space-y-4">
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-[#0F172A] tracking-tight">Registration Summary</h2>
            <p className="text-[11px] text-[#64748B]">Real-time check-in preview</p>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FEFCE8] text-[#A16207] border border-[#FEF08A] flex items-center gap-1 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#CA8A04] animate-pulse" />
            <span>Drafting</span>
          </span>
        </div>

        {/* Patient Identity Strip */}
        <div className="flex items-center space-x-3 bg-[#F8FAFC] p-3 rounded-lg border border-[#E2E8F0]">
          <div className="w-10 h-10 rounded-lg bg-primary-container text-white flex items-center justify-center font-bold text-sm tracking-wider shadow-xs shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-xs sm:text-sm font-bold text-[#0F172A] truncate">
              {form.fullName.trim() || 'New Patient'}
            </h3>
            <p className="text-[11px] text-[#64748B] font-medium truncate">
              {form.gender}, {form.age || '--'} yrs · <span className="text-primary font-semibold">MRN Pending</span>
            </p>
            <p className="text-[11px] text-[#475569] font-mono mt-0.5 truncate">
              {form.phone || 'No phone entered'}
            </p>
          </div>
        </div>

        {/* Primary Complaint Preview — short truncated version without appending eye/duration */}
        <div className="bg-teal-50/60 border border-teal-200/80 rounded-lg p-3 space-y-1">
          <div className="flex items-center space-x-1.5 text-[11px] font-bold text-teal-800 uppercase tracking-wide">
            <span aria-hidden="true" className="material-symbols-outlined text-[14px]">visibility</span>
            <span>Primary Complaint</span>
          </div>
          <p className="text-xs text-teal-950 leading-relaxed font-medium line-clamp-2">
            {form.symptomsDescription.trim() || 'No visual complaints recorded yet.'}
          </p>
        </div>

        {/* Dynamic Risk Indicators */}
        <div className="space-y-1.5 pt-0.5">
          <h4 className="text-[11px] font-bold text-[#475569] uppercase tracking-wider">
            Risk Indicators
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {riskTags.length > 0 ? (
              riskTags.map((tag) => (
                <span
                  key={tag.id}
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${tag.bg} ${tag.text} border ${tag.border}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${tag.dot} mr-1`} />
                  <span>{tag.label}</span>
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500">No risk flags recorded.</span>
            )}
          </div>
        </div>

      </div>
    </aside>
  );
};

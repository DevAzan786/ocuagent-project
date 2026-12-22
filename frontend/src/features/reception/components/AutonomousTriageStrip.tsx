import React from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * AutonomousTriageStrip — AI triage queue assistant status banner.
 * Exact match to Stitch section.
 *
 * Fixes:
 * - "Open Intake" → navigates to /reception/intake/mrn-8841
 * - "View Reasoning Ledger" → placeholder for AI reasoning panel (future screen)
 */
export const AutonomousTriageStrip: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="rounded-lg bg-surface-container-lowest border-l-4 border-primary border-y border-r border-outline-variant/30 p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div className="flex items-center space-x-3">
        {/* AI Agent icon */}
        <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-primary shrink-0">
          <span aria-hidden="true" className="material-symbols-outlined text-[18px]">smart_toy</span>
        </div>
        <div>
          <div className="font-headline-sm text-headline-sm font-semibold text-on-surface flex items-center flex-wrap gap-2">
            <span>Intake Agent</span>

          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
            Review the patient history and capture the presenting symptoms before retinal imaging.
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-2 self-end md:self-auto shrink-0">
        {/* FIX: placeholder for reasoning ledger modal/panel (future feature) */}
        <button
          type="button"
          disabled title="Reasoning requires completed intake analysis"
          className="px-3 py-1.5 text-xs font-semibold text-on-surface-variant bg-surface hover:bg-surface-container border border-outline-variant/50 rounded-lg transition-colors"
        >
          View Reasoning Ledger
        </button>
        {/* FIX: routes to /reception/intake/mrn-8841 */}
        <button
          type="button"
          onClick={() => navigate('/reception/intake/mrn-8841')}
          className="px-3.5 py-1.5 text-xs font-semibold text-on-primary bg-primary hover:bg-[#004f49] rounded-lg transition-colors"
        >
          Open Intake
        </button>
      </div>
    </div>
  );
};

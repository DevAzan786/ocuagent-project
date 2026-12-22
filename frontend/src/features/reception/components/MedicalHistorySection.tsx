import React from 'react';
import { PatientRegistrationFormState, RiskTag } from '../types/registration';

interface MedicalHistorySectionProps {
  form: PatientRegistrationFormState;
  onChange: (key: keyof PatientRegistrationFormState, value: string) => void;
  riskTags: RiskTag[];
}

export const MedicalHistorySection: React.FC<MedicalHistorySectionProps> = ({
  form,
  onChange,
  riskTags: _riskTags,
}) => {
  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2 text-slate-800">
          <span aria-hidden="true" className="material-symbols-outlined text-[17px] text-teal-700">monitor_heart</span>
          <h2 className="text-sm font-semibold text-slate-900 tracking-tight">
            3. Medical History &amp; Chronic Conditions
          </h2>
        </div>
      </div>

      {/* Grid Inputs */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          {/* Diabetes Status */}
          <div>
            <label htmlFor="reg-diabetes" className="block text-xs font-semibold text-[#334155] mb-1">
              Diabetes Status
            </label>
            <input
              id="reg-diabetes"
              type="text"
              value={form.diabetesStatus}
              onChange={(e) => onChange('diabetesStatus', e.target.value)}
              placeholder="e.g. Type 2 - 8 years"
              className="w-full bg-white border border-[#CBD5E1] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
            />
          </div>

          {/* Blood Pressure */}
          <div>
            <label htmlFor="reg-bp" className="block text-xs font-semibold text-[#334155] mb-1">
              Blood Pressure
            </label>
            <input
              id="reg-bp"
              type="text"
              value={form.bloodPressure}
              onChange={(e) => onChange('bloodPressure', e.target.value)}
              placeholder="e.g. Controlled (Normotensive)"
              className="w-full bg-white border border-[#CBD5E1] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
            />
          </div>
        </div>

        {/* Previous Eye History — Full-width to avoid any text truncation */}
        <div>
          <label htmlFor="reg-eyehistory" className="block text-xs font-semibold text-[#334155] mb-1">
            Previous Eye History
          </label>
          <input
            id="reg-eyehistory"
            type="text"
            value={form.eyeHistory}
            onChange={(e) => onChange('eyeHistory', e.target.value)}
            placeholder="e.g. DR Grade 1 (2024) · Missed Follow-up"
            className="w-full bg-white border border-[#CBD5E1] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
          />
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { EyeAffectedType, PatientRegistrationFormState } from '../types/registration';

interface ChiefComplaintSectionProps {
  form: PatientRegistrationFormState;
  onChange: (key: keyof PatientRegistrationFormState, value: string) => void;
  onEyeChange: (eye: EyeAffectedType) => void;
  errors?: Partial<Record<keyof PatientRegistrationFormState, string>>;
}

export const ChiefComplaintSection: React.FC<ChiefComplaintSectionProps> = ({
  form,
  onChange,
  onEyeChange,
  errors = {},
}) => {
  const eyeOptions: { label: string; sub: string; value: EyeAffectedType }[] = [
    { label: 'Right Eye', sub: '(OD)', value: 'OD' },
    { label: 'Left Eye', sub: '(OS)', value: 'OS' },
    { label: 'Bilateral', sub: '(OU)', value: 'OU' },
  ];

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2 text-slate-800">
          <span aria-hidden="true" className="material-symbols-outlined text-[17px] text-teal-700">visibility</span>
          <h2 className="text-sm font-semibold text-slate-900 tracking-tight">2. Chief Ophthalmic Complaint</h2>
        </div>
      </div>

      <div className="space-y-4">
        {/* Presenting Symptoms Description */}
        <div>
          <label htmlFor="reg-symptoms" className="block text-xs font-semibold text-[#334155] mb-1">
            Presenting Symptoms Description <span className="text-rose-700">*</span>
          </label>
          <textarea
            id="reg-symptoms" aria-required="true" aria-invalid={Boolean(errors.symptomsDescription)} aria-describedby={errors.symptomsDescription ? "reg-symptoms-error" : undefined}
            rows={3}
            value={form.symptomsDescription}
            onChange={(e) => onChange('symptomsDescription', e.target.value)}
            placeholder="Describe visual symptoms (e.g. blurry vision, flashes, floaters, sudden vision loss)..."
            className={`w-full bg-white border ${
              errors.symptomsDescription ? 'border-rose-400 ring-1 ring-rose-200' : 'border-[#CBD5E1]'
            } rounded-lg p-3 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all`}
          />
          {errors.symptomsDescription && (
            <p id="reg-symptoms-error" role="alert" className="mt-1 text-xs text-rose-600 font-medium">{errors.symptomsDescription}</p>
          )}
        </div>

        {/* Controls Row: Duration + Eye Affected */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {/* Duration */}
          <div>
            <label htmlFor="reg-duration" className="block text-xs font-semibold text-[#334155] mb-1">
              Duration of Chief Complaint
            </label>
            <select
              id="reg-duration"
              value={form.duration}
              onChange={(e) => onChange('duration', e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all cursor-pointer"
            >
              <option value="< 1 Week">&lt; 1 Week</option>
              <option value="1 to 2 Weeks">1 to 2 Weeks</option>
              <option value="3 Weeks">3 Weeks</option>
              <option value="1 to 3 Months">1 to 3 Months</option>
              <option value="> 3 Months (Chronic)">&gt; 3 Months (Chronic)</option>
            </select>
          </div>

          {/* Eye Affected Selector */}
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">
              Eye Affected
            </label>
            <div className="grid grid-cols-3 gap-2">
              {eyeOptions.map((opt) => {
                const isSelected = form.eyeAffected === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onEyeChange(opt.value)}
                    className={`py-2 px-2 text-xs rounded-lg border text-center transition-all ${
                      isSelected
                        ? 'border-primary bg-teal-50 text-primary font-semibold shadow-xs ring-1 ring-primary/30'
                        : 'border-[#CBD5E1] bg-white text-[#475569] font-medium hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span>{opt.label}</span>{' '}
                    <span className="text-[11px] font-mono opacity-80">{opt.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

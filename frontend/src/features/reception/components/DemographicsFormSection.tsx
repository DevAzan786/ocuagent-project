import React from 'react';
import { PatientRegistrationFormState } from '../types/registration';

interface DemographicsFormSectionProps {
  form: PatientRegistrationFormState;
  onChange: (key: keyof PatientRegistrationFormState, value: string) => void;
  errors?: Partial<Record<keyof PatientRegistrationFormState, string>>;
}

export const DemographicsFormSection: React.FC<DemographicsFormSectionProps> = ({
  form,
  onChange,
  errors = {},
}) => {
  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2 text-slate-800">
          <span aria-hidden="true" className="material-symbols-outlined text-[17px] text-teal-700">badge</span>
          <h2 className="text-sm font-semibold text-slate-900 tracking-tight">1. Patient Demographics</h2>
        </div>
      </div>

      {/* Grid Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
        {/* Full Name */}
        <div className="sm:col-span-2">
          <label htmlFor="reg-fullname" className="block text-xs font-semibold text-[#334155] mb-1">
            Full Name <span className="text-rose-700">*</span>
          </label>
          <input
            id="reg-fullname" aria-required="true" aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? "reg-fullname-error" : undefined}
            type="text"
            value={form.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
            placeholder="Patient full name"
            className={`w-full bg-white border ${
              errors.fullName ? 'border-rose-400 ring-1 ring-rose-200' : 'border-[#CBD5E1]'
            } rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all`}
          />
          {errors.fullName && (
            <p id="reg-fullname-error" role="alert" className="mt-1 text-xs text-rose-600 font-medium">{errors.fullName}</p>
          )}
        </div>

        {/* Age */}
        <div>
          <label htmlFor="reg-age" className="block text-xs font-semibold text-[#334155] mb-1">
            Age (Years) <span className="text-rose-700">*</span>
          </label>
          <input
            id="reg-age" aria-required="true" aria-invalid={Boolean(errors.age)} aria-describedby={errors.age ? "reg-age-error" : undefined}
            type="number"
            min="1"
            max="120"
            value={form.age}
            onChange={(e) => onChange('age', e.target.value)}
            placeholder="e.g. 45"
            className={`w-full bg-white border ${
              errors.age ? 'border-rose-400 ring-1 ring-rose-200' : 'border-[#CBD5E1]'
            } rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all`}
          />
          {errors.age && (
            <p id="reg-age-error" role="alert" className="mt-1 text-xs text-rose-600 font-medium">{errors.age}</p>
          )}
        </div>

        {/* Biological Gender */}
        <div>
          <label htmlFor="reg-gender" className="block text-xs font-semibold text-[#334155] mb-1">
            Biological Gender
          </label>
          <select
            id="reg-gender"
            value={form.gender}
            onChange={(e) => onChange('gender', e.target.value as 'Female' | 'Male' | 'Other')}
            className="w-full bg-white border border-[#CBD5E1] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all cursor-pointer"
          >
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Contact Number */}
        <div>
          <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#334155] mb-1">
            Contact Number <span className="text-rose-700">*</span>
          </label>
          <input
            id="reg-phone" aria-required="true" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "reg-phone-error" : undefined}
            type="tel"
            value={form.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            placeholder="e.g. +92 300 1234567"
            className={`w-full bg-white border ${
              errors.phone ? 'border-rose-400 ring-1 ring-rose-200' : 'border-[#CBD5E1]'
            } rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all`}
          />
          {errors.phone && (
            <p id="reg-phone-error" role="alert" className="mt-1 text-xs text-rose-600 font-medium">{errors.phone}</p>
          )}
        </div>

        {/* Referring Physician */}
        <div>
          <label htmlFor="reg-physician" className="block text-xs font-semibold text-[#334155] mb-1">
            Referring Physician / Clinic
          </label>
          <input
            id="reg-physician"
            type="text"
            value={form.referringPhysician}
            onChange={(e) => onChange('referringPhysician', e.target.value)}
            placeholder="e.g. Dr. Imran Ali (GP)"
            className="w-full bg-white border border-[#CBD5E1] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
          />
        </div>
      </div>
    </div>
  );
};

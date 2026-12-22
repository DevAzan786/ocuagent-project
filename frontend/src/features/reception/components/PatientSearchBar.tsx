import React, { useState } from 'react';

interface PatientSearchBarProps {
  onSearch: (query: string) => void;
  onExport: () => void;
  onRiskChange: (risk: string) => void;
}

export const PatientSearchBar: React.FC<PatientSearchBarProps> = ({ onSearch, onExport, onRiskChange }) => {
  const [query, setQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [doctorFilter, setDoctorFilter] = useState('');

  const handleClear = () => {
    setQuery('');
    onSearch('');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    onSearch(e.target.value);
  };

  return (
    <section className="space-y-3">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">

        {/* Search Input Bar — standard SaaS 36px height */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-outline">
            <span aria-hidden="true" className="material-symbols-outlined text-[18px]">search</span>
          </div>
          <input
            type="search"
            aria-label="Search patient registry"
            value={query}
            onChange={handleChange}
            placeholder="Search name, MRN, phone or condition..."
            className="w-full pl-9 pr-20 py-1.5 bg-white border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary shadow-xs transition-all placeholder:text-outline"
          />
          <div className="absolute inset-y-0 right-0 pr-2 flex items-center space-x-1.5">
            {/* Keyboard shortcut hint */}
            <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium text-on-surface-variant bg-surface-container border border-outline-variant/50 rounded">
              ⌘K
            </span>
            {query && (
              <button
                type="button"
                onClick={handleClear}
                className="text-outline hover:text-on-surface p-1 rounded hover:bg-surface-container"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[15px]">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Dropdowns & Export — compact SaaS menu buttons */}
        <div className="flex flex-wrap items-center gap-2">

          {/* Risk Level Dropdown */}
          <div className="relative">
            <select
              value={riskFilter}
              onChange={(e) => { setRiskFilter(e.target.value); onRiskChange(e.target.value); }}
              className="flex items-center appearance-none space-x-2 pl-8 pr-7 py-1.5 bg-white border border-outline-variant/60 rounded-lg text-xs sm:text-sm font-medium text-on-surface hover:bg-surface-container transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
              aria-label="Filter by risk level"
            >
              <option value="All">Risk Level: All</option>
              <option value="High">High Risk</option>
              <option value="Urgent">Urgent / Flagged</option>
              <option value="Routine">Routine</option>
              <option value="Surveillance">Surveillance</option>
            </select>
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[16px] text-outline pointer-events-none">
              tune
            </span>
            <span className="absolute right-1.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[15px] text-outline pointer-events-none">
              arrow_drop_down
            </span>
          </div>

          {/* Doctor / Clinic Dropdown */}
          <div className="relative">
            <select
              disabled
              title="Assigned clinic data is not available in this preview"
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              className="flex items-center appearance-none space-x-2 pl-8 pr-7 py-1.5 bg-white border border-outline-variant/60 rounded-lg text-xs sm:text-sm font-medium text-on-surface hover:bg-surface-container transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
              aria-label="Filter by assigned doctor or clinic"
            >
              <option value="">Assigned Doctor / Clinic</option>
              <option value="dr-rehan">Dr. Rehan Ahmed</option>
              <option value="retinology-1">Retinology Clinic 1</option>
              <option value="retinology-2">Retinology Clinic 2</option>
              <option value="glaucoma">Glaucoma Unit</option>
            </select>
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[16px] text-outline pointer-events-none">
              stethoscope
            </span>
            <span className="absolute right-1.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[15px] text-outline pointer-events-none">
              arrow_drop_down
            </span>
          </div>

          {/* Export CSV / HL7 */}
          <button
            type="button"
            onClick={onExport}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-outline-variant/60 rounded-lg text-xs font-semibold text-on-surface-variant hover:text-primary hover:border-primary transition-colors h-8"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[16px]">file_download</span>
            <span>Export</span>
          </button>
        </div>
      </div>
    </section>
  );
};

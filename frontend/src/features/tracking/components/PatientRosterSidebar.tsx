import React, { useState, useRef, useEffect } from 'react';
import { PatientRosterItem } from '../types/tracking';

export type SortOption = 'risk' | 'last_visit' | 'name';

interface PatientRosterSidebarProps {
  patients: PatientRosterItem[];
  selectedPatientId: string;
  onSelectPatient: (patient: PatientRosterItem) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  categoryFilter: string;
  onSelectCategory: (category: string) => void;
  selectedSort?: SortOption;
  onSelectSort?: (sort: SortOption) => void;
  selectedClinic?: string;
  onSelectClinic?: (clinic: string) => void;
}

export const PatientRosterSidebar: React.FC<PatientRosterSidebarProps> = ({
  patients,
  selectedPatientId,
  onSelectPatient,
  searchQuery,
  onSearchChange,
  categoryFilter,
  onSelectCategory,
  selectedSort = 'risk',
  onSelectSort,
  selectedClinic = 'All Clinics',
  onSelectClinic,
}) => {
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const filterMenuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close filter popover on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target as Node)) {
        setFilterMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation (ArrowUp, ArrowDown, Enter)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (patients.length === 0 || (e.target as HTMLElement).matches('input, select, textarea')) return;
    const currentIndex = patients.findIndex((p) => p.id === selectedPatientId);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = currentIndex < patients.length - 1 ? currentIndex + 1 : 0;
      onSelectPatient(patients[nextIndex]);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = currentIndex > 0 ? currentIndex - 1 : patients.length - 1;
      onSelectPatient(patients[prevIndex]);
    }
  };

  // Keyboard shortcut listener for ⌘K / Ctrl+K to focus roster search
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Compute category counts directly from source patient collection
  const allCount = patients.length;
  const drCount = patients.filter((p) => p.category === 'diabetic_retinopathy').length;
  const glaucomaCount = patients.filter((p) => p.category === 'glaucoma').length;
  const rapidCount = patients.filter((p) => p.isRapidFlagged).length;

  return (
    <aside
      onKeyDown={handleKeyDown}
      tabIndex={0}
      className="w-full md:w-80 lg:w-[330px] flex-shrink-0 bg-white border-r border-slate-200/90 flex flex-col max-h-[350px] md:max-h-none md:h-full overflow-hidden select-none focus:outline-none"
    >
      {/* ── Sticky Top Search & Filter Header ── */}
      <div className="p-3 border-b border-slate-200/90 bg-white space-y-2.5 shrink-0">
        {/* Search Bar with ⌘K Shortcut Hint */}
        <div className="relative">
          <span aria-hidden="true" className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
            search
          </span>
          <input
            ref={searchInputRef}
            type="search" aria-label="Search patient directory"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-8 pr-12 py-1.5 bg-slate-50/80 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700 transition-colors"
            placeholder="Search name, MRN, diagnosis..."
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[15px]">close</span>
              </button>
            ) : (
              <span className="px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[10px] font-mono text-slate-500">
                ⌘K
              </span>
            )}
          </div>
        </div>

        {/* Sort & Filter Controls Row */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          {/* Sort Control */}
          <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
            <span className="text-slate-500">Sort:</span>
            <select
              aria-label="Sort patients" value={selectedSort}
              onChange={(e) => onSelectSort && onSelectSort(e.target.value as SortOption)}
              className="bg-transparent text-slate-800 font-semibold cursor-pointer focus:outline-none hover:text-teal-800"
            >
              <option value="risk">Highest Risk</option>
              <option value="last_visit">Last Visit</option>
              <option value="name">Patient Name</option>
            </select>
          </div>

          {/* Filter Popover Trigger */}
          <div className="relative" ref={filterMenuRef}>
            <button
              type="button"
              onClick={() => setFilterMenuOpen(!filterMenuOpen)}
              className={`h-6 px-2 text-[11px] font-medium rounded-md border flex items-center gap-1 transition-colors ${
                selectedClinic !== 'All Clinics'
                  ? 'bg-teal-50 text-teal-800 border-teal-200 font-semibold'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
              title="Filter by clinic and parameters"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[13px]">filter_list</span>
              <span>{selectedClinic !== 'All Clinics' ? selectedClinic : 'Filter'}</span>
            </button>

            {filterMenuOpen && (
              <div className="absolute right-0 mt-1 w-52 bg-white border border-slate-200 rounded-xl shadow-lg p-2.5 z-40 text-xs animate-fadeIn space-y-2">
                <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  Clinic Location
                </div>
                <div className="space-y-1">
                  {['All Clinics', 'Main Eye Center', 'North Eye Clinic', 'Diabetic OPD 2'].map(
                    (clinic) => (
                      <button
                        key={clinic}
                        type="button"
                        onClick={() => {
                          if (onSelectClinic) onSelectClinic(clinic);
                          setFilterMenuOpen(false);
                        }}
                        className={`w-full text-left px-2 py-1 rounded-md text-xs transition-colors flex items-center justify-between ${
                          selectedClinic === clinic
                            ? 'bg-teal-50 text-teal-800 font-semibold'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span>{clinic}</span>
                        {selectedClinic === clinic && (
                          <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-teal-700">
                            check
                          </span>
                        )}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Compact Segmented Filter Chips with Neutral Badges */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100/80 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`py-1 rounded-md transition-colors text-[11px] flex items-center justify-center gap-1 ${
              categoryFilter === 'all'
                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>All</span>
            <span className="text-[10px] text-slate-600 font-mono">({allCount})</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectCategory('diabetic_retinopathy')}
            className={`py-1 rounded-md transition-colors text-[11px] flex items-center justify-center gap-1 ${
              categoryFilter === 'diabetic_retinopathy'
                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>DR</span>
            <span className="text-[10px] text-slate-600 font-mono">({drCount})</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectCategory('glaucoma')}
            className={`py-1 rounded-md transition-colors text-[11px] flex items-center justify-center gap-1 ${
              categoryFilter === 'glaucoma'
                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Glauc</span>
            <span className="text-[10px] text-slate-600 font-mono">({glaucomaCount})</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectCategory('rapid_flagged')}
            className={`py-1 rounded-md transition-colors text-[11px] flex items-center justify-center gap-1 ${
              categoryFilter === 'rapid_flagged'
                ? 'bg-white text-rose-700 shadow-2xs font-semibold'
                : 'text-rose-700 hover:text-rose-900'
            }`}
          >
            <span>Rapid</span>
            <span className="text-[10px] text-rose-700 font-mono">({rapidCount})</span>
          </button>
        </div>
      </div>

      {/* ── Internally Scrolling Roster List ── */}
      <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll divide-y divide-slate-100">
        {patients.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 space-y-2">
            <span aria-hidden="true" className="material-symbols-outlined text-3xl text-slate-300">person_off</span>
            <div className="font-medium text-slate-600">No matching patients</div>
            <p className="text-[11px]">Adjust your search query or reset filter category.</p>
          </div>
        ) : (
          patients.map((patient) => {
            const isSelected = patient.id === selectedPatientId;
            const isRapid = patient.isRapidFlagged || patient.trendType === 'rapid';
            const isStable = patient.trendType === 'stable' || patient.trendType === 'stationary';

            // Dot color based on status
            const dotColor = isRapid
              ? 'bg-rose-500'
              : isStable
              ? 'bg-emerald-500'
              : 'bg-amber-500';

            // Trend Icon
            const trendIcon = isRapid
              ? { name: 'trending_up', color: 'text-rose-600' }
              : isStable
              ? { name: 'remove', color: 'text-slate-400' }
              : { name: 'trending_flat', color: 'text-amber-600' };

            const initials = patient.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .substring(0, 2);

            return (
              <div
                key={patient.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectPatient(patient); } }}
                onClick={() => onSelectPatient(patient)}
                className={`p-3 cursor-pointer transition-colors flex items-start gap-2.5 ${
                  isSelected
                    ? 'bg-teal-50/70 border-l-[3px] border-l-teal-700 font-medium'
                    : 'bg-white border-l-[3px] border-l-transparent hover:bg-slate-50/80'
                }`}
              >
                {/* 32px Initials Avatar */}
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs ${
                    isRapid
                      ? 'bg-rose-50 text-rose-700 border border-rose-200/80'
                      : 'bg-slate-100 text-slate-700 border border-slate-200/80'
                  }`}
                >
                  {initials}
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  {/* Name and Last Visit Date */}
                  <div className="flex items-baseline justify-between gap-1">
                    <span
                      className={`text-xs truncate ${
                        isSelected
                          ? 'font-bold text-slate-900'
                          : 'font-semibold text-slate-800'
                      }`}
                    >
                      {patient.name}
                    </span>
                    <span className="text-[10px] text-slate-500 tabular-nums shrink-0 font-normal">
                      {patient.lastExamDate.split(',')[0]}
                    </span>
                  </div>

                  {/* Age · Sex · MRN in Muted Mono */}
                  <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1.5">
                    <span>
                      {patient.age}y · {patient.gender === 'Female' ? 'F' : 'M'}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="text-slate-600 font-semibold">{patient.mrn}</span>
                  </div>

                  {/* Status Line: Plain text diagnosis with colored dot + Trend Icon */}
                  <div className="flex items-center justify-between gap-1.5 pt-0.5">
                    <div
                      className="flex items-center gap-1.5 min-w-0"
                      title={patient.currentDiagnosis}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                      <span className="text-[11px] text-slate-600 truncate font-normal">
                        {patient.currentDiagnosis}
                      </span>
                    </div>

                    {/* Trend Icon */}
                    <div className="flex items-center shrink-0" title={patient.trendText}>
                      <span aria-hidden="true"
                        className={`material-symbols-outlined text-[15px] ${trendIcon.color}`}
                      >
                        {trendIcon.name}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};

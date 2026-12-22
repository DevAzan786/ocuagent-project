import React from 'react';
import { Link } from 'react-router-dom';

interface ScheduleHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedClinic: string;
  onSelectClinic: (clinic: string) => void;
  onReviewUrgentClick: () => void;
  onToggleMobileMenu?: () => void;
}

export const ScheduleHeader: React.FC<ScheduleHeaderProps> = ({
  searchQuery,
  onSearchChange,
  selectedClinic,
  onSelectClinic,
  onReviewUrgentClick,
  onToggleMobileMenu,
}) => {
  return (
    <header className="bg-white sticky top-0 z-40 w-full h-14 px-4 sm:px-6 flex justify-between items-center border-b border-slate-200 shadow-2xs shrink-0">
      {/* Brand & Search */}
      <div className="flex items-center gap-3 sm:gap-6 flex-1 min-w-0">
        {onToggleMobileMenu && (
          <button
            onClick={onToggleMobileMenu}
            className="lg:hidden p-1.5 -ml-1 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100"
            title="Open navigation menu"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[22px]">menu</span>
          </button>
        )}
        <Link to="/doctor" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-8 h-8 rounded-lg bg-teal-700 flex items-center justify-center text-white shadow-xs group-hover:bg-teal-800 transition-colors">
            <span aria-hidden="true" className="material-symbols-outlined text-[19px]">visibility</span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-base font-bold text-slate-900 tracking-tight leading-none">
              OcuAgent
            </span>
            <span className="text-[10px] font-medium text-slate-500 mt-0.5 leading-none">
              Clinical Retina Workstation
            </span>
          </div>
        </Link>

        {/* Global Search Input */}
        <div className="relative w-full max-w-xs hidden md:block">
          <span aria-hidden="true" className="material-symbols-outlined absolute left-3 top-2 text-slate-400 text-[18px]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-teal-700 focus:bg-white placeholder:text-slate-400 transition-colors"
            placeholder="Search MRN, patient, scan ID..."
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <div className="relative hidden sm:block">
          <select
            value={selectedClinic}
            onChange={(e) => onSelectClinic(e.target.value)}
            className="h-9 inline-flex items-center pl-8 pr-7 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-teal-700 shadow-2xs"
          >
            <option value="All Clinics">All Clinics</option>
            <option value="Eye OPD · Room 3">Eye OPD · Room 3</option>
            <option value="Diabetic Retina Suite">Diabetic Retina Suite</option>
            <option value="Glaucoma Center">Glaucoma Center</option>
          </select>
          <span aria-hidden="true" className="material-symbols-outlined absolute left-2.5 top-2.5 text-slate-500 text-[16px] pointer-events-none">
            location_on
          </span>
          <span aria-hidden="true" className="material-symbols-outlined absolute right-2 top-2.5 text-slate-400 text-[16px] pointer-events-none">
            expand_more
          </span>
        </div>

        <button
          onClick={onReviewUrgentClick}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-xs font-bold transition-colors shadow-2xs whitespace-nowrap"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[17px]">emergency</span>
          <span>Review Urgent Cases (3)</span>
        </button>
      </div>
    </header>
  );
};

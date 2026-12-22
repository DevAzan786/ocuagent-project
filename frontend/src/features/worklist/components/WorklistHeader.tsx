import React from 'react';
import { Link } from 'react-router-dom';

interface WorklistHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedClinic: string;
  onSelectClinic: (clinic: string) => void;
  urgentCount: number;
  onUrgentClick: () => void;
  onToggleMobileMenu?: () => void;
}

export const WorklistHeader: React.FC<WorklistHeaderProps> = ({
  searchQuery,
  onSearchChange,
  selectedClinic,
  onSelectClinic,
  urgentCount,
  onUrgentClick,
  onToggleMobileMenu,
}) => {
  return (
    <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-40 h-14 shadow-2xs">
      <div className="w-full px-4 sm:px-6 flex justify-between items-center h-full">
        {/* Left: Logo & Clinical Worklist Destination */}
        <div className="flex items-center gap-4 sm:gap-6">
          {onToggleMobileMenu && (
            <button
              onClick={onToggleMobileMenu}
              className="lg:hidden p-1.5 -ml-1 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100"
              title="Open navigation menu"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[22px]">menu</span>
            </button>
          )}

          <Link to="/doctor" className="flex items-center gap-2.5 text-teal-800 group shrink-0">
            <div className="w-8 h-8 rounded-lg bg-teal-700 flex items-center justify-center text-white shadow-xs group-hover:bg-teal-800 transition-colors">
              <span aria-hidden="true" className="material-symbols-outlined text-[20px]">visibility</span>
            </div>
            <span className="font-headline text-base font-bold text-teal-800 tracking-tight leading-none">
              OcuAgent
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-5 ml-2 h-14">
            <Link
              to="/doctor/worklist"
              className="text-teal-700 font-semibold border-b-2 border-teal-700 h-14 flex items-center text-xs whitespace-nowrap"
            >
              Worklist
            </Link>
            <Link
              to="/doctor/patients"
              className="text-slate-600 hover:text-slate-900 h-14 flex items-center transition-colors text-xs font-medium whitespace-nowrap"
            >
              Longitudinal Analytics
            </Link>
            <Link
              to="/pipeline"
              className="text-slate-600 hover:text-slate-900 h-14 flex items-center transition-colors text-xs font-medium whitespace-nowrap"
            >
              AI Pipeline Protocols
            </Link>
          </nav>
        </div>

        {/* Middle: Search Input */}
        <div className="hidden lg:flex items-center flex-1 max-w-md mx-6">
          <div className="relative w-full">
            <span aria-hidden="true" className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg text-xs pl-9 pr-4 py-1.5 text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-700 focus:border-teal-700 focus:bg-white transition-all placeholder:text-slate-400"
              placeholder="Search MRN, patient name, biomarker..."
            />
          </div>
        </div>

        {/* Right: Clinic Selector, Urgent Alert Pill, Notifications, Doctor Avatar */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Clinic Selector Dropdown */}
          <div className="relative hidden sm:block">
            <select
              value={selectedClinic}
              onChange={(e) => onSelectClinic(e.target.value)}
              className="h-8.5 inline-flex items-center pl-7 pr-6 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-teal-700 shadow-2xs"
            >
              <option value="All Clinics">All Clinics</option>
              <option value="Eye OPD · Room 3">Eye OPD · Room 3</option>
              <option value="Diabetic Retina Suite">Diabetic Retina Suite</option>
              <option value="Glaucoma Center">Glaucoma Center</option>
            </select>
            <span aria-hidden="true" className="material-symbols-outlined absolute left-2 top-2 text-slate-500 text-[15px] pointer-events-none">
              local_hospital
            </span>
            <span aria-hidden="true" className="material-symbols-outlined absolute right-1.5 top-2 text-slate-400 text-[15px] pointer-events-none">
              expand_more
            </span>
          </div>

          {/* Urgent Cases Action Badge */}
          <button
            onClick={onUrgentClick}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors whitespace-nowrap shadow-2xs"
          >
            <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
            <span>Urgent Cases ({urgentCount})</span>
          </button>

          {/* Doctor Profile Chip */}
          <div className="flex items-center gap-2 pl-1 cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-teal-800 font-bold text-xs shrink-0 shadow-2xs">
              RA
            </div>
            <div className="hidden xl:flex flex-col text-left leading-tight">
              <span className="text-xs text-slate-900 font-bold whitespace-nowrap">
                Dr. Rehan Ahmed
              </span>
              <span className="text-[10px] text-slate-500 whitespace-nowrap">
                Senior Ophthalmologist
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

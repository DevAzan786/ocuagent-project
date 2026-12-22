import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthSession } from '../../auth/useAuthSession';

interface PipelineNavbarProps {
  currentStage?: number;
}

export const PipelineNavbar: React.FC<PipelineNavbarProps> = () => {
  const { isReception } = useAuthSession();

  return (
    <header className="w-full bg-white sticky top-0 z-40 border-b border-slate-200 shadow-[0px_1px_2px_0px_rgba(15,23,42,0.04)]">
      {/* Primary Top Bar (56px h-14 SaaS Standard) */}
      <div className="w-full px-4 sm:px-6 flex justify-between items-center h-14 max-w-7xl mx-auto">
        <div className="flex items-center gap-6 sm:gap-8">
          <Link to="/" className="flex items-center gap-2.5 text-teal-800 group">
            <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shadow-xs group-hover:bg-teal-100 transition-colors">
              <span aria-hidden="true" className="material-symbols-outlined text-[20px]">visibility</span>
            </div>
            <span className="font-headline-sm text-base font-bold tracking-tight text-teal-800 leading-none">
              OcuAgent
            </span>
          </Link>

          {/* Navigation links (14px Inter font-medium) */}
          <nav className="hidden md:flex items-center gap-5 h-14">
            <Link
              to="/reception"
              className="text-slate-600 hover:text-slate-900 py-4 transition-colors text-xs font-medium flex items-center gap-1.5"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[17px]">people</span>
              <span>Patient Directory</span>
            </Link>
            <Link
              to="/reception/new-patient"
              className="text-teal-700 font-semibold border-b-2 border-teal-700 py-4 flex items-center gap-1.5 text-xs"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[17px]">assignment</span>
              <span>Check-in &amp; Intake</span>
            </Link>
            {!isReception && (
              <Link
                to="/doctor"
                className="text-slate-600 hover:text-slate-900 py-4 transition-colors text-xs font-medium flex items-center gap-1.5"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[17px]">stethoscope</span>
                <span>Clinician Portal</span>
              </Link>
            )}
          </nav>
        </div>

        {/* Trailing Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            aria-label="Notifications"
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[19px]">notifications</span>
          </button>
          <button
            aria-label="Help"
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[19px]">help</span>
          </button>
          <div className="h-5 w-[1px] bg-slate-200 mx-1"></div>
          <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Intake Suite Active</span>
          </span>
        </div>
      </div>

      {/* Sub-strip: 4-Stage Clinical Journey */}
      <div className="w-full bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between overflow-x-auto">
          <div className="flex items-center gap-2 sm:gap-5 min-w-max text-xs">
            <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
              <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-emerald-600">
                check_circle
              </span>
              <span>1 Registration</span>
            </div>
            <span className="text-slate-300">›</span>

            <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
              <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-emerald-600">
                check_circle
              </span>
              <span>2 Symptom Interview</span>
            </div>
            <span className="text-slate-300">›</span>

            <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
              <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-emerald-600">
                check_circle
              </span>
              <span>3 Retinal Photography</span>
            </div>
            <span className="text-slate-300">›</span>

            <div className="flex items-center gap-1.5 text-teal-800 font-bold bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-teal-700 animate-ping"></span>
              <span>4 Route to Doctor</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-slate-500 text-[11px]">
            <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-teal-700 animate-spin">
              autorenew
            </span>
            <span className="font-medium">Autonomous Pipeline In Progress</span>
          </div>
        </div>
      </div>
    </header>
  );
};

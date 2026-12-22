import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearStoredSession } from '../../auth/authStore';

interface TrackingNavbarProps {
  activeTab?: string;
}

export const TrackingNavbar: React.FC<TrackingNavbarProps> = ({
  activeTab = 'patients',
}) => {
  const navigate = useNavigate();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  return (
    <header className="bg-white sticky top-0 z-40 border-b border-slate-200 shadow-[0px_1px_2px_0px_rgba(15,23,42,0.04)]">
      {/* 56px h-14 SaaS Standard */}
      <div className="w-full px-4 sm:px-6 flex justify-between items-center h-14">
        {/* Brand & Nav */}
        <div className="flex items-center gap-6 sm:gap-8">
          <Link to="/doctor" className="flex items-center gap-2.5 text-teal-800 group">
            <div className="w-7 h-7 rounded-lg bg-teal-700 flex items-center justify-center text-white shadow-xs group-hover:bg-teal-800 transition-colors">
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">visibility</span>
            </div>
            <span className="font-headline-sm text-base font-bold text-teal-800 tracking-tight leading-none">
              OcuAgent
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-5 h-14">
            <Link
              to="/doctor"
              className={`py-4 transition-colors text-xs font-medium border-b-2 ${
                activeTab === 'dashboard'
                  ? 'text-teal-700 border-teal-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 border-transparent'
              }`}
            >
              Dashboard
            </Link>

            <Link
              to="/doctor/patients"
              className={`py-4 transition-colors text-xs font-semibold border-b-2 ${
                activeTab === 'patients'
                  ? 'text-teal-700 border-teal-700'
                  : 'text-slate-600 hover:text-slate-900 border-transparent'
              }`}
            >
              My Patients
            </Link>

            <Link
              to="/doctor/signoff"
              className={`py-4 transition-colors text-xs font-medium border-b-2 ${
                activeTab === 'signoff'
                  ? 'text-teal-700 border-teal-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 border-transparent'
              }`}
            >
              Clinical Signoff
            </Link>
          </nav>
        </div>

        {/* Trailing Controls & Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Notifications"
            type="button"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[19px]">notifications</span>
          </button>
          <button
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Help &amp; Documentation"
            type="button"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[19px]">help</span>
          </button>

          <div className="h-5 w-px bg-slate-200 mx-1"></div>

          {/* Clinician Profile Badge */}
          <div className="relative">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-2 px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors shadow-xs"
            >
              <div className="w-7 h-7 rounded-full bg-teal-800 text-white font-bold text-xs flex items-center justify-center">
                RA
              </div>
              <div className="text-left leading-tight hidden sm:block">
                <p className="text-xs font-bold text-slate-900 leading-tight">Dr. Rehan Ahmed</p>
                <p className="text-[10px] text-slate-500 leading-tight">Consultant Ophthalmologist</p>
              </div>
              <span aria-hidden="true" className="material-symbols-outlined text-sm text-slate-400">
                arrow_drop_down
              </span>
            </button>

            {profileDropdownOpen && (
              <div className="absolute right-0 mt-1 w-52 bg-white border border-slate-200 rounded-lg shadow-lg p-1.5 z-50 text-xs">
                <div className="px-3 py-1.5 border-b border-slate-100 text-slate-500 text-[11px]">
                  Dr. Rehan Ahmed · Eye OPD
                </div>
                <button
                  onClick={() => {
                    setProfileDropdownOpen(false);
                    navigate('/doctor');
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-700 hover:bg-slate-50 rounded flex items-center gap-2"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-sm text-slate-400">dashboard</span>
                  Clinician Dashboard
                </button>
                <button
                  onClick={async () => {
                    setProfileDropdownOpen(false);
                    if (await clearStoredSession()) navigate('/login');
                  }}
                  className="w-full text-left px-3 py-1.5 text-red-600 hover:bg-red-50 rounded flex items-center gap-2 border-t border-slate-100 mt-1"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-sm text-red-500">logout</span>
                  Sign Out Workstation
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

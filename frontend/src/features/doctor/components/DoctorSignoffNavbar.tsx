import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearStoredSession } from '../../auth/authStore';

interface DoctorSignoffNavbarProps {
  activeTab?: string;
}

export const DoctorSignoffNavbar: React.FC<DoctorSignoffNavbarProps> = ({
  activeTab = 'signoff',
}) => {
  const navigate = useNavigate();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  return (
    <header
      className="w-full bg-white border-b border-slate-200 sticky top-0 z-40 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        {/* Brand & Module Identification */}
        <div className="flex items-center gap-6">
          <Link to="/doctor" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-teal-700 group-hover:bg-teal-800 flex items-center justify-center text-white shadow-sm transition-colors">
              <span aria-hidden="true" className="material-symbols-outlined text-[20px]">visibility</span>
            </div>
            <div className="flex items-center">
              <span className="font-headline-sm text-base font-bold text-teal-800 tracking-tight">
                OcuAgent
              </span>
              <span className="text-[10px] font-semibold text-slate-500 ml-2 px-1.5 py-0.5 bg-slate-100 rounded border border-slate-200 uppercase tracking-wider">
                Clinician Portal
              </span>
            </div>
          </Link>

          {/* Global Navigation Anchors (Optimal 14px Inter font-medium) */}
          <nav className="hidden md:flex items-center gap-5 ml-2">
            <Link
              to="/doctor"
              className={`text-xs font-semibold py-4 border-b-2 transition-colors ${
                activeTab === 'dashboard'
                  ? 'text-teal-700 border-teal-700'
                  : 'text-slate-500 hover:text-slate-900 border-transparent'
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/doctor/worklist"
              className={`text-xs font-semibold py-4 border-b-2 transition-colors ${
                activeTab === 'worklist'
                  ? 'text-teal-700 border-teal-700'
                  : 'text-slate-500 hover:text-slate-900 border-transparent'
              }`}
            >
              Worklist
            </Link>
            <Link
              to="/doctor/schedule"
              className={`text-xs font-semibold py-4 border-b-2 transition-colors ${
                activeTab === 'schedule'
                  ? 'text-teal-700 border-teal-700'
                  : 'text-slate-500 hover:text-slate-900 border-transparent'
              }`}
            >
              Clinic Schedule
            </Link>
            <Link
              to="/doctor/signoff"
              className={`text-xs font-semibold py-4 border-b-2 transition-colors ${
                activeTab === 'signoff'
                  ? 'text-teal-700 border-teal-700'
                  : 'text-slate-500 hover:text-slate-900 border-transparent'
              }`}
            >
              Clinical Signoff
            </Link>
            <Link
              to="/doctor/patients"
              className={`text-xs font-semibold py-4 border-b-2 transition-colors ${
                activeTab === 'patients'
                  ? 'text-teal-700 border-teal-700'
                  : 'text-slate-500 hover:text-slate-900 border-transparent'
              }`}
            >
              Longitudinal Records
            </Link>
          </nav>
        </div>

        {/* Trailing Controls & Doctor Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            title="Notifications"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[19px]">notifications</span>
          </button>
          <button
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            title="Help & Documentation"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[19px]">help</span>
          </button>
          <button
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            title="Settings"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[19px]">settings</span>
          </button>

          <div className="h-5 w-[1px] bg-slate-200 mx-1"></div>

          {/* Clinician Profile Badge */}
          <div className="relative">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-2 p-1 rounded-lg hover:bg-slate-50 transition-colors text-left"
            >
              <img
                src="/images/doctor-rehan.jpg"
                alt="Dr. Rehan Ahmed"
                className="w-8 h-8 rounded-full border border-slate-200 object-cover shadow-xs"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://lh3.googleusercontent.com/aida-public/AB6AXuCUb7patM9rEoUb7wTOpy-AnYO8rpREYVcBIP6a9Id_xfD8AaGjAOLoiogrwZPPRP6sYmpRGqXvzbl22PdMYM_MblMxUGgAZDqhATkk33BHiHw1wmG55cmp7224OQpLXNk1GKLyZFgpt8cCNoYax346KlAbRS95ifhih5xmNktHmZlLybs10x37u94YH_bZF-2Or4E65-LNrhPoueTZKW6EIf437Vy8U0SIKK_-V6OWPVG8OiKzXSHX';
                }}
              />
              <div className="hidden lg:block text-left">
                <div className="text-xs font-bold text-slate-900 leading-tight">
                  Dr. Rehan Ahmed
                </div>
                <div className="text-[10px] text-slate-500 font-medium leading-tight">
                  Senior Ophthalmologist
                </div>
              </div>
              <span aria-hidden="true" className="material-symbols-outlined text-sm text-slate-400">
                arrow_drop_down
              </span>
            </button>

            {/* Profile Dropdown */}
            {profileDropdownOpen && (
              <div className="absolute right-0 mt-1 w-52 bg-white border border-slate-200 rounded-lg shadow-lg p-1.5 z-50 text-xs">
                <div className="px-3 py-1.5 border-b border-slate-100 text-slate-500 text-[11px]">
                  OPD Room 3 · Dr. Rehan Ahmed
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

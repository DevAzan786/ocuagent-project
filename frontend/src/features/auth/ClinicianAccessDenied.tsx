import React from 'react';
import { useNavigate } from 'react-router-dom';
import { clearStoredSession, getStoredSession } from './authStore';

export const ClinicianAccessDenied: React.FC = () => {
  const navigate = useNavigate();
  const session = getStoredSession();

  const handleReturnToReception = () => {
    navigate('/reception');
  };

  const handleSwitchAccount = async () => {
    if (await clearStoredSession()) navigate('/login');
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4 antialiased selection:bg-teal-700 selection:text-white"
      style={{ backgroundColor: '#F8FAFC', color: '#131b2e' }}
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-xl p-6 sm:p-8 relative overflow-hidden">
        {/* Top Warning Accent Bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-rose-500 to-rose-600" />

        {/* Security Shield Icon */}
        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 mb-4 shadow-xs">
            <span aria-hidden="true"
              className="material-symbols-outlined text-[32px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              gpp_maybe
            </span>
          </div>

          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold uppercase tracking-wider mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
            <span>403 Access Denied · Clinician Workstation Restricted</span>
          </div>

          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Doctor Portal Access Restricted
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-md">
            Reception staff credentials do not have permission to view or operate clinician diagnostics, triage queues, or medical signoffs.
          </p>
        </div>

        {/* Current Active Session Info Card */}
        <div className="mt-6 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-medium border-b border-slate-200/60 pb-2">
            <span>ACTIVE CREDENTIAL SESSION</span>
            <span className="font-mono text-rose-600 font-semibold">RECEPTION ROLE</span>
          </div>
          <div className="flex items-center justify-between text-slate-700">
            <span className="text-slate-500">Staff Account:</span>
            <span className="font-medium text-slate-900">{session?.name || 'Admissions Desk Staff'}</span>
          </div>
          <div className="flex items-center justify-between text-slate-700">
            <span className="text-slate-500">Staff ID:</span>
            <span className="font-mono text-slate-800">{session?.staffId || 'Staff account'}</span>
          </div>
          <div className="flex items-center justify-between text-slate-700">
            <span className="text-slate-500">Assigned Station:</span>
            <span className="text-slate-800 font-medium">Outpatient Reception &amp; Patient Intake</span>
          </div>
        </div>

        {/* Clinical Governance Notice */}
        <div className="mt-4 p-3 rounded-lg bg-amber-50/70 border border-amber-200/70 flex items-start gap-2.5 text-amber-900 text-xs">
          <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-amber-600 shrink-0 mt-0.5">
            security
          </span>
          <p className="leading-relaxed text-[11px] text-amber-900">
            In compliance with clinical data protection guidelines (Caldicott Principles &amp; NHS/HIPAA governance), patient diagnostic archives and doctor signoff queues require licensed <strong>Consultant Ophthalmologist</strong> privileges.
          </p>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row items-center gap-2.5">
          <button
            type="button"
            onClick={handleReturnToReception}
            className="w-full sm:flex-1 h-10 px-4 bg-teal-700 hover:bg-teal-800 active:scale-[0.99] text-white rounded-lg text-xs font-semibold shadow-xs transition-all flex items-center justify-center gap-2"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[17px]">meeting_room</span>
            <span>Return to Reception Desk</span>
          </button>

          <button
            type="button"
              onClick={() => void handleSwitchAccount()}
            className="w-full sm:w-auto h-10 px-4 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-slate-400">swap_horiz</span>
            <span>Sign Out &amp; Switch Role</span>
          </button>
        </div>
      </div>
    </div>
  );
};

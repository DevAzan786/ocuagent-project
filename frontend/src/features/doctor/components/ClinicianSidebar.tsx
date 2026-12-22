import { clinicalService } from '../../../services/clinicalService';
import { useDialog } from '../../../components/common/useDialog';
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearStoredSession } from '../../auth/authStore';

interface ClinicianSidebarProps {
  currentTab?: string;
  onSelectTab?: (tab: string) => void;
  urgentCount?: number;
  moderateCount?: number;
  pendingSignoffsCount?: number;
  onOpenScheduleModal?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const ClinicianSidebar: React.FC<ClinicianSidebarProps> = ({
  currentTab = 'dashboard',
  onSelectTab,
  urgentCount = 3,
  moderateCount: _moderateCount = 4,
  pendingSignoffsCount = 10,
  onOpenScheduleModal,
  mobileOpen = false,
  onCloseMobile,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 1024);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 1023px)');
    const update = () => setIsMobile(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const dialog = useDialog(mobileOpen && isMobile, () => onCloseMobile?.());
  const navigate = useNavigate();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const handleNavClick = (tabId: string) => {
    if (tabId === 'schedule') {
      if (onOpenScheduleModal) {
        onOpenScheduleModal();
      } else {
        navigate('/doctor/schedule');
      }
    } else if (tabId === 'worklist') {
      navigate('/doctor/worklist');
    } else if (tabId === 'urgent') {
      navigate('/doctor/urgent');
    } else if (tabId === 'moderate') {
      navigate('/doctor/worklist?filter=moderate');
    } else if (tabId === 'signoffs') {
      navigate('/doctor/signoff');
    } else if (tabId === 'dashboard') {
      navigate('/doctor');
    } else if (tabId === 'patients') {
      navigate('/doctor/patients');
    } else if (tabId === 'document') {
      navigate('/doctor/document');
    } else if (onSelectTab) {
      onSelectTab(tabId);
    }
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden backdrop-blur-xs transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      <aside
        {...(isMobile ? dialog : {})}
        aria-label="Clinician navigation"
        className={`${
          isCollapsed ? 'lg:w-16 w-64' : 'w-64'
        } bg-white border-r border-slate-200 flex flex-col justify-between fixed inset-y-0 left-0 z-50 select-none transition-all duration-200 ease-in-out no-print ${
          mobileOpen ? 'translate-x-0' : 'invisible lg:visible -translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto no-scrollbar">
          {/* Brand Header */}
          <div
            className={`h-14 ${
              isCollapsed ? 'px-3 justify-center' : 'px-4 justify-between'
            } border-b border-slate-200 flex items-center shrink-0`}
          >
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-teal-700 text-white flex items-center justify-center shadow-xs group-hover:bg-teal-800 transition-colors shrink-0">
                <span aria-hidden="true" className="material-symbols-outlined text-[20px]">visibility</span>
              </div>
              {!isCollapsed && (
                <div className="flex flex-col">
                  <span className="font-headline-md text-sm font-bold text-teal-900 tracking-tight leading-none">
                    OcuAgent
                  </span>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider mt-0.5">
                    Clinician Portal
                  </span>
                </div>
              )}
            </Link>

            {/* Close button on mobile */}
            {!isCollapsed && (
              <div className="flex items-center gap-2">
                <button
                  onClick={onCloseMobile}
                  className="lg:hidden p-1 text-slate-400 hover:text-slate-600 rounded-md"
                  aria-label="Close menu"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-lg">close</span>
                </button>
              </div>
            )}
          </div>

          {/* Grouped Nav Items */}
          <nav className="p-3 space-y-4 flex-1 text-[13px]">
            {/* Group: OVERVIEW */}
            <div>
              {!isCollapsed && (
                <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Overview
                </div>
              )}
              <button
                aria-current={currentTab === 'dashboard' ? 'page' : undefined}
                onClick={() => handleNavClick('dashboard')}
                aria-label={isCollapsed ? 'Dashboard' : undefined}
                className={`w-full flex items-center ${
                  isCollapsed ? 'justify-center px-0' : 'justify-between px-2.5'
                } py-2 rounded-lg transition-colors text-left ${
                  currentTab === 'dashboard'
                    ? 'bg-teal-50/70 text-teal-900 font-semibold border-l-[3px] border-teal-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span aria-hidden="true"
                    className={`material-symbols-outlined text-[19px] ${
                      currentTab === 'dashboard' ? 'text-teal-700' : 'text-slate-400'
                    }`}
                  >
                    dashboard
                  </span>
                  {!isCollapsed && <span>Dashboard</span>}
                </div>
              </button>
            </div>

            {/* Group: CLINICAL QUEUE & SIGNOFF */}
            <div>
              {!isCollapsed && (
                <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Clinical Queue &amp; Review
                </div>
              )}
              <div className="space-y-0.5">
                {/* Patient Worklist */}
                <button
                  aria-current={currentTab === 'worklist' ? 'page' : undefined}
                onClick={() => handleNavClick('worklist')}
                  aria-label={isCollapsed ? 'Patient Worklist' : undefined}
                  className={`w-full flex items-center ${
                    isCollapsed ? 'justify-center px-0' : 'justify-between px-2.5'
                  } py-2 rounded-lg transition-colors text-left ${
                    currentTab === 'worklist'
                      ? 'bg-teal-50/70 text-teal-900 font-semibold border-l-[3px] border-teal-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true"
                      className={`material-symbols-outlined text-[19px] ${
                        currentTab === 'worklist' ? 'text-teal-700' : 'text-slate-400'
                      }`}
                    >
                      folder_shared
                    </span>
                    {!isCollapsed && <span>Patient Worklist</span>}
                  </div>
                </button>

                {/* Urgent Triage */}
                <button
                  aria-current={currentTab === 'urgent' ? 'page' : undefined}
                onClick={() => handleNavClick('urgent')}
                  aria-label={isCollapsed ? `Urgent Triage (${urgentCount})` : undefined}
                  className={`w-full flex items-center ${
                    isCollapsed ? 'justify-center px-0' : 'justify-between px-2.5'
                  } py-2 rounded-lg transition-colors text-left relative ${
                    currentTab === 'urgent'
                      ? 'bg-rose-50/70 text-rose-900 font-semibold border-l-[3px] border-rose-600'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="material-symbols-outlined text-[19px] text-rose-500">
                      priority_high
                    </span>
                    {!isCollapsed && <span>Urgent Triage</span>}
                  </div>
                  {!isCollapsed ? (
                    <span className="bg-rose-100 text-rose-700 font-bold px-2 py-0.5 rounded-full text-[11px] font-mono tabular-nums leading-tight shrink-0 whitespace-nowrap">
                      {urgentCount}
                    </span>
                  ) : (
                    <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-rose-500" />
                  )}
                </button>

                {/* Pending Signoffs */}
                <button
                  aria-current={currentTab === 'signoffs' ? 'page' : undefined}
                onClick={() => handleNavClick('signoffs')}
                  aria-label={isCollapsed ? `Pending Signoffs (${pendingSignoffsCount})` : undefined}
                  className={`w-full flex items-center ${
                    isCollapsed ? 'justify-center px-0' : 'justify-between px-2.5'
                  } py-2 rounded-lg transition-colors text-left ${
                    currentTab === 'signoffs'
                      ? 'bg-teal-50/70 text-teal-900 font-semibold border-l-[3px] border-teal-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true"
                      className={`material-symbols-outlined text-[19px] ${
                        currentTab === 'signoffs' ? 'text-teal-700' : 'text-slate-400'
                      }`}
                    >
                      draw
                    </span>
                    {!isCollapsed && <span>Pending Signoffs</span>}
                  </div>
                  {!isCollapsed && (
                    <span className="bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded-full text-[11px] font-mono tabular-nums leading-tight shrink-0">
                      {pendingSignoffsCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Group: CLINICAL RECORDS */}
            <div>
              {!isCollapsed && (
                <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Clinical Records
                </div>
              )}
              <div className="space-y-0.5">
                <button
                  aria-current={currentTab === 'schedule' ? 'page' : undefined}
                onClick={() => handleNavClick('schedule')}
                  aria-label={isCollapsed ? 'Daily Schedule' : undefined}
                  className={`w-full flex items-center ${
                    isCollapsed ? 'justify-center px-0' : 'justify-between px-2.5'
                  } py-2 rounded-lg transition-colors text-left ${
                    currentTab === 'schedule'
                      ? 'bg-teal-50/70 text-teal-900 font-semibold border-l-[3px] border-teal-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true"
                      className={`material-symbols-outlined text-[19px] ${
                        currentTab === 'schedule' ? 'text-teal-700' : 'text-slate-400'
                      }`}
                    >
                      calendar_today
                    </span>
                    {!isCollapsed && <span>Daily Schedule</span>}
                  </div>
                  {!isCollapsed && (
                    <span className="bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded-full text-[11px] font-mono tabular-nums leading-tight shrink-0">
                      {clinicalService.listSchedule().length}
                    </span>
                  )}
                </button>

                <button
                  aria-current={currentTab === 'patients' ? 'page' : undefined}
                onClick={() => handleNavClick('patients')}
                  aria-label={isCollapsed ? 'Patient Directory' : undefined}
                  className={`w-full flex items-center ${
                    isCollapsed ? 'justify-center px-0' : 'justify-between px-2.5'
                  } py-2 rounded-lg transition-colors text-left ${
                    currentTab === 'patients'
                      ? 'bg-teal-50/70 text-teal-900 font-semibold border-l-[3px] border-teal-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true"
                      className={`material-symbols-outlined text-[19px] ${
                        currentTab === 'patients' ? 'text-teal-700' : 'text-slate-400'
                      }`}
                    >
                      query_stats
                    </span>
                    {!isCollapsed && <span>Patient Directory</span>}
                  </div>
                </button>

                <button
                  aria-current={currentTab === 'document' ? 'page' : undefined}
                onClick={() => handleNavClick('document')}
                  aria-label={isCollapsed ? 'EHR Documents' : undefined}
                  className={`w-full flex items-center ${
                    isCollapsed ? 'justify-center px-0' : 'justify-between px-2.5'
                  } py-2 rounded-lg transition-colors text-left ${
                    currentTab === 'document'
                      ? 'bg-teal-50/70 text-teal-900 font-semibold border-l-[3px] border-teal-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true"
                      className={`material-symbols-outlined text-[19px] ${
                        currentTab === 'document' ? 'text-teal-700' : 'text-slate-400'
                      }`}
                    >
                      description
                    </span>
                    {!isCollapsed && <span>EHR Documents</span>}
                  </div>
                </button>
              </div>
            </div>
          </nav>
        </div>

        {/* Bottom Collapse Toggle & Profile Card */}
        <div className="p-2 border-t border-slate-200 bg-white relative space-y-1">
          {/* Collapse toggle button */}
          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              className="hidden lg:flex w-full items-center justify-center p-1.5 text-slate-600 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors text-xs gap-1.5"
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                {isCollapsed ? 'chevron_right' : 'chevron_left'}
              </span>
              {!isCollapsed && <span className="text-[11px] font-medium">Collapse</span>}
            </button>
          )}

          {/* Profile Card */}
          <div
            className={`flex items-center ${
              isCollapsed ? 'justify-center p-1.5' : 'gap-2.5 p-2'
            } rounded-lg bg-slate-50 border border-slate-200`}
          >
            <div
              className="w-8 h-8 rounded-md bg-teal-800 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-2xs"
              title="Dr. Rehan Ahmed (Senior Ophthalmologist)"
            >
              DR
            </div>
            {!isCollapsed && (
              <>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs font-semibold text-slate-900 truncate">
                    Dr. Rehan Ahmed
                  </span>
                  <span className="text-[10px] text-slate-500 truncate">Eye OPD · Room 3</span>
                </div>
                <button
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-200/50 transition-colors"
                  title="Preferences"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-[17px]">settings</span>
                </button>
              </>
            )}
          </div>

          {/* Profile Menu Dropdown */}
          {profileMenuOpen && !isCollapsed && (
            <div className="absolute bottom-16 left-2 right-2 bg-white border border-slate-200 rounded-lg shadow-lg p-1.5 z-50 text-xs">
              <div className="px-2 py-1 border-b border-slate-100 text-[11px] text-slate-500 font-mono">
                GMC: 7481902 · OPT-9402
              </div>
              <button
                onClick={async () => {
                  setProfileMenuOpen(false);
                  if (await clearStoredSession()) navigate('/login');
                }}
                className="w-full text-left px-2 py-1.5 text-red-600 hover:bg-red-50 rounded flex items-center gap-2 mt-1"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-sm text-red-500">logout</span>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

import { clinicalService } from '../../../services/clinicalService';
import { useDemoRevision } from '../../../hooks/useDemoRevision';
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clearStoredSession } from '../../auth/authStore';

interface ReceptionNavbarProps {
  onNewPatient?: () => void;
  hideNewPatientButton?: boolean;
}

export const ReceptionNavbar: React.FC<ReceptionNavbarProps> = ({
  onNewPatient,
  hideNewPatientButton = false,
}) => {
  useDemoRevision();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isCurrentPageNewPatient =
    hideNewPatientButton ||
    location.pathname.includes('/new-patient') ||
    location.pathname.includes('/registration') ||
    location.pathname.includes('/intake') ||
    location.pathname.includes('/fundus');

  const navItems = [
    { label: 'Patient Registry', icon: 'badge', path: '/reception' },
    { label: "Today's Clinic Queue", icon: 'queue', path: '/reception/queue', badge: String(clinicalService.listSchedule().filter(slot => slot.status !== 'Done').length) },
    { label: 'Triage & Vitals Hub', icon: 'vital_signs', path: '/reception/triage' },
  ];

  return (
    <header className="bg-surface-container-lowest border-b border-outline-variant/30 sticky top-0 z-30 shadow-xs">
      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex items-center justify-between h-14">

        {/* Brand + Nav Tabs */}
        <div className="flex items-center space-x-3 sm:space-x-5">
          {/* Brand */}
          <Link to="/" className="flex items-center space-x-2.5 cursor-pointer shrink-0">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-on-primary shadow-xs shrink-0">
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">visibility</span>
            </div>
            <span className="text-[17px] font-bold text-primary tracking-tight leading-none whitespace-nowrap">
              OcuAgent
            </span>
          </Link>

          {/* Primary Navigation Tabs — standard 14px SaaS menu sizing */}
          <nav className="hidden xl:flex items-center space-x-1 pl-3 border-l border-outline-variant/30 h-8">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? "page" : undefined}
                  className={
                    isActive
                      ? 'px-3 py-1 border-b-2 border-primary text-primary font-semibold text-sm flex items-center space-x-1.5 whitespace-nowrap shrink-0 transition-colors'
                      : 'px-3 py-1 text-on-surface-variant hover:text-primary transition-colors flex items-center space-x-1.5 font-medium text-sm whitespace-nowrap shrink-0'
                  }
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-[17px]">{item.icon}</span>
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 rounded-full bg-surface-container-high text-primary font-mono text-[10px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2.5 sm:space-x-3 shrink-0">

          {/* New Patient CTA — hidden if already on this screen */}
          {!isCurrentPageNewPatient && onNewPatient && (
            <button
              type="button"
              onClick={onNewPatient}
              className="flex items-center space-x-1.5 bg-primary hover:bg-[#004f49] text-on-primary px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium shadow-xs hover:shadow transition-all duration-150 active:scale-95 whitespace-nowrap"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[16px]">person_add</span>
              <span>New Patient</span>
            </button>
          )}

          {/* Staff Station Badge & Sign Out Button */}
          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-outline-variant/30 text-xs">
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-surface-container text-on-surface-variant font-medium text-[11px]" title="Authenticated as Reception Staff">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-600"></span>
              <span>Reception Desk</span>
            </div>
            <button
              type="button"
              onClick={async () => {
                if (await clearStoredSession()) navigate('/login');
              }}
              title="Sign Out Workstation"
              className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container/20 rounded-md transition-colors flex items-center justify-center"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">logout</span>
            </button>
          </div>

          {/* Mobile menu toggle for tablet/mobile */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 xl:hidden rounded-md text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
            aria-label="Toggle navigation tabs" aria-expanded={mobileMenuOpen} aria-controls="reception-navigation"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>

      </div>

      {/* Mobile navigation tab drawer */}
      {mobileMenuOpen && (
        <div id="reception-navigation" className="xl:hidden border-t border-outline-variant/30 bg-surface-container-lowest px-4 py-2.5 space-y-1 shadow-md">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                  aria-current={isActive ? "page" : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2 rounded-md text-sm ${
                  isActive
                    ? 'bg-surface-container text-primary font-semibold'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container/50 font-medium'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span aria-hidden="true" className="material-symbols-outlined text-[18px]">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="px-1.5 py-0.5 rounded-full bg-surface-container-high text-primary font-mono text-[10px] font-bold">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-outline-variant/30 flex items-center justify-between px-2">
            <span className="text-xs text-on-surface-variant font-medium">Station: Reception Desk</span>
            <button
              onClick={async () => {
                if (await clearStoredSession()) navigate('/login');
              }}
              className="text-xs font-semibold text-error hover:underline flex items-center gap-1"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[15px]">logout</span>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

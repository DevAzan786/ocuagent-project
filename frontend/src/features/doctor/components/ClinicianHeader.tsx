import React from 'react';

interface ClinicianHeaderProps {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  selectedClinic?: string;
  onSelectClinic?: (clinic: string) => void;
  urgentCount?: number;
  onReviewUrgentClick?: () => void;
  hideUrgentButton?: boolean;
  onOpenMobileMenu?: () => void;
  onOpenCommandPalette?: () => void;
  pageTitle?: string;
  pageSubtitle?: string;
  rightActions?: React.ReactNode;
}

export const ClinicianHeader: React.FC<ClinicianHeaderProps> = ({
  searchQuery = '',
  onSearchChange,
  selectedClinic = 'All Clinics',
  onSelectClinic,
  urgentCount = 3,
  onReviewUrgentClick,
  hideUrgentButton = false,
  onOpenMobileMenu,
  onOpenCommandPalette,
  pageTitle,
  pageSubtitle,
  rightActions,
}) => {
  return (
    <header className="min-h-14 py-3 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center sticky top-0 z-30 shadow-[0_1px_2px_rgba(15,23,42,0.03)] shrink-0 no-print">
      <div className="flex flex-wrap items-center justify-between gap-3 w-full">
        {/* Left: Mobile menu trigger + Breadcrumb / Page Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-700 rounded-md hover:bg-slate-100"
            aria-label="Open navigation menu"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[22px]">menu</span>
          </button>

          {pageTitle && (
            <div className="min-w-0">
              <h1 className="text-base font-semibold text-slate-900 tracking-tight">
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <>
                  
                  <span className="text-xs text-slate-500 hidden xl:block">
                    {pageSubtitle}
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Global Search with ⌘K shortcut hint */}
        {onSearchChange && <div className="relative w-full sm:w-56 xl:w-64 order-last sm:order-none sm:ml-auto">
          <span aria-hidden="true" className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[17px] text-slate-400">
            search
          </span>
          <input
            type="search"
            aria-label="Search patients"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search patient, MRN..."
            className="w-full h-8 bg-slate-50 border border-slate-200 rounded-lg text-xs pl-8 pr-12 text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700 focus:border-teal-700 transition-colors"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {searchQuery ? (
              <button
                onClick={() => onSearchChange('')}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[14px]">cancel</span>
              </button>
            ) : onOpenCommandPalette ? (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[10px] font-mono font-medium text-slate-400 hover:text-slate-600 cursor-pointer"
                title="Open command palette (⌘K / Ctrl+K)"
              >
                ⌘K
              </button>
            ) : null}
          </div>
        </div>}

        {/* Right Controls & Custom Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 ml-auto">
          {rightActions}

          {/* Clinic Selector Dropdown */}
          {onSelectClinic && <div className="relative hidden xl:block">
            <select disabled title="Clinic filtering is unavailable in the single clinic workspace"
              aria-label="Clinic"
              value={selectedClinic}
              onChange={(e) => onSelectClinic(e.target.value)}
              className="h-8 flex items-center border border-slate-200 rounded-lg pl-2.5 pr-7 bg-white text-slate-700 text-xs font-medium cursor-pointer hover:bg-slate-50 focus:outline-none focus:ring-1 focus:ring-teal-700 appearance-none shadow-2xs"
            >
              <option value="All Clinics">All Clinics</option>
              <option value="Eye OPD · Room 3">Eye OPD · Room 3</option>
              <option value="Diabetic Retina Clinic">Diabetic Retina Clinic</option>
              <option value="Glaucoma Specialty Suite">Glaucoma Specialty Suite</option>
            </select>
            <span aria-hidden="true" className="material-symbols-outlined absolute right-1.5 top-1/2 -translate-y-1/2 text-[15px] text-slate-400 pointer-events-none">
              expand_more
            </span>
          </div>}

          {/* Optional Urgent Review CTA Button (Hidden on Worklist page to avoid redundancy) */}
          {!hideUrgentButton && onReviewUrgentClick && (
            <button
              onClick={onReviewUrgentClick}
              className="h-8 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-medium px-2.5 rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors focus:ring-2 focus:ring-rose-400 focus:outline-none shrink-0"
              title="Filter queue for immediate priority cases"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[16px] shrink-0">
                notification_important
              </span>
              <span className="text-xs font-semibold tracking-wide whitespace-nowrap">
                Urgent ({urgentCount})
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

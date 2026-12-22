import { clinicalService } from '../../../services/clinicalService';
import { useDemoRevision } from '../../../hooks/useDemoRevision';
import React, { useState } from 'react';
import { ClinicianSidebar } from './ClinicianSidebar';
import { ClinicianHeader } from './ClinicianHeader';

export interface ClinicianShellProps {
  currentTab: 'dashboard' | 'worklist' | 'urgent' | 'moderate' | 'signoffs' | 'schedule' | 'patients' | 'document';
  pageTitle?: string;
  pageSubtitle?: string;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  selectedClinic?: string;
  onSelectClinic?: (c: string) => void;
  urgentCount?: number;
  moderateCount?: number;
  pendingSignoffsCount?: number;
  onReviewUrgentClick?: () => void;
  hideUrgentButton?: boolean;
  onOpenCommandPalette?: () => void;
  headerRightActions?: React.ReactNode;
  customHeader?: React.ReactNode | ((props: { onOpenMobileMenu: () => void }) => React.ReactNode);
  children: React.ReactNode;
  contentClassName?: string;
  footer?: React.ReactNode;
}

export const ClinicianShell: React.FC<ClinicianShellProps> = ({
  currentTab,
  pageTitle,
  pageSubtitle,
  searchQuery = '',
  onSearchChange,
  selectedClinic = 'All Clinics',
  onSelectClinic,
  urgentCount = clinicalService.listUrgent().length,
  moderateCount = clinicalService.listWorklist().filter(p => p.priority === 'MODERATE' && !p.isClosed).length,
  pendingSignoffsCount = clinicalService.listWorklist().filter(p => !p.isClosed).length,
  onReviewUrgentClick,
  hideUrgentButton = false,
  onOpenCommandPalette,
  headerRightActions,
  customHeader,
  children,
  contentClassName = 'flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto',
  footer,
}) => {
  useDemoRevision();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen flex flex-col antialiased bg-slate-50 text-slate-900 selection:bg-teal-100 selection:text-teal-900 font-sans">
      <div className="flex flex-1 min-h-screen">
        {/* 1. Unified Fixed Left Navigation Sidebar */}
        <ClinicianSidebar
          currentTab={currentTab}
          urgentCount={urgentCount}
          moderateCount={moderateCount}
          pendingSignoffsCount={pendingSignoffsCount}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* 2. Main Content Canvas */}
        <div
          className={`flex-1 ${
            sidebarCollapsed ? 'lg:pl-16' : 'lg:pl-64'
          } flex flex-col min-h-screen min-w-0 w-full transition-all duration-200`}
        >
          {typeof customHeader === 'function' ? (
            customHeader({ onOpenMobileMenu: () => setMobileSidebarOpen(true) })
          ) : customHeader ? (
            customHeader
          ) : (
            <ClinicianHeader
              searchQuery={searchQuery}
              onSearchChange={onSearchChange}
              selectedClinic={selectedClinic}
              onSelectClinic={onSelectClinic}
              urgentCount={urgentCount}
              onReviewUrgentClick={onReviewUrgentClick}
              hideUrgentButton={hideUrgentButton}
              pageTitle={pageTitle}
              pageSubtitle={pageSubtitle}
              rightActions={headerRightActions}
              onOpenMobileMenu={() => setMobileSidebarOpen(true)}
              onOpenCommandPalette={onOpenCommandPalette}
            />
          )}

          <main id="main-content" tabIndex={-1} className={contentClassName}>
            {children}
          </main>
          {footer}
        </div>
      </div>
    </div>
  );
};

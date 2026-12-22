import { queueWaitMinutes } from '../../domain/clinical';
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { ClinicianShell } from '../doctor/components/ClinicianShell';
import { SlaTrackerRow } from './components/SlaTrackerRow';
import { UrgencyTabSelector, WorklistTabType } from './components/UrgencyTabSelector';
import { WorklistToolbar } from './components/WorklistToolbar';
import { WorklistTable } from './components/WorklistTable';
import { PatientPreviewDrawer } from './components/PatientPreviewDrawer';
import { BatchSelectionBar } from './components/BatchSelectionBar';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { clinicalService, downloadJson } from '../../services/clinicalService';
import { useDemoRevision } from '../../hooks/useDemoRevision';
import { WorklistPatientItem, SlaSummary } from './types/worklist';

export const ClinicalWorklistPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // Route awareness: urgent triage queue vs general patient worklist
  const isUrgentRoute =
    location.pathname === '/doctor/urgent' ||
    location.pathname === '/doctor/triage' ||
    searchParams.get('filter') === 'urgent';

  // Core Data Source (Single Source of Truth)
  useDemoRevision();
  const patients = clinicalService.listWorklist();

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClinic, setSelectedClinic] = useState('All Clinics');
  const [activeTab, setActiveTab] = useState<WorklistTabType>(() =>
    location.pathname.includes('/urgent') || location.pathname.includes('/triage') ? 'urgent' : 'all_signoffs'
  );
  const [selectedDisease, setSelectedDisease] = useState('All Diseases');
  const [selectedEye, setSelectedEye] = useState('All Eyes');
  const [selectedSlaStatus, setSelectedSlaStatus] = useState('All SLA Status');
  const [rapidProgressionOnly, setRapidProgressionOnly] = useState(false);

  // Synchronize route and query parameters with active urgency tab
  useEffect(() => {
    if (isUrgentRoute) {
      setActiveTab('urgent');
    } else {
      const filter = searchParams.get('filter');
      if (filter === 'urgent') {
        navigate('/doctor/urgent', { replace: true });
      } else if (filter === 'moderate') {
        setActiveTab('moderate');
      } else if (filter === 'normal' || filter === 'routine') {
        setActiveTab('normal');
      } else {
        setActiveTab('all_signoffs');
      }
    }
  }, [isUrgentRoute, location.pathname, searchParams, navigate]);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Selection & Modal States
  const [selectedPatientIds, setSelectedPatientIds] = useState<string[]>([]);
  const [previewPatient, setPreviewPatient] = useState<WorklistPatientItem | null>(null);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const openPalette = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !isCommandPaletteOpen) {
        event.preventDefault();
        setIsCommandPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', openPalette);
    return () => window.removeEventListener('keydown', openPalette);
  }, [isCommandPaletteOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Unified Single Source of Truth Counts
  const urgentCount = useMemo(
    () => patients.filter((p) => p.priority === 'URGENT' && !p.isClosed).length,
    [patients]
  );
  const moderateCount = useMemo(
    () => patients.filter((p) => p.priority === 'MODERATE' && !p.isClosed).length,
    [patients]
  );
  const normalCount = useMemo(
    () => patients.filter((p) => p.priority === 'ROUTINE' && !p.isClosed).length,
    [patients]
  );
  const pendingSignoffsCount = useMemo(
    () => patients.filter((p) => !p.isClosed).length,
    [patients]
  );

  const slaSummary: SlaSummary = useMemo(
    () => ({
      urgentPending: urgentCount,
      urgentOldest: 'Policy pending',
      moderatePending: moderateCount,
      awaitingSignoff: pendingSignoffsCount,
    }),
    [urgentCount, moderateCount, pendingSignoffsCount]
  );

  // Filtered & Sorted Patients
  const filteredPatients = useMemo(() => {
    const list = patients.filter((patient) => {
      if (patient.isClosed) return false;
      // 1. Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = patient.patientName.toLowerCase().includes(query);
        const matchesMrn = patient.mrn.toLowerCase().includes(query);
        const matchesNhs = patient.nhsNumber.toLowerCase().includes(query);
        const matchesBiomarker = patient.keyBiomarker.toLowerCase().includes(query);
        const matchesComplaint = patient.presentingComplaint.toLowerCase().includes(query);
        const matchesDisease = patient.disease.toLowerCase().includes(query);
        const matchesAssessment = patient.aiAssessment.toLowerCase().includes(query);
        if (
          !matchesName &&
          !matchesMrn &&
          !matchesNhs &&
          !matchesBiomarker &&
          !matchesComplaint &&
          !matchesDisease &&
          !matchesAssessment
        ) {
          return false;
        }
      }

      // 2. Tab filter
      if (activeTab === 'urgent' && patient.priority !== 'URGENT') return false;
      if (activeTab === 'moderate' && patient.priority !== 'MODERATE') return false;
      if (activeTab === 'normal' && patient.priority !== 'ROUTINE') return false;
      if (activeTab === 'all_signoffs' && !patient.aiAssessment) return false;

      // 3. Disease category
      if (selectedDisease !== 'All Diseases' && patient.disease !== selectedDisease) {
        return false;
      }

      // 4. Eye Laterality
      if (selectedEye !== 'All Eyes' && patient.eye !== selectedEye) {
        return false;
      }

      // 5. SLA status
      if (selectedSlaStatus !== 'All SLA Status' && patient.slaStatus !== selectedSlaStatus) {
        return false;
      }

      // 6. Rapid progression filter
      if (rapidProgressionOnly && !patient.rapidProgression) {
        return false;
      }

      return true;
    });

    // Default sorting by urgency / SLA remaining
    return list.sort((a, b) => {
      const urgencyScore = { URGENT: 1, MODERATE: 2, ROUTINE: 3 };
      const scoreDiff = urgencyScore[a.priority] - urgencyScore[b.priority];
      if (scoreDiff !== 0) return scoreDiff;
      return queueWaitMinutes(b.queueTime) - queueWaitMinutes(a.queueTime);
    });
  }, [
    patients,
    searchQuery,
    activeTab,
    selectedDisease,
    selectedEye,
    selectedSlaStatus,
    rapidProgressionOnly,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDisease, selectedEye, selectedSlaStatus, rapidProgressionOnly, pageSize]);

  // Selected Patients Objects
  const selectedPatients = useMemo(() => {
    return patients.filter((p) => selectedPatientIds.includes(p.id));
  }, [patients, selectedPatientIds]);

  // Handlers
  const handleToggleSelectPatient = (patientId: string) => {
    setSelectedPatientIds((prev) =>
      prev.includes(patientId) ? prev.filter((id) => id !== patientId) : [...prev, patientId]
    );
  };

  const handleToggleSelectAll = () => {
    const allFilteredIds = filteredPatients.map((p) => p.id);
    const areAllSelected = allFilteredIds.every((id) => selectedPatientIds.includes(id));
    if (areAllSelected) {
      setSelectedPatientIds((prev) => prev.filter((id) => !allFilteredIds.includes(id)));
    } else {
      setSelectedPatientIds((prev) => Array.from(new Set([...prev, ...allFilteredIds])));
    }
  };

  const handleClearSelection = () => {
    setSelectedPatientIds([]);
  };

  const handleClearAllFilters = () => {
    setSearchQuery('');
    setSelectedDisease('All Diseases');
    setSelectedEye('All Eyes');
    setSelectedSlaStatus('All SLA Status');
    setRapidProgressionOnly(false);
  };

  const handleReviewScanReport = (patient: WorklistPatientItem) => {
    navigate(`/doctor/signoff?id=${patient.id}&mrn=${patient.mrn}`);
  };

  const handleReviewCase = (patient: WorklistPatientItem) => {
    navigate(`/doctor/signoff?id=${patient.id}&mrn=${patient.mrn}`);
  };

  const handleRowClick = (patient: WorklistPatientItem) => {
    setPreviewPatient(patient);
  };

  const handleApprovePatient = (patient: WorklistPatientItem) => handleReviewCase(patient);
  const handleConfirmSignBatch = (_batchList: WorklistPatientItem[]) => {
    showToast('Batch signing is unavailable. Review and approve each case individually.');
    setSelectedPatientIds([]);
  };
  const handleActionMenuClick = (patient: WorklistPatientItem, action: string) => {
    if (action === 'longitudinal') navigate(`/doctor/patients?mrn=${patient.mrn}`);
    else showToast('This action requires the backend. No reassignment or priority change was made.');
  };
  const handleExport = () => downloadJson('worklist.json', filteredPatients);

  const handleTabChange = (tab: WorklistTabType) => {
    setActiveTab(tab);
    setCurrentPage(1);
    if (tab === 'urgent') {
      if (location.pathname !== '/doctor/urgent') {
        navigate('/doctor/urgent');
      }
    } else {
      if (location.pathname !== '/doctor/worklist' || searchParams.get('filter') !== tab) {
        navigate(`/doctor/worklist?filter=${tab}`);
      }
    }
  };

  return (
    <ClinicianShell
      currentTab={isUrgentRoute ? 'urgent' : 'worklist'}
      pageTitle={isUrgentRoute ? 'Urgent Clinical Triage' : 'Clinical Worklist'}
      pageSubtitle={
        isUrgentRoute
          ? 'Active High Risk Queue (≤ 1 Hour Target SLA)'
          : 'Triage Queue'
      }
      searchQuery={searchQuery}
      selectedClinic={selectedClinic}
      onSelectClinic={setSelectedClinic}
      urgentCount={urgentCount}
      moderateCount={moderateCount}
      pendingSignoffsCount={pendingSignoffsCount}
      hideUrgentButton={true}
      onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      contentClassName="flex-1 flex flex-col p-4 sm:p-6 lg:p-7 space-y-4 max-w-[1700px] w-full mx-auto overflow-x-hidden"
    >
      {/* Urgent Triage Queue Indicator */}
      {isUrgentRoute && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-red-50/90 border border-red-200 rounded-xl text-xs text-red-900 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="material-symbols-outlined text-red-600 text-[20px] animate-pulse shrink-0">
              priority_high
            </span>
            <div>
              <span className="font-bold text-red-900">Urgent Triage Active:</span>{' '}
              <span className="text-red-800">
                Displaying {urgentCount} critical cases requiring rapid ophthalmologist review with timing policy pending review.
              </span>
            </div>
          </div>
          <button
            onClick={() => handleTabChange('all_signoffs')}
            className="inline-flex items-center gap-1 font-semibold text-red-700 hover:text-red-900 hover:underline shrink-0 cursor-pointer"
          >
            <span>View Full Worklist</span>
            <span aria-hidden="true" className="material-symbols-outlined text-[15px]">arrow_forward</span>
          </button>
        </div>
      )}

      {/* 1. KPI / SLA Summary Row Bento Grid */}
      <SlaTrackerRow
        summary={slaSummary}
        normalCount={normalCount}
        activeFilter={activeTab}
        showUrgentCard={isUrgentRoute}
        onUrgentFilterClick={() => handleTabChange('urgent')}
        onModerateFilterClick={() => handleTabChange('moderate')}
        onSignoffFilterClick={() => handleTabChange('all_signoffs')}
        onNormalFilterClick={() => handleTabChange('normal')}
      />

      {/* 2. Urgency Segmented Underline Tabs */}
      <UrgencyTabSelector
        activeTab={activeTab}
        onTabChange={handleTabChange}
        urgentCount={urgentCount}
        moderateCount={moderateCount}
        normalCount={normalCount}
        allSignoffsCount={pendingSignoffsCount}
        showUrgentTab={isUrgentRoute}
      />

      {/* 3. Unified Toolbar: Search + Compact Dropdown Filters + Rapid Risk + Export */}
      <WorklistToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedDisease={selectedDisease}
        onDiseaseChange={setSelectedDisease}
        selectedEye={selectedEye}
        onEyeChange={setSelectedEye}
        selectedSlaStatus={selectedSlaStatus}
        onSlaStatusChange={setSelectedSlaStatus}
        rapidProgressionOnly={rapidProgressionOnly}
        onToggleRapidProgression={() => setRapidProgressionOnly(!rapidProgressionOnly)}
        onExport={handleExport}
        onClearAllFilters={handleClearAllFilters}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      {/* 4. Dense Clinical Triage Table */}
      <WorklistTable
        patients={filteredPatients}
        selectedPatientIds={selectedPatientIds}
        onToggleSelectPatient={handleToggleSelectPatient}
        onToggleSelectAll={handleToggleSelectAll}
        onRowClick={handleRowClick}
        onReviewScanReport={handleReviewScanReport}
        onReviewCase={handleReviewCase}
        currentPage={currentPage}
        totalItems={patients.length}
        onPageChange={setCurrentPage}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        onActionMenuClick={handleActionMenuClick}
      />

      {/* 5. Slide-Over Preview Drawer (420px) */}
      <PatientPreviewDrawer
        patient={previewPatient}
        isOpen={Boolean(previewPatient)}
        onClose={() => setPreviewPatient(null)}
        onOpenFullReport={handleReviewCase}
        onApprove={handleApprovePatient}
      />

      {/* 6. Floating Batch Action Bar & Modal */}
      <BatchSelectionBar
        selectedPatients={selectedPatients}
        onClearSelection={handleClearSelection}
        onConfirmSignBatch={handleConfirmSignBatch}
      />

      {/* 7. ⌘K Command Palette Modal */}
      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        patients={patients}
        onSelectPatient={(p) => setPreviewPatient(p)}
        onSelectFilter={(tab) => setActiveTab(tab)}
      />

      {/* 8. Floating Toast Notification */}
      {toastMessage && (
        <div role="status" className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-xl text-xs flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <span aria-hidden="true" className="material-symbols-outlined text-teal-400 text-[18px]">info</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </ClinicianShell>
  );
};

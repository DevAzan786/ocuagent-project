import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ClinicianShell } from '../doctor/components/ClinicianShell';
import { PatientRosterSidebar, SortOption } from './components/PatientRosterSidebar';
import { LongitudinalHeaderCard } from './components/LongitudinalHeaderCard';
import { ProgressionGraphWidget } from './components/ProgressionGraphWidget';
import { HistoricalEncountersTable } from './components/HistoricalEncountersTable';
import { ClinicalProfileOverview } from './components/ClinicalProfileOverview';
import { EncounterDetailModal } from './components/EncounterDetailModal';
import { LongitudinalDeltaModal } from './components/LongitudinalDeltaModal';
import { PatientDossierDrawer } from '../doctor/components/PatientDossierDrawer';
import { PatientSignoffContext } from '../doctor/types/signoff';
import { clinicalService } from '../../services/clinicalService';
import { ServiceState } from '../../components/common/ServiceState';
import { HistoricalEncounter } from './types/tracking';

export const LongitudinalTrackingPage: React.FC = () => {
  const navigate = useNavigate();

  // State
  const patients = clinicalService.listTracking();
  const [query, setQuery] = useSearchParams();
  const requested = query.get('mrn');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(requested ? clinicalService.findPatient(requested)?.id ?? '' : patients[0]?.id ?? '');
  const [historyLoading, setHistoryLoading] = useState(() => patients.length === 0);
  const [historyError, setHistoryError] = useState('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedSort, setSelectedSort] = useState<SortOption>('risk');
  const [selectedClinic, setSelectedClinic] = useState<string>('All Clinics');

  // Underline Tabs state
  const [activeTab, setActiveTab] = useState<'progression' | 'encounters' | 'clinical'>('progression');

  const [activeEncounter, setActiveEncounter] = useState<HistoricalEncounter | null>(null);
  const [isDeltaModalOpen, setIsDeltaModalOpen] = useState<boolean>(false);
  const [isDossierOpen, setIsDossierOpen] = useState<boolean>(false);

  // Filter & sort patients for left roster
  const filteredAndSortedPatients = useMemo(() => {
    const list = patients.filter((p) => {
      // Category filter
      if (categoryFilter === 'diabetic_retinopathy' && p.category !== 'diabetic_retinopathy') {
        return false;
      }
      if (categoryFilter === 'glaucoma' && p.category !== 'glaucoma') {
        return false;
      }
      if (categoryFilter === 'rapid_flagged' && !p.isRapidFlagged) {
        return false;
      }

      // Search filter
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.mrn.toLowerCase().includes(q) ||
        p.currentDiagnosis.toLowerCase().includes(q)
      );
    });

    // Sort order (Highest Risk first by default)
    return list.sort((a, b) => {
      if (selectedSort === 'risk') {
        if (a.isRapidFlagged && !b.isRapidFlagged) return -1;
        if (!a.isRapidFlagged && b.isRapidFlagged) return 1;
        return 0;
      }
      if (selectedSort === 'name') {
        return a.name.localeCompare(b.name);
      }
      if (selectedSort === 'last_visit') {
        return new Date(b.lastExamDate).getTime() - new Date(a.lastExamDate).getTime();
      }
      return 0;
    });
  }, [patients, categoryFilter, searchQuery, selectedSort]);

  // Selected patient
  const selectedPatient = useMemo(() => {
    return (
      patients.find((p) => p.id === selectedPatientId) ||
      filteredAndSortedPatients[0] ||
      patients[0]
    );
  }, [patients, selectedPatientId, filteredAndSortedPatients]);

  useEffect(() => {
    let active = true;
    void clinicalService.loadTracking().then(() => {
      if (active) { setHistoryLoading(false); setHistoryError(''); }
    }).catch(cause => {
      if (active) { setHistoryLoading(false); setHistoryError((cause as Error).message || 'Clinical history could not be loaded.'); }
    });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const match = requested ? patients.find(patient => patient.mrn.toLowerCase() === requested.toLowerCase()) : undefined;
    if (match) setSelectedPatientId(match.id);
    else if (!selectedPatientId && patients[0]) setSelectedPatientId(patients[0].id);
  }, [requested, patients, selectedPatientId]);

  // Structured patient dossier context for slide-out profile drawer
  const dossierContext: PatientSignoffContext | undefined = useMemo(
    () => selectedPatient ? ({
      name: selectedPatient.name,
      age: selectedPatient.age,
      gender: selectedPatient.gender === 'Female' ? 'F' : selectedPatient.gender === 'Male' ? 'M' : 'Other',
      mrn: selectedPatient.mrn,
      dob: selectedPatient.dob,
      chiefComplaint: selectedPatient.condition,
      systemicHistory: `HbA1c: ${selectedPatient.lastHbA1c}, BP: ${selectedPatient.bloodPressure}, Allergies: ${selectedPatient.allergies}`,
      encounterId: selectedPatient.encounters?.[0]?.id || '',
      examDate: selectedPatient.encounters?.[0]?.date || 'Not recorded',
      status: 'Awaiting Physician Signoff',
    }) : undefined,
    [selectedPatient]
  );

  const handleExportTimeline = () => {
    if (!selectedPatient) return;
    const jsonStr = JSON.stringify(selectedPatient, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedPatient.name.replace(/\s+/g, '_')}_Longitudinal_EHR.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStartConsultation = () => {
    if (!selectedPatient) return;
    navigate(`/doctor/signoff?mrn=${selectedPatient.mrn}`);
  };

  if (historyLoading) return <ServiceState title="Loading clinical history" message="Retrieving encounter history from the clinic server." />;
  if (historyError) return <ServiceState title="History unavailable" message={historyError} />;
  if (requested && !patients.some(p => p.mrn === requested)) return <ServiceState title="History not available" message="This patient has no longitudinal record." />;
  if (!selectedPatient) return <ServiceState title="No patient history" message="No patient encounters are available in this clinic workspace." />;
  return (
    <ClinicianShell
      currentTab="patients"
      contentClassName="flex-1 flex flex-col md:flex-row min-w-0 overflow-hidden p-0 max-w-none md:h-[calc(100vh-56px)]"
      customHeader={(props) => (
        <header className="h-14 bg-white border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-[0_1px_2px_rgba(15,23,42,0.03)] shrink-0 no-print">
          {/* Left: Mobile trigger + Clean Page Title "Patients" */}
          <div className="flex items-center gap-2.5">
            {props.onOpenMobileMenu && (
              <button
                onClick={props.onOpenMobileMenu}
                className="lg:hidden p-1.5 text-slate-500 hover:text-slate-800 rounded-md hover:bg-slate-100 transition-colors"
                aria-label="Open sidebar navigation"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[20px]">menu</span>
              </button>
            )}

            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-900 tracking-tight text-sm sm:text-base">
                Patients
              </span>
              <span className="text-[11px] font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full font-semibold">
                {patients.length} records
              </span>
            </div>
          </div>

          {/* Right: Clean minimal items only — no search, no Live pill, no clinic dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsDossierOpen(true)}
              className="h-8 px-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs transition-colors flex items-center gap-1.5"
              title="Open full Patient Dossier"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-teal-700">
                clinical_notes
              </span>
              <span className="hidden sm:inline">Dossier</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/doctor/worklist')}
              className="h-8 px-3 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg shadow-2xs transition-colors flex items-center gap-1.5"
              title="Open Clinical Worklist"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[15px]">list_alt</span>
              <span className="hidden sm:inline">Worklist</span>
            </button>
          </div>
        </header>
      )}
    >
      {/* ── 1. LEFT PANEL: PATIENT DIRECTORY & ROSTER ── */}
      <PatientRosterSidebar
        patients={filteredAndSortedPatients}
        selectedPatientId={selectedPatient.id}
        onSelectPatient={(p) => { setSelectedPatientId(p.id); setQuery({ mrn: p.mrn }); }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        categoryFilter={categoryFilter}
        onSelectCategory={setCategoryFilter}
        selectedSort={selectedSort}
        onSelectSort={setSelectedSort}
        selectedClinic={selectedClinic}
        onSelectClinic={setSelectedClinic}
      />

      {/* ── 2. RIGHT PANEL: PATIENT CHART & DETAIL VIEW ── */}
      <section className="flex-1 overflow-y-auto bg-slate-50/70 flex flex-col min-w-0">
        {/* Sticky Patient Header Card */}
        <LongitudinalHeaderCard
          patient={selectedPatient}
          onExportTimeline={handleExportTimeline}
          onStartConsultation={handleStartConsultation}
          onOpenDeltaModal={() => setIsDeltaModalOpen(true)}
          onOpenDossier={() => setActiveTab('clinical')}
        />

        {/* Inner Content Area */}
        <div className="p-4 sm:p-6 space-y-4 flex-1">
          {/* Underline Tabs: Progression, Encounters (4), Profile & Labs */}
          <div className="border-b border-slate-200">
            <nav className="flex items-center gap-5 text-xs -mb-px overflow-x-auto whitespace-nowrap">
              <button
                type="button"
                onClick={() => setActiveTab('progression')}
                className={`py-2.5 font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                  activeTab === 'progression'
                    ? 'border-teal-700 text-teal-900 font-semibold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>Progression</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('encounters')}
                className={`py-2.5 font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                  activeTab === 'encounters'
                    ? 'border-teal-700 text-teal-900 font-semibold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>Encounters</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600 font-semibold">
                  {selectedPatient.encounters.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('clinical')}
                className={`py-2.5 font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                  activeTab === 'clinical'
                    ? 'border-teal-700 text-teal-900 font-semibold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>Profile &amp; Labs</span>
              </button>
            </nav>
          </div>

          {/* Tab 1: Visual Longitudinal Progression */}
          {activeTab === 'progression' && (
            <div className="animate-fadeIn">
              <ProgressionGraphWidget
                patient={selectedPatient}
                onOpenEncounter={(enc) => setActiveEncounter(enc)}
                onOpenDeltaModal={() => setIsDeltaModalOpen(true)}
              />
            </div>
          )}

          {/* Tab 2: Chronological Consultation History Table Card */}
          {activeTab === 'encounters' && (
            <div className="animate-fadeIn">
              <HistoricalEncountersTable
                encounters={selectedPatient.encounters}
                onOpenEncounter={(enc) => setActiveEncounter(enc)}
              />
            </div>
          )}

          {/* Tab 3: Structured Clinical Profile Overview */}
          {activeTab === 'clinical' && (
            <div className="animate-fadeIn">
              <ClinicalProfileOverview patient={selectedPatient} />
            </div>
          )}
        </div>
      </section>

      {/* ── 3. MODALS & DRAWERS ── */}
      <EncounterDetailModal
        isOpen={Boolean(activeEncounter)}
        onClose={() => setActiveEncounter(null)}
        encounter={activeEncounter}
        patientName={selectedPatient.name}
        mrn={selectedPatient.mrn}
      />

      <LongitudinalDeltaModal
        isOpen={isDeltaModalOpen}
        onClose={() => setIsDeltaModalOpen(false)}
        patientName={selectedPatient.name}
        mrn={selectedPatient.mrn}
      />

      {/* Structured Clinical Profile Slide-out Drawer */}
      {dossierContext && <PatientDossierDrawer
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        patient={dossierContext}
      />}
    </ClinicianShell>
  );
};

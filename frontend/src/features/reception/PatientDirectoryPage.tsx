import { clinicalService, downloadJson } from '../../services/clinicalService';
import { useDemoRevision } from '../../hooks/useDemoRevision';
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ReceptionNavbar } from './components/ReceptionNavbar';
import { IntakeMetricsStrip } from './components/IntakeMetricsStrip';
import { PatientSearchBar } from './components/PatientSearchBar';
import { PatientTable } from './components/PatientTable';
import { AutonomousTriageStrip } from './components/AutonomousTriageStrip';

/**
 * PatientDirectoryPage — "OcuAgent - Patient Directory & Intake Hub"
 *
 * Stitch screen: 18a69fd08bab4a57bc3c8b71e6a45b22
 * Route: /reception
 *
 * This is a Reception-role screen only (logged in as Reception Desk staff).
 * Navigation fix: All dead href="#" links replaced with proper routes.
 */
export const PatientDirectoryPage: React.FC = () => {
  const navigate = useNavigate();
  useDemoRevision();
  const PATIENT_DATA = clinicalService.listReception();
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [toast, setToast] = useState('');
  const [pendingPatientId, setPendingPatientId] = useState<string>();

  /** Filter patient rows against live search query */
  const filteredPatients = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return PATIENT_DATA.filter(
      (p) =>
        (riskFilter === 'All' || p.tags.some(tag => tag.label.toLowerCase().includes(riskFilter.toLowerCase())) ||
          (riskFilter === 'Routine' && p.condition.toLowerCase().includes('routine'))) &&
        (p.name.toLowerCase().includes(q) ||
        p.mrn.toLowerCase().includes(q) ||
        p.phone.includes(q) ||
        p.condition.toLowerCase().includes(q)),
    );
  }, [searchQuery, riskFilter, PATIENT_DATA]);

  const handleExport = () => {
    downloadJson('patient-directory.json', filteredPatients);
  };

  const handleNewPatient = () => {
    navigate('/reception/new-patient');
  };

  const handleNewVisit = async (patientId: string) => {
    setPendingPatientId(patientId);
    setToast('');
    try {
      const encounter = await clinicalService.createRepeatEncounter(patientId);
      navigate(`/reception/intake/${encounter.encounterId}`);
    } catch (error) {
      setToast((error as Error).message || 'Could not create a new visit. No encounter was opened.');
    } finally {
      setPendingPatientId(undefined);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col font-body-md antialiased text-on-surface"
      style={{ backgroundColor: '#F8FAFC' }}
    >
      {/* Sticky Clinical Workstation Navbar */}
      <ReceptionNavbar onNewPatient={handleNewPatient} />

      {/* Main Workspace */}
      <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-7xl mx-auto px-6 lg:px-8 py-6 space-y-6">

        {/* Breadcrumb + Page Title — cohesive SaaS typography */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-outline-variant/30">
          <div>
            <div className="flex items-center space-x-2 text-on-surface-variant text-xs">
              <span>Outpatient Department</span>
              <span className="text-outline">/</span>
              <span>Intake Desk</span>
              <span className="text-outline">/</span>
              <span className="text-primary font-semibold">Active Directory</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-on-surface tracking-tight mt-1">
              Patient Registry &amp; Intake Hub
            </h1>
          </div>
        </div>

        {/* 4-card metric summary */}
        <IntakeMetricsStrip />

        {/* Search & Filter toolbar */}
        <PatientSearchBar onSearch={setSearchQuery} onExport={handleExport} onRiskChange={setRiskFilter} />

        {/* Patient data table */}
        <PatientTable patients={filteredPatients} onNewVisit={handleNewVisit} pendingPatientId={pendingPatientId} />

        {/* AI Autonomous Triage Strip */}
        <AutonomousTriageStrip />

      </main>

      {/* Minimal module footer — Stitch spec */}
      <footer className="mt-auto border-t border-outline-variant/30 bg-surface-container-lowest">
        <div className="w-full max-w-7xl mx-auto px-6 lg:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col space-y-1">
            <div className="font-headline-sm text-headline-sm font-bold text-primary">OcuAgent</div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              © 2025 OcuAgent Technologies Inc. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-on-surface text-surface px-4 py-3 rounded-lg shadow-lg font-body-sm text-body-sm max-w-md text-center animate-fade-in">
          <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-primary-fixed shrink-0">info</span>
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};

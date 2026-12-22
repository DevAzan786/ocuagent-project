import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useParams } from 'react-router-dom';
import { ClinicianShell } from './components/ClinicianShell';
import { SignoffPatientHeader } from './components/SignoffPatientHeader';
import { PrimaryFindingCard } from './components/PrimaryFindingCard';
import { DifferentialDiagnosesCard } from './components/DifferentialDiagnosesCard';
import { SynthesizedFindingsTable } from './components/SynthesizedFindingsTable';
import { TriageUrgencySelector } from './components/TriageUrgencySelector';
import { LongitudinalHistoryTimeline } from './components/LongitudinalHistoryTimeline';
import { CarePlanDirectivesCard } from './components/CarePlanDirectivesCard';
import { AttendingPhysicianImpressionCard } from './components/AttendingPhysicianImpressionCard';
import { SignoffActionDock } from './components/SignoffActionDock';
import { SignoffSuccessModal } from './components/SignoffSuccessModal';
import { InteractiveViewerModal } from './components/InteractiveViewerModal';
import { EhrPdfPreviewModal } from './components/EhrPdfPreviewModal';
import { EmergencyReferralModal } from './components/EmergencyReferralModal';
import { LongitudinalDeltaModal } from '../tracking/components/LongitudinalDeltaModal';
import { PendingSignoffQueueTable } from './components/PendingSignoffQueueTable';
import { clinicalService } from '../../services/clinicalService';
import { useDemoRevision } from '../../hooks/useDemoRevision';
import { ServiceState } from '../../components/common/ServiceState';
import { WorklistPatientItem } from '../worklist/types/worklist';

import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { TriageUrgencyLevel, CarePlanDirective } from './types/signoff';

export const ClinicalSignoffPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const routeId = useParams().id;
  const requestedRef = searchParams.get('id') || searchParams.get('mrn') || (routeId ? (clinicalService.findPatient(routeId) ? routeId : `MRN-${routeId}`) : undefined);
  const resolved = requestedRef ? clinicalService.findPatient(requestedRef) : undefined;
  useDemoRevision();
  const patientsList = clinicalService.listWorklist();
  const selectedPatientId = resolved?.encounterId ?? null;

  // Derived counts for shell sidebar & badges
  const pendingSignoffsCount = useMemo(
    () => patientsList.filter((p) => !p.isClosed).length,
    [patientsList]
  );
  const urgentCount = useMemo(
    () => patientsList.filter((p) => !p.isClosed && p.priority === 'URGENT').length,
    [patientsList]
  );
  const moderateCount = useMemo(
    () => patientsList.filter((p) => !p.isClosed && p.priority === 'MODERATE').length,
    [patientsList]
  );

  // Active patient object
  const activePatientItem = useMemo(() => {
    if (!selectedPatientId) return null;
    return patientsList.find((p) => p.id === selectedPatientId) || null;
  }, [selectedPatientId, patientsList]);


  // Next pending patient in queue
  const nextPendingPatient = useMemo(() => {
    const pending = patientsList.filter((p) => !p.isClosed && p.id !== selectedPatientId);
    return pending.length > 0 ? pending[0] : null;
  }, [patientsList, selectedPatientId]);

  const [triageUrgency, setTriageUrgency] = useState<TriageUrgencyLevel>('urgent');
  const [directives, setDirectives] = useState<CarePlanDirective[]>([]);
  const [doctorNotes, setDoctorNotes] = useState<string>('');
  const [reviewVersion, setReviewVersion] = useState(1);
  const [savedNotes, setSavedNotes] = useState('');
  const [savedDetails, setSavedDetails] = useState('');
  const currentDetails = JSON.stringify({ priority: triageUrgency, directives });
  useUnsavedChanges(!!activePatientItem && (doctorNotes !== savedNotes || currentDetails !== savedDetails));
  const [feedback, setFeedback] = useState('');
  useEffect(() => { if(selectedPatientId && clinicalService.findPatient(selectedPatientId)) { const r = clinicalService.getReview(selectedPatientId); setDoctorNotes(r.notes); setSavedNotes(r.notes); setReviewVersion(r.version); setDirectives(r.directives ?? []); setSavedDetails(JSON.stringify({ priority: r.priority.toLowerCase(), directives: r.directives ?? [] })); setTriageUrgency(r.priority.toLowerCase() as TriageUrgencyLevel); setFeedback(''); } }, [selectedPatientId]);
  const [isSavingDraft, setIsSavingDraft] = useState<boolean>(false);

  // Modals
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
  const [showViewerModal, setShowViewerModal] = useState<boolean>(false);
  const [showPdfModal, setShowPdfModal] = useState<boolean>(false);
  const [showReferralModal, setShowReferralModal] = useState<boolean>(false);
  const [showDeltaModal, setShowDeltaModal] = useState<boolean>(false);

  // Grouped Navigation States
  const [activeLeftTab, setActiveLeftTab] = useState<'primary' | 'differentials' | 'biomarkers' | 'all'>('primary');
  const [activeRightTab, setActiveRightTab] = useState<'triage' | 'history' | 'all'>('triage');

  // Handlers
  const handleSelectPatient = (p: WorklistPatientItem) => {
    setSearchParams({ id: p.id, mrn: p.mrn });
  };

  const handleBackToQueue = () => {
    setSearchParams({});
  };

  const handleToggleDirective = (id: string) => {
    setDirectives((prev) =>
      prev.map((d) => (d.id === id ? { ...d, checked: !d.checked } : d))
    );
  };

  const handleAddDirective = (text: string) => {
    const newDir: CarePlanDirective = {
      id: `dir-${Date.now()}`,
      label: text,
      checked: true,
    };
    setDirectives((prev) => [...prev, newDir]);
  };

  const persistReview = async (status?: 'approved' | 'rejected') => {
    if (!selectedPatientId) return false;
    setIsSavingDraft(true); setFeedback('');
    try {
      const priority = triageUrgency.toUpperCase() as 'URGENT' | 'MODERATE' | 'ROUTINE';
      const current = clinicalService.getReview(selectedPatientId);
      let reason: string | undefined;
      if (status === 'rejected') {
        reason = window.prompt('Enter the clinical reason for rejecting this encounter:')?.trim();
        if (!reason || reason.length < 8) { setFeedback('A rejection reason of at least 8 characters is required.'); return false; }
      } else if (priority !== current.priority) {
        reason = window.prompt('Explain the clinical reason for changing triage priority:')?.trim();
        if (!reason || reason.length < 8) { setFeedback('A triage priority change reason of at least 8 characters is required.'); return false; }
      }
      const result = await clinicalService.saveReview(selectedPatientId, doctorNotes, priority, reviewVersion, status, directives, reason);
      setReviewVersion(result.version); setSavedNotes(doctorNotes); setSavedDetails(currentDetails);
      setFeedback(status ? `Review ${status}.` : 'Review draft saved to the clinic server.');
      if (status === 'approved') setShowSuccessModal(true);
      return true;
    } catch (error) { setFeedback((error as Error).message); return false; }
    finally { setIsSavingDraft(false); }
  };
  const handleSaveDraft = () => { void persistReview(); };
  const handleRejectCase = async () => { if (window.confirm('Reject this case?')) await persistReview('rejected'); };

  const handleModifyFindings = () => {
    const edit = prompt('Adjust primary finding severity or differential diagnosis:', primaryFinding.diagnosisTitle);
    if (edit) {
      setDoctorNotes((prev) => `${prev}\n[Modified by Attending]: ${edit}`);
    }
  };

  const handleSignAndFinalize = async () => {
    if (window.confirm('Approve this review? ')) await persistReview('approved');
  };
  if (requestedRef && (!resolved || !activePatientItem)) return <ServiceState title="Review not available" message="This identifier has no review case. No other patient has been substituted." />;

  // If NO patient is currently selected, render the Pending Signoffs Queue ranked by wait time!
  if (!selectedPatientId || !activePatientItem) {
    return (
      <ClinicianShell
        currentTab="signoffs"
        pageTitle="Pending Clinical Signoffs"
        pageSubtitle="Ranked by priority and queue time"
        urgentCount={urgentCount}
        moderateCount={moderateCount}
        pendingSignoffsCount={pendingSignoffsCount}
        contentClassName="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-5"
      >
        <PendingSignoffQueueTable
          patients={patientsList}
          onSelectPatient={handleSelectPatient}
        />
      </ClinicianShell>
    );
  }

  // REVIEW WORKSTATION MODE FOR SELECTED PATIENT
  const details = clinicalService.getReviewDetails(resolved!.id);
  const patient = details.patient;
  const primaryFinding = details.primary;
  return (
    <ClinicianShell
      currentTab="signoffs"
      pageTitle="Clinical Report Sign Off"
      pageSubtitle="Diagnostic Review &amp; Verification Workstation"
      urgentCount={urgentCount}
      moderateCount={moderateCount}
      pendingSignoffsCount={pendingSignoffsCount}
      contentClassName="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto flex flex-col gap-5 pb-6"
      footer={
        <SignoffActionDock
          onRejectCase={handleRejectCase}
          onModifyFindings={handleModifyFindings}
          onSaveDraft={handleSaveDraft}
          onSignAndFinalize={handleSignAndFinalize}
          isSavingDraft={isSavingDraft}
          closed={!!activePatientItem?.isClosed}
        />
      }
    >
      {feedback && <div role="status" className="p-3 bg-amber-50 text-amber-950 rounded-lg text-sm">{feedback}<button className="ml-3 underline" onClick={() => { if (doctorNotes !== savedNotes && !window.confirm('Replace unsaved notes with the latest saved review?')) return; const r = clinicalService.getReview(selectedPatientId!); setDoctorNotes(r.notes); setSavedNotes(r.notes); setReviewVersion(r.version); setDirectives(r.directives ?? []); setSavedDetails(JSON.stringify({ priority: r.priority.toLowerCase(), directives: r.directives ?? [] })); setTriageUrgency(r.priority.toLowerCase() as TriageUrgencyLevel); setFeedback('Latest version loaded.'); }}>Reload latest review</button></div>}
      {/* Navigation Return Bar to Pending Signoffs Queue */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleBackToQueue}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors cursor-pointer shadow-2xs"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Back to Signoff Queue ({pendingSignoffsCount} pending)</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 hidden sm:inline">Active Case:</span>
          <span className="text-xs font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md">
            {activePatientItem.patientName}
          </span>
          {nextPendingPatient && (
            <button
              type="button"
              onClick={() => handleSelectPatient(nextPendingPatient)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer shadow-2xs ml-1"
              title={`Jump to next pending patient: ${nextPendingPatient.patientName}`}
            >
              <span>Next Case</span>
              <span aria-hidden="true" className="material-symbols-outlined text-[15px]">skip_next</span>
            </button>
          )}
        </div>
      </div>
      {/* 1. PATIENT CONTEXT HEADER WITH INTEGRATED METRICS & DOSSIER */}
      <SignoffPatientHeader
        patient={patient}
        onPreviewPdf={() => setShowPdfModal(true)}
        onEmergencyRefer={() => setShowReferralModal(true)}
      />

      {/* 2. 60/40 SPLIT GRID WITH ORGANIZED SEGMENTED TABS */}
      <fieldset disabled={!!activePatientItem.isClosed} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: DIAGNOSTIC ANALYSIS (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Segmented Tab Header for Left Column */}
            <div className="p-1 bg-slate-100 rounded-xl flex items-center gap-1 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveLeftTab('primary')}
                className={`h-8 px-3 shrink-0 rounded-lg text-xs font-semibold transition ${
                  activeLeftTab === 'primary'
                    ? 'bg-teal-700 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Primary Finding &amp; XAI
              </button>
              <button
                type="button"
                onClick={() => setActiveLeftTab('differentials')}
                className={`h-8 px-3 shrink-0 rounded-lg text-xs font-semibold transition ${
                  activeLeftTab === 'differentials'
                    ? 'bg-teal-700 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Differentials ({details.differentials.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveLeftTab('biomarkers')}
                className={`h-8 px-3 shrink-0 rounded-lg text-xs font-semibold transition ${
                  activeLeftTab === 'biomarkers'
                    ? 'bg-teal-700 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Recorded Measurements ({details.findings.length})
              </button>
            </div>

            {/* Tab 1: Primary Finding */}
            {activeLeftTab === 'primary' && (
              <PrimaryFindingCard
                finding={primaryFinding}
                onOpenInteractiveViewer={() => setShowViewerModal(true)}
              />
            )}

            {/* Tab 2: Differentials */}
            {activeLeftTab === 'differentials' && (
              <DifferentialDiagnosesCard candidates={details.differentials} />
            )}

            {/* Tab 3: Lesion Matrix */}
            {activeLeftTab === 'biomarkers' && (
              <SynthesizedFindingsTable
                encounterId={patient.encounterId}
                rows={details.findings}
              />
            )}
          </div>

          {/* RIGHT COLUMN: DECISION, DIRECTIVES & HISTORY (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Segmented Tab Header for Right Column */}
            <div className="p-1 bg-slate-100 rounded-xl flex items-center gap-1 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveRightTab('triage')}
                className={`h-8 px-3 shrink-0 rounded-lg text-xs font-semibold transition ${
                  activeRightTab === 'triage'
                    ? 'bg-teal-700 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Triage &amp; Directives
              </button>
              <button
                type="button"
                onClick={() => setActiveRightTab('history')}
                className={`h-8 px-3 shrink-0 rounded-lg text-xs font-semibold transition ${
                  activeRightTab === 'history'
                    ? 'bg-teal-700 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Longitudinal History
              </button>
            </div>

            {/* Tab 1: Triage & Care Plan */}
            {activeRightTab === 'triage' && (
              <>
                <TriageUrgencySelector
                  selectedLevel={triageUrgency}
                  onSelectLevel={setTriageUrgency}
                />
                <CarePlanDirectivesCard
                  directives={directives}
                  onToggleDirective={handleToggleDirective}
                  onAddDirective={handleAddDirective}
                />
              </>
            )}

            {/* Tab 2: Longitudinal History Timeline */}
            {(activeRightTab === 'history' || activeRightTab === 'all') && (
              <LongitudinalHistoryTimeline
                entries={details.history}
                onOpenDeltaModal={() => setShowDeltaModal(true)}
              />
            )}
          </div>
        </fieldset>

      {/* 3. DEDICATED FULL-WIDTH ATTENDING PHYSICIAN IMPRESSION & ORDERS CARD */}
      <fieldset disabled={!!activePatientItem.isClosed}><AttendingPhysicianImpressionCard
        doctorNotes={doctorNotes}
        onNotesChange={setDoctorNotes}
      /></fieldset>

      {/* 4. MODALS */}
      <SignoffSuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        patient={patient}
        doctorNotes={doctorNotes}
        onReturnToQueue={handleBackToQueue}
      />

      <InteractiveViewerModal
        isOpen={showViewerModal}
        onClose={() => setShowViewerModal(false)}
        imageUrl={primaryFinding.thumbnailUrl}
        overlayUrl={primaryFinding.overlayUrl}
        patientName={patient.name}
      />

      <EhrPdfPreviewModal
        isOpen={showPdfModal}
        onClose={() => setShowPdfModal(false)}
        patient={patient}
      />

      <EmergencyReferralModal
        isOpen={showReferralModal}
        onClose={() => setShowReferralModal(false)}
        patient={patient}
      />

      <LongitudinalDeltaModal
        isOpen={showDeltaModal}
        onClose={() => setShowDeltaModal(false)}
        patientName={patient.name}
        mrn={patient.mrn}
      />
    </ClinicianShell>
  );
};

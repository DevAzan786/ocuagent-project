import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ReceptionNavbar } from './components/ReceptionNavbar';
import { RegistrationWizardStrip } from './components/RegistrationWizardStrip';
import { PatientMedicalContextPanel } from './components/PatientMedicalContextPanel';
import { IntakeChatConsole } from './components/IntakeChatConsole';
import { IntakeActionDock } from './components/IntakeActionDock';
import { clinicalService, downloadJson } from '../../services/clinicalService';
import { ServiceState } from '../../components/common/ServiceState';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';

export function IntakeChatPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const identity = id ? clinicalService.findPatient(id) : undefined;
  const [draft, setDraft] = useState(() => identity ? clinicalService.getIntakeDraft(identity.id) : '');
  const [savedDraft, setSavedDraft] = useState(draft);
  const [feedback, setFeedback] = useState('');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  useUnsavedChanges(draft !== savedDraft);
  useEffect(() => {
    if (!id || !clinicalService.findPatient(id)) {
      setLoadState('error');
      setFeedback('This patient or encounter is not available in the current clinic session.');
      return;
    }
    let active = true;
    setLoadState('loading');
    void clinicalService.loadIntake(id).then(() => {
      if (!active) return;
      const stored = clinicalService.getIntakeDraft(id);
      setDraft(stored);
      setSavedDraft(stored);
      setFeedback('');
      setLoadState('ready');
    }).catch(error => {
      if (active) {
        setFeedback((error as Error).message);
        setLoadState('error');
      }
    });
    return () => { active = false; };
  }, [id, identity?.id, loadAttempt]);

  if (!identity) return <ServiceState title="Intake record not found" message="Select a patient from the directory. No default patient has been substituted." />;
  if (loadState !== 'ready') return (
    <ServiceState
      title={loadState === 'loading' ? 'Loading intake record' : 'Intake record unavailable'}
      message={loadState === 'loading' ? 'Loading the saved conversation from the clinic server.' : feedback}
      onRetry={loadState === 'error' ? () => setLoadAttempt(attempt => attempt + 1) : undefined}
    />
  );
  const registration = clinicalService.getRegistration(identity.id);
  const history = clinicalService.listTracking().find(patient => patient.mrn === identity.mrn);
  const patient = {
    fullName: identity.name, mrn: identity.mrn,
    demographics: `${identity.gender}, ${identity.age} years`,
    lastEncounter: history?.lastExamDate ?? 'Not recorded',
    baseline: registration?.eyeHistory || history?.currentDiagnosis || 'Not recorded',
    riskClassification: 'Awaiting assessment',
    chiefComplaint: registration?.symptomsDescription || clinicalService.listWorklist().find(row => row.mrn === identity.mrn)?.presentingComplaint || 'Not recorded',
    riskTags: [],
  };
  const saveDraft = async () => {
    try {
      await clinicalService.saveIntakeDraft(identity.id, draft);
      setSavedDraft(draft);
      setFeedback('Conversation draft saved.');
    } catch (error) { setFeedback((error as Error).message); }
  };

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] font-body-md antialiased flex flex-col min-h-screen">
      <ReceptionNavbar hideNewPatientButton onNewPatient={() => navigate('/reception/new-patient')} />
      <RegistrationWizardStrip currentStep={2} />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="min-w-0 lg:col-span-4"><PatientMedicalContextPanel patient={patient} /></div>
          <div className="min-w-0 lg:col-span-8">
            <IntakeChatConsole key={identity.id} mrn={identity.mrn} inputValue={draft} onInputChange={(value, saved) => { setDraft(value); if (saved) setSavedDraft(value); }} />
          </div>
        </div>
        {feedback && <p role="status" className="mt-4 text-sm text-slate-600">{feedback}</p>}
      </main>
      <IntakeActionDock
        onPauseDraft={() => void saveDraft()}
        onExportTranscript={() => downloadJson('intake-transcript.json', { patient: identity, messages: clinicalService.getMessages(identity.id), draft })}
        onProceed={() => navigate(`/reception/fundus?patient=${identity.id}`)}
      />
    </div>
  );
}

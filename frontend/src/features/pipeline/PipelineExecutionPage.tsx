import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { PipelineNavbar } from './components/PipelineNavbar';
import { PipelineOrchestrationCard } from './components/PipelineOrchestrationCard';
import { PatientContextStrip } from '../reception/components/PatientContextStrip';
import { clinicalService } from '../../services/clinicalService';
import { ServiceState } from '../../components/common/ServiceState';
import { api } from '../../services/api/endpoints';
import type { PipelineAgentStep } from './types/pipeline';

export function PipelineExecutionPage() {
  const navigate = useNavigate();
  const [query] = useSearchParams();
  const ref = query.get('patient');
  const patient = ref ? clinicalService.findPatient(ref) : undefined;

  const [steps, setSteps] = useState<PipelineAgentStep[]>(clinicalService.getPipelineSteps());
  const [progressPercent, setProgressPercent] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [estimatedSecondsRemaining, setEstimatedSecondsRemaining] = useState(15);
  const [unavailable, setUnavailable] = useState(true);

  useEffect(() => {
    if (!patient || import.meta.env.VITE_DATA_ADAPTER !== 'http') return;
    const currentEncounterId = patient.encounterId;
    let eventSource: EventSource | null = null;
    let isCancelled = false;

    async function connectToLiveAnalysis() {
      try {
        await api.startAnalysis(currentEncounterId);
        if (isCancelled) return;
        setUnavailable(false);

        const sseUrl = api.getEventStreamUrl(currentEncounterId);
        eventSource = new EventSource(sseUrl);

        eventSource.onmessage = async () => {
          if (isCancelled) return;
          try {
            const data = await api.getAnalysis(currentEncounterId);
            if (isCancelled || !data) return;
            const mappedSteps: PipelineAgentStep[] = data.steps.map((s) => ({
              id: s.id,
              name: s.name,
              description: s.description,
              status: s.status === 'failed' ? 'queued' : s.status,
              executionTime: s.executionTime,
              activeMessage: s.activeMessage,
              order: s.order,
            }));
            setSteps(mappedSteps);
            setProgressPercent(data.progress_percent);
            setCompletedCount(data.completed_count);
            setEstimatedSecondsRemaining(data.estimated_seconds_remaining);

            if (data.status === 'completed' || data.progress_percent >= 100) {
              eventSource?.close();
            }
          } catch {
            // Keep current steps
          }
        };

        eventSource.onerror = () => {
          if (!isCancelled) {
            eventSource?.close();
            setUnavailable(true);
          }
        };
      } catch {
        if (!isCancelled) {
          setUnavailable(true);
        }
      }
    }

    void connectToLiveAnalysis();

    return () => {
      isCancelled = true;
      eventSource?.close();
    };
  }, [patient]);

  if (!patient)
    return (
      <ServiceState
        title="Select an encounter"
        message="Open the pipeline from a patient intake. No default patient will be used."
      />
    );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PipelineNavbar currentStage={4} />
      <PatientContextStrip
        patientName={patient.name}
        demographics={`${patient.gender}, ${patient.age} years`}
        mrn={patient.mrn}
        indication={
          clinicalService.getRegistration(patient.id)?.symptomsDescription ||
          clinicalService.listWorklist().find((row) => row.mrn === patient.mrn)?.presentingComplaint ||
          'Not recorded'
        }
      />
      <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="max-w-[680px] mx-auto space-y-5">
          <Link to={`/reception/fundus?patient=${patient.id}`} className="text-sm text-teal-800 hover:underline">
            Back to image selection
          </Link>
          <PipelineOrchestrationCard
            steps={steps}
            progressPercent={progressPercent}
            completedCount={completedCount}
            estimatedSecondsRemaining={estimatedSecondsRemaining}
            unavailable={unavailable}
            onRunInBackground={() => navigate('/reception')}
            onOpenCaseSummary={() => navigate(`/doctor/signoff?mrn=${patient.mrn}`)}
          />
        </div>
      </main>
    </div>
  );
}

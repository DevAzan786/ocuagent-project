import { PipelineAgentStep, PipelinePatientContext } from '../types/pipeline';

export const MOCK_PIPELINE_PATIENT: PipelinePatientContext = {
  name: 'Ayesha Malik',
  age: 45,
  gender: 'Female',
  mrn: 'MRN 8841',
  dob: 'Oct 14, 1980',
  procedure: 'Bilateral Fundus Photography',
  imageQualityScore: 99.4,
};

export const INITIAL_PIPELINE_STEPS: PipelineAgentStep[] = [
  {
    id: 'step-intake',
    name: 'Intake Agent',
    description: 'Symptom extraction & risk tagging complete (T2D 12 yrs, HbA1c 8.4%)',
    status: 'completed',
    executionTime: '0.4s',
    order: 1,
  },
  {
    id: 'step-memory',
    name: 'Memory Agent',
    description: 'Historical match found: 1 prior visit (March 2024 · Grade 1 NPDR)',
    status: 'completed',
    executionTime: '0.6s',
    order: 2,
  },
  {
    id: 'step-imaging',
    name: 'Retinal Imaging Agent',
    description: 'CLAHE normalization applied; deep feature inference & Grad-CAM generated',
    status: 'completed',
    executionTime: '1.8s',
    order: 3,
  },
  {
    id: 'step-diagnosis',
    name: 'Diagnosis Agent',
    description: 'Differential synthesis: Diabetic Retinopathy Grade 3 identified (88% confidence)',
    status: 'completed',
    executionTime: '0.9s',
    order: 4,
  },
  {
    id: 'step-triage',
    name: 'Triage Agent',
    description: 'Evaluating clinical thresholds against guidelines: Flagging Urgent Priority',
    status: 'active',
    activeMessage: 'Parsing macular edema markers against diabetic eye screening criteria...',
    order: 5,
  },
  {
    id: 'step-report',
    name: 'Report & Scheduling Agents',
    description: 'Compiling synthesized clinical summary, care directives & specialist referral slot',
    status: 'queued',
    order: 6,
  },
];

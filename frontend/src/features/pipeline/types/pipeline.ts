export type AgentExecutionStatus = 'completed' | 'active' | 'queued';

export interface PipelineAgentStep {
  id: string;
  name: string;
  description: string;
  status: AgentExecutionStatus;
  executionTime?: string;
  activeMessage?: string;
  order: number;
}

export interface PipelinePatientContext {
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  mrn: string;
  dob: string;
  procedure: string;
  imageQualityScore: number;
}

import type { Actor } from './types';

export interface CurrentTool { name: string; usage: string; friction: string; url: string }
export interface JobData {
  title: string;
  situation: string;
  motivation: string;
  outcome: string;
  currentTools: CurrentTool[];
  buildmateRole: string;
  switchRequirement: string;
  purchaseOutcome: string;
  notes: string;
}
export interface BuyingJob {
  id: string;
  personaId: string;
  data: JobData;
  evidenceIds: string[];
  createdAt: string;
  updatedAt: string;
  updatedBy: Actor;
}
export interface JobSource {
  id: string;
  title: string;
  url: string;
  kind: 'framework' | 'retailer' | 'manufacturer' | 'prior_discussion';
  finding: string;
  limit: string;
  access: string;
  researchedAt: string;
}
export interface JobsWorkspace {
  version: number;
  status: 'research_informed_drafts';
  jobs: BuyingJob[];
  sources: JobSource[];
}
export interface JobSaveRequest { expectedVersion: number; reviewer: string; data: JobData }

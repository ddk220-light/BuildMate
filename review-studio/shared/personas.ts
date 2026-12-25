import type { Actor } from './types';

export interface PersonaData {
  icon: string;
  name: string;
  role: string;
  background: string;
  interests: string[];
  goal: string;
  constraints: string;
  interactionStyle: string;
  keepEngaged: string;
  exampleQuestion: string;
}

export interface Persona {
  id: string;
  data: PersonaData;
  createdAt: string;
  updatedAt: string;
  updatedBy: Actor;
}

export interface PersonasWorkspace {
  version: number;
  status: 'draft_assumptions';
  personas: Persona[];
  researchBasis: { title: string; url: string }[];
}

export interface PersonaSaveRequest {
  expectedVersion: number;
  reviewer: string;
  data: PersonaData;
}

import type { Actor } from './types';

export interface JourneyData {
  title: string;
  summary: string;
  personaIds: string[];
  startingPoint: string;
  exampleRequest: string;
  inputGuidance: string;
  decision: string;
  optionalQuestion: string;
  comparisonCriteria: string[];
  successCriteria: string;
  refinementExample: string;
  tutorialText: string;
}

export interface Journey {
  id: string;
  icon: string;
  inputKind: 'project_text' | 'learning_goal' | 'tutorial_text';
  data: JourneyData;
  createdAt: string;
  updatedAt: string;
  updatedBy: Actor;
}

export interface JourneysWorkspace {
  version: number;
  status: 'agreed_starting_set';
  journeys: Journey[];
  researchBasis: { title: string; url: string }[];
}

export interface JourneySaveRequest {
  expectedVersion: number;
  reviewer: string;
  data: JourneyData;
}


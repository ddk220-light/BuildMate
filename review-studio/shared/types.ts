export type Kind = 'catalog' | 'research' | 'sources' | 'conversations';
export type Status = 'pending' | 'needs_changes' | 'accepted' | 'excluded' | 'needs_rereview';
export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
export type Data = { [key: string]: Json };
export interface Actor { name: string; identity: 'tailscale' | 'local' | 'agent' }
export interface ReviewNote { id: string; text: string; blocking: boolean; resolved: boolean; actor: Actor; createdAt: string; turnIndex?: number }
export interface Revision { revision: number; previousRevision: number; actor: Actor; createdAt: string; reason: string; supportingUrl?: string; changedFields: string[]; data: Data }
export interface Acceptance { revision: number; actor: Actor; acceptedAt: string; dependencyRevisions: Record<string, number> }
export interface ReviewRecord {
  key: string; id: string; kind: Kind; title: string; data: Data; original: Data;
  revision: number; status: Status; notes: ReviewNote[]; history: Revision[];
  acceptance: Acceptance | null; dependencies: string[]; issues: string[]; ready: boolean;
}
export interface Dataset { id: string; title: string; retailer: string; category: string; snapshotDate: string; categories: {id: string; title: string}[] }
export interface Counts { total: number; pending: number; needs_changes: number; accepted: number; excluded: number; needs_rereview: number }
export interface Summary { counts: Record<Kind, Counts>; readyConversationIds: string[]; blockers: {key: string; reason: string}[]; trainingReady: false }
export interface ProcessingResult {
  status: 'processing' | 'needs_review' | 'ready_for_baseline'; processor: string; processedAt: string;
  summary: string; changes: {key: string; note: string}[]; unresolved: {key: string; note: string}[]; exportPath?: string;
}
export interface SubmissionSummary { id: string; createdAt: string; reviewer: Actor; message: string; conversationIds: string[]; status: 'submitted' | ProcessingResult['status']; readyCount: number }
export interface Workspace {
  dataset: Dataset; version: number; records: ReviewRecord[]; summary: Summary;
  submissions: SubmissionSummary[]; reviewer: Actor | null;
}
export interface SaveRequest {
  expectedVersion: number; expectedRevision: number; data: Data;
  decision: 'save' | 'accept' | 'request_changes' | 'exclude' | 'reopen';
  reviewer: string; note?: string; reason?: string; supportingUrl?: string; turnIndex?: number; resolveNoteIds?: string[];
}
export interface SubmissionRequest { expectedVersion: number; reviewer: string; message: string; conversationIds: string[] }
export interface SubmissionDetail extends SubmissionSummary {
  workspaceVersion: number; records: ReviewRecord[]; changedKeys: string[]; baseFingerprints: Record<string, string>;
  result: ProcessingResult | null; blockers: {key: string; reason: string}[];
}
export interface Evidence { raw?: Json; text?: string; label: string; url?: string; capturedAt?: string }

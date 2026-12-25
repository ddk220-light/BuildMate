/** Import the user-requested single-pick drafts into the local review workspace. */
import { readFile, writeFile, rename } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import type { Data, ReviewRecord } from './shared/types.ts';
import { changedFields, clone, refreshRecords, titleFor } from './server/domain.ts';

const root = resolve(import.meta.dirname, '..');
const revisionRoot = join(root, 'research/raspberry-pi-rag/2026-09-08-choice-v3');
const statePath = join(root, 'research/retailer-review/adafruit-pi-20260907/workspace.json');
const decode = (text: string) => JSON.parse(text.replace(/^\uFEFF/, ''));
const read = async (path: string) => decode(await readFile(path, 'utf8'));
const json = (data: unknown) => `${JSON.stringify(data, null, 2)}\n`;
const beforeText = await readFile(statePath, 'utf8');
const state = decode(beforeText);
const preserved = JSON.stringify(state.records.filter((r: ReviewRecord) => r.kind === 'catalog' || r.kind === 'sources'));
const corpus = await read(join(revisionRoot, 'corpus.json'));
const conversations = await read(join(revisionRoot, 'conversations.json'));
const actor = { name: 'Codex choice-flow revision', identity: 'agent' as const };
const at = new Date().toISOString();
const reason = 'User requested one optional question, three explained options, context-led revisions and a user-owned single pick. Human review pending.';
const changes: { key: string; revision: number; fields: string[] }[] = [];
for (const [kind, inputs] of [['research', corpus.cards], ['conversations', conversations.conversations]] as const) {
  for (const input of inputs as Data[]) {
    const data = clone(input), id = String(data.id), key = `${kind}/${id}`;
    let record = state.records.find((r: ReviewRecord) => r.key === key) as ReviewRecord | undefined;
    const fields = record ? changedFields(record.data, data) : Object.keys(data);
    if (!fields.length) continue;
    if (record && (record.acceptance || record.notes.length || record.status !== 'pending' || record.history.some(change => change.actor.identity !== 'agent'))) {
      throw new Error(`${key} has a human edit or review decision. Preserve it and inspect before applying this revision.`);
    }
    if (!record) {
      record = { key, id, kind, title: titleFor(kind, data, id), data, original: clone(data), revision: 1, status: 'pending', notes: [], history: [], acceptance: null, dependencies: [], issues: [], ready: false };
      state.records.push(record);
      record.history.push({ revision: 1, previousRevision: 0, actor, createdAt: at, reason, changedFields: fields, data: clone(data) });
    } else {
      const previousRevision = record.revision;
      record.revision++;
      record.data = data;
      record.history.push({ revision: record.revision, previousRevision, actor, createdAt: at, reason, changedFields: fields, data: clone(data) });
    }
    changes.push({ key, revision: record.revision, fields });
  }
}
if (!changes.length) throw new Error('These drafts are already imported. No changes saved.');
state.inputs.corpus = corpus;
state.inputs.conversations = conversations;
state.version++;
const summary = refreshRecords(state.records);
const structuralIssues = state.records.flatMap((r: ReviewRecord) => r.issues.filter(issue => !issue.includes('needs review (') && !issue.includes('has unresolved review issues.')).map(issue => `${r.key}: ${issue}`));
if (structuralIssues.length) throw new Error(structuralIssues.join('\n'));
if (preserved !== JSON.stringify(state.records.filter((r: ReviewRecord) => r.kind === 'catalog' || r.kind === 'sources'))) throw new Error('Catalog/source records changed during the choice import.');
if (summary.counts.catalog.accepted !== 47) throw new Error('Expected the 47 catalog acceptances to remain intact.');
if (await readFile(statePath, 'utf8') !== beforeText) throw new Error('Workspace changed during preparation. No import saved.');
const backupPath = `${statePath}.before-choice-v3-${state.version - 1}.json`;
await writeFile(backupPath, beforeText, { encoding: 'utf8', flag: 'wx' });
const temporary = `${statePath}.choice-v3.tmp`;
await writeFile(temporary, json(state), 'utf8');
await rename(temporary, statePath);
const report = { imported_at: at, workspace_version: state.version, backup_path: backupPath, actor, changes, catalog_acceptances_preserved: 47, source_records_unchanged: true, counts: summary.counts, training_started: false };
await writeFile(join(revisionRoot, 'review-import.json'), json(report), 'utf8');
console.log(json({ workspaceVersion: state.version, changedRecords: changes.length, counts: summary.counts, backup: backupPath }));

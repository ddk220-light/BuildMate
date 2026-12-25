/** One local, reviewable import of the September 8 research revision. */
import { createHash } from 'node:crypto';
import { readFile, writeFile, rename } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import type { Data, Evidence, Kind, ReviewRecord } from './shared/types.ts';
import { changedFields, clone, refreshRecords, titleFor } from './server/domain.ts';

const root = resolve(import.meta.dirname, '..');
const revisionRoot = join(root, 'research/raspberry-pi-rag/2026-09-08');
const statePath = join(root, 'research/retailer-review/adafruit-pi-20260907/workspace.json');
const decode = (value: string) => JSON.parse(value.replace(/^\uFEFF/, ''));
const read = async (path: string) => decode(await readFile(path, 'utf8'));
const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;
const beforeText = await readFile(statePath, 'utf8');
const state = decode(beforeText);
const updateUnreviewed = process.argv.includes('--update-unreviewed');
const beforeCatalog = JSON.stringify(state.records.filter((r: ReviewRecord) => r.kind === 'catalog'));
const inputs = {
  research: (await read(join(revisionRoot, 'corpus.json'))).cards as Data[],
  sources: (await read(join(revisionRoot, 'sources.json'))).sources as Data[],
  conversations: (await read(join(revisionRoot, 'conversations.json'))).conversations as Data[],
};
state.inputs.corpus = await read(join(revisionRoot, 'corpus.json'));
state.inputs.sources = await read(join(revisionRoot, 'sources.json'));
state.inputs.conversations = await read(join(revisionRoot, 'conversations.json'));
const actor = { name: 'Codex research revision', identity: 'agent' as const };
const at = new Date().toISOString();
const reason = 'Expanded project research and detailed development conversations following the user review. Human acceptance pending.';
const changes: {key: string; revision: number; fields: string[]}[] = [];
for (const kind of ['sources', 'research', 'conversations'] as Kind[]) {
  for (const input of inputs[kind as keyof typeof inputs]) {
    const data = clone(input);
    const id = String(data.id), key = `${kind}/${id}`;
    let record = state.records.find((r: ReviewRecord) => r.key === key) as ReviewRecord | undefined;
    const onlyOurEdits = updateUnreviewed && record?.history.every(change => change.actor.identity === 'agent' && change.actor.name === actor.name);
    if (record && ((!onlyOurEdits && record.revision !== 1) || record.acceptance || record.notes.length || record.status !== 'pending')) {
      throw new Error(`${key} has a user decision or edit. Inspect it before importing this draft.`);
    }
    if (kind === 'sources') {
      if (record && !onlyOurEdits) throw new Error('This revision was already imported. Do not overwrite its reviews.');
      const meta = await read(join(revisionRoot, String(data.snapshot_metadata)));
      const text = await readFile(join(revisionRoot, String(data.snapshot_text)), 'utf8');
      const normalized = text.replaceAll('\r\n', '\n');
      if (createHash('sha256').update(normalized).digest('hex') !== meta.text_sha256) throw new Error(`Capture mismatch: ${key}`);
      data.capture_status = 'captured';
      data.capture_note = meta.partial ? 'Selected source document capture; linked documents are separate.' : meta.fetch_error ? 'Previously saved source text; latest refresh failed. See the original capture date.' : 'Saved source text, with the original response and extraction metadata.';
      const evidence: Evidence = { text, raw: meta, label: String(data.capture_note), url: String(data.url), capturedAt: String(meta.captured_at) };
      state.evidence[key] = evidence;
    }
    if (!record) {
      record = { key, id, kind, title: titleFor(kind, data, id), data, original: clone(data), revision: 1, status: 'pending', notes: [], history: [], acceptance: null, dependencies: [], issues: [], ready: false };
      record.history.push({ revision: 1, previousRevision: 0, actor, createdAt: at, reason, changedFields: Object.keys(data), data: clone(data) });
      state.records.push(record);
      changes.push({ key, revision: 1, fields: Object.keys(data) });
    } else {
      const fields = changedFields(record.data, data);
      if (!fields.length) continue;
      const previousRevision = record.revision;
      record.revision++;
      record.data = data;
      record.history.push({ revision: record.revision, previousRevision, actor, createdAt: at, reason, changedFields: fields, data: clone(data) });
      changes.push({key, revision: record.revision, fields});
    }
  }
}
state.version++;
const summary = refreshRecords(state.records);
const structuralIssues = state.records.flatMap((r: ReviewRecord) => r.issues.filter(issue => !issue.includes('needs review (') && !issue.includes('has unresolved review issues.')).map(issue => `${r.key}: ${issue}`));
if (structuralIssues.length) throw new Error(structuralIssues.join('\n'));
// Catalog contents, revisions, acceptances and dependency revisions must remain exact.
if (beforeCatalog !== JSON.stringify(state.records.filter((r: ReviewRecord) => r.kind === 'catalog'))) throw new Error('Catalog changed during research import.');
if (summary.counts.catalog.accepted !== 47) throw new Error('Expected all 47 catalog acceptances to remain.');
if (await readFile(statePath, 'utf8') !== beforeText) throw new Error('Workspace changed during preparation; import has not been saved.');
const backupPath = `${statePath}.before-research-v2-${state.version - 1}.json`;
await writeFile(backupPath, beforeText, { encoding: 'utf8', flag: 'wx' });
const temporary = `${statePath}.research-v2.tmp`;
await writeFile(temporary, json(state), 'utf8');
await rename(temporary, statePath);
const report = { imported_at: at, workspace_version: state.version, backup_path: backupPath, actor, changes, catalog_acceptances_preserved: 47, counts: summary.counts, training_started: false };
await writeFile(join(revisionRoot, 'review-import.json'), json(report), 'utf8');
console.log(json({workspaceVersion: state.version, changedRecords: changes.length, counts: summary.counts, backup: backupPath}));

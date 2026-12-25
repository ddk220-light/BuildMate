import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStore, type ReviewStore } from './store.ts';
import { createApp } from './app.ts';
import type { Data, SaveRequest, Workspace } from '../shared/types.ts';

async function fixture() {
  const projectRoot = await mkdtemp(join(tmpdir(), 'review-studio-'));
  const dataRoot = join(projectRoot, 'working');
  await mkdir(join(projectRoot, 'review-studio'));
  const messages = Array.from({ length: 6 }, (_, i) => i % 2 === 0
    ? { role: 'user', content: 'Help me pick a board.' }
    : { role: 'assistant', content: 'Use the documented board.', reference: {
      action: 'recommend', evidence_card_ids: ['F01'], catalog_sku_ids: ['1'], selected_sku_ids: ['1'], must_cover: ['Explain the evidence'], must_avoid: [],
    } });
  const files = {
    'catalog.json': { products: [{ sku_id: '1', name: 'Board', stock_raw: '3', fetched_at: '2026-09-07', raw_record_path: 'raw.json' }, { sku_id: '2', name: 'Unreferenced board' }] },
    'mappings.json': { offers: [{ sku_id: '1', family: 'pico', identity_status: 'confirmed', manufacturer_source_ids: ['S02'] }, { sku_id: '2', family: 'pico', identity_status: 'tentative', manufacturer_source_ids: [] }] },
    'corpus.json': { categories: [{ id: 'facts', title: 'Facts' }], cards: [{ id: 'F01', title: 'Board facts', facts: 'Original facts', sources: [{ source_id: 'S01', section: 'Facts' }] }] },
    'sources.json': { sources: [{ id: 'S01', title: 'Primary source', url: 'https://example.com/one', checked_on: '2026-09-07', snapshot_text: 'capture.txt', snapshot_metadata: 'meta.json' }, { id: 'S02', title: 'Mapping source', url: 'https://example.com/two' }] },
    'conversations.json': { dataset_id: 'fixture', split: 'development', conversations: [{ id: 'DEV01', title: 'Conversation', messages, review: { status: 'human_review_pending', reviewer: null, reviewed_at: null, notes: [] } }, { id: 'DEV02', title: 'Later conversation', messages, review: { status: 'human_review_pending' } }] },
    'raw.json': { product_stock: '3', immutable: true },
    'meta.json': { extraction: 'Partial web extraction only', checked_on: '2026-09-07' },
  };
  for (const [file, value] of Object.entries(files)) await writeFile(join(projectRoot, file), JSON.stringify(value));
  await writeFile(join(projectRoot, 'capture.txt'), 'Original saved partial evidence.');
  await writeFile(join(projectRoot, 'review-studio/dataset.json'), JSON.stringify({ id: 'fixture', title: 'Fixture', retailer: 'Fixture', category: 'Boards', snapshotDate: '2026-09-07', catalog: 'catalog.json', mappings: 'mappings.json', corpus: 'corpus.json', sources: 'sources.json', conversations: 'conversations.json' }));
  return { projectRoot, dataRoot, store: await createStore({ projectRoot, dataRoot }) };
}

async function save(store: ReviewStore, key: string, decision: SaveRequest['decision'], edit?: (data: Data) => void, extra: Partial<SaveRequest> = {}) {
  const workspace = await store.getWorkspace();
  const record = workspace.records.find(r => r.key === key)!;
  const data = structuredClone(record.data);
  edit?.(data);
  return store.saveRecord(record.kind, record.id, { expectedVersion: workspace.version, expectedRevision: record.revision, data, decision, reviewer: 'Fixture reviewer', ...extra });
}

async function ready(store: ReviewStore) {
  for (const key of ['sources/S01', 'sources/S02', 'research/F01', 'catalog/1', 'conversations/DEV01']) await save(store, key, 'accept');
}

test('save and accept persist together; stale browser edits fail and source captures stay original', async () => {
  const f = await fixture();
  const initial = await f.store.getWorkspace();
  const updated = await save(f.store, 'research/F01', 'accept', d => { d.facts = 'A human correction'; });
  const restarted = await createStore({ projectRoot: f.projectRoot, dataRoot: f.dataRoot });
  const record = (await restarted.getWorkspace()).records.find(r => r.key === 'research/F01')!;
  assert.equal(record.data.facts, 'A human correction');
  assert.equal(record.acceptance?.revision, record.revision);
  assert.equal(record.original.facts, 'Original facts');
  assert.deepEqual(record.history[0].changedFields, ['facts']);
  const app = createApp(restarted);
  const response = await app.request('/api/records/research/F01', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://localhost' }, body: JSON.stringify({ expectedVersion: initial.version, expectedRevision: 1, data: record.data, decision: 'save', reviewer: 'Second tab' }) });
  assert.equal(response.status, 409);
  assert.equal((await restarted.getWorkspace()).version, updated.version);
  assert.match((await restarted.evidence('sources', 'S01')).label, /partial/i);
  await save(restarted, 'sources/S01', 'save', d => { d.url = 'https://example.com/new'; });
  const evidence = await restarted.evidence('sources', 'S01');
  assert.equal(evidence.text, undefined);
  assert.match(evidence.label, /pending/i);
  const pendingSource = (await restarted.getWorkspace()).records.find(r => r.key === 'sources/S01')!;
  assert.equal(pendingSource.data.checked_on, null);
  assert.equal(pendingSource.data.snapshot_text, null);
  assert.equal(await readFile(join(f.projectRoot, 'capture.txt'), 'utf8'), 'Original saved partial evidence.');
  const captured = await restarted.captureSource({ expectedVersion: (await restarted.getWorkspace()).version, expectedRevision: pendingSource.revision, sourceId: 'S01', url: 'https://example.com/new', textFile: join(f.projectRoot, 'capture.txt'), capturedAt: '2026-09-07T20:00:00Z', partial: true, processor: 'Fixture processor', reason: 'Explicitly recorded fixture capture for the corrected URL' });
  assert.equal(captured.records.find(r => r.key === 'sources/S01')!.history.at(-1)!.actor.identity, 'agent');
  assert.match((await restarted.evidence('sources', 'S01')).label, /partial/i);
  assert.equal((await restarted.evidence('sources', 'S01')).url, 'https://example.com/new');
});

test('source content invalidates transitive acceptances; comments do not and requests resolve', async () => {
  const { store } = await fixture();
  await ready(store);
  assert.deepEqual((await store.getWorkspace()).summary.readyConversationIds, ['DEV01']);
  await save(store, 'sources/S01', 'save', undefined, { note: 'Informational note only' });
  assert.equal((await store.getWorkspace()).records.find(r => r.key === 'conversations/DEV01')!.status, 'accepted');
  await save(store, 'sources/S01', 'save', d => { d.title = 'Corrected source title'; });
  let workspace = await store.getWorkspace();
  assert.equal(workspace.records.find(r => r.key === 'research/F01')!.status, 'needs_rereview');
  assert.equal(workspace.records.find(r => r.key === 'conversations/DEV01')!.status, 'needs_rereview');
  await ready(store);
  await save(store, 'sources/S02', 'save', d => { d.title = 'Corrected mapping evidence'; });
  workspace = await store.getWorkspace();
  assert.equal(workspace.records.find(r => r.key === 'catalog/1')!.status, 'needs_rereview');
  assert.equal(workspace.records.find(r => r.key === 'conversations/DEV01')!.status, 'needs_rereview');
  await save(store, 'research/F01', 'request_changes', undefined, { note: 'Check this fact' });
  const note = (await store.getWorkspace()).records.find(r => r.key === 'research/F01')!.notes.at(-1)!;
  await save(store, 'research/F01', 'accept', undefined, { resolveNoteIds: [note.id] });
  assert.equal((await store.getWorkspace()).records.find(r => r.key === 'research/F01')!.notes.at(-1)!.resolved, true);
});

test('partial submissions freeze revisions, record exact provenance and export only a ready included subset', async () => {
  const { store, dataRoot } = await fixture();
  await ready(store);
  await save(store, 'conversations/DEV02', 'exclude', undefined, { reason: 'Review later' });
  const workspace = await store.getWorkspace();
  const submission = await store.submit({ expectedVersion: workspace.version, reviewer: 'Fixture reviewer', message: 'First subset', conversationIds: ['DEV01'] });
  const frozen = await readFile(join(dataRoot, 'submissions', submission.id, 'submission.json'), 'utf8');
  assert.equal(submission.readyCount, 1);
  assert.deepEqual(submission.blockers, []);
  assert.ok(Object.keys(submission.baseFingerprints).some(p => p.endsWith('catalog.json')));
  await save(store, 'research/F01', 'save', d => { d.facts = 'Later browser edit'; });
  assert.equal(await readFile(join(dataRoot, 'submissions', submission.id, 'submission.json'), 'utf8'), frozen);
  const result = await store.recordResult(submission.id, { status: 'ready_for_baseline', processor: 'Fixture processor', summary: 'Reviewed subset materialized', changes: [], unresolved: [] });
  assert.ok(result.result?.exportPath);
  const exported = JSON.parse(await readFile(join(result.result!.exportPath!, 'conversations.json'), 'utf8'));
  assert.equal(exported.conversations.length, 1);
  assert.equal(exported.conversations[0].review.status, 'human_reviewed');
  const exportedCards = JSON.parse(await readFile(join(result.result!.exportPath!, 'corpus.json'), 'utf8'));
  assert.equal(exportedCards.cards[0].facts, 'Original facts');
  const exportedSources = JSON.parse(await readFile(join(result.result!.exportPath!, 'sources.json'), 'utf8'));
  assert.equal(await readFile(join(result.result!.exportPath!, exportedSources.sources[0].snapshot_text), 'utf8'), 'Original saved partial evidence.');
  const exportedCatalog = JSON.parse(await readFile(join(result.result!.exportPath!, 'catalog-normalized.json'), 'utf8'));
  assert.equal(JSON.parse(await readFile(join(result.result!.exportPath!, exportedCatalog.products[0].raw_record_path), 'utf8')).immutable, true);
  const pending = await store.submit({ expectedVersion: (await store.getWorkspace()).version, reviewer: 'Fixture reviewer', message: 'Needs review', conversationIds: ['DEV01'] });
  await assert.rejects(store.recordResult(pending.id, { status: 'ready_for_baseline', processor: 'Fixture processor', summary: 'Cannot bypass review', changes: [], unresolved: [] }), /not ready/i);
});

test('references and selected identity determine readiness; unresolved records can be accepted as unresolved', async () => {
  const { store } = await fixture();
  await ready(store);
  await save(store, 'catalog/2', 'accept');
  let workspace: Workspace = await save(store, 'conversations/DEV01', 'save', d => {
    const messages = d.messages as Data[];
    const ref = messages[1].reference as Data;
    ref.evidence_card_ids = ['MISSING'];
    ref.selected_sku_ids = ['2'];
  });
  const conversation = workspace.records.find(r => r.key === 'conversations/DEV01')!;
  assert.ok(conversation.issues.some(issue => issue.includes('MISSING')));
  assert.ok(conversation.issues.some(issue => issue.includes('not referenced')));
  assert.ok(conversation.issues.some(issue => issue.includes('unresolved')));
  assert.equal(conversation.ready, false);
  await assert.rejects(save(store, 'conversations/DEV01', 'accept'), /not referenced|unresolved|MISSING/);
  await assert.rejects(store.saveRecord('catalog', '2', { expectedVersion: workspace.version, expectedRevision: 1, data: workspace.records.find(r => r.key === 'catalog/2')!.data, decision: 'accept', reviewer: 'Assistant' }, { name: 'Assistant', identity: 'agent' }), /human/i);
});

test('API requires same-origin JSON mutations and uses the Serve reviewer identity', async () => {
  const { store } = await fixture();
  const app = createApp(store);
  const workspace = await store.getWorkspace();
  const record = workspace.records.find(r => r.key === 'research/F01')!;
  const body = JSON.stringify({ expectedVersion: workspace.version, expectedRevision: record.revision, data: record.data, decision: 'accept', reviewer: '' });
  assert.equal((await app.request('/api/records/research/F01', { method: 'POST', headers: { Origin: 'https://unrelated.example', 'Content-Type': 'application/json' }, body })).status, 403);
  const response = await app.request('/api/records/research/F01', { method: 'POST', headers: { Origin: 'http://localhost', 'Content-Type': 'application/json', 'Tailscale-User-Login': 'reviewer@example.com' }, body });
  assert.equal(response.status, 200);
  const accepted = await response.json() as Workspace;
  assert.equal(accepted.records.find(r => r.key === 'research/F01')!.acceptance?.actor.identity, 'tailscale');
});

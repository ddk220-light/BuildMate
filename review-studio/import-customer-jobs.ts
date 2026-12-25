/** Replace only the requested agent-authored JT drafts. Back up the local desk first. */
import { readFile, writeFile, rename } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import type { Data, Kind, ReviewRecord } from './shared/types.ts';
import { clone, changedFields, refreshRecords, titleFor } from './server/domain.ts';
const root = resolve(import.meta.dirname, '..'), input = join(root, 'research/raspberry-pi-rag/2026-09-09-customer-jobs');
const dataRoot = join(root, 'research/retailer-review/adafruit-pi-20260907');
const statePath = join(dataRoot, 'workspace.json'), jobsPath = join(dataRoot, 'jobs.json');
const decode = (s: string) => JSON.parse(s.replace(/^\uFEFF/, ''));
const read = async (path: string) => decode(await readFile(path, 'utf8'));
const json = (data: unknown) => JSON.stringify(data, null, 2) + '\n';
const before = await readFile(statePath, 'utf8'), jobsBefore = await readFile(jobsPath, 'utf8');
const state = decode(before), oldJobs = decode(jobsBefore);
if (state.records.some((r: ReviewRecord) => r.data.conversation_set === 'customer_jobs_v2')) throw Error('Customer-job revision is already imported.');
const prior = state.records.filter((r: ReviewRecord) => r.kind === 'conversations' && /^JT\d\d-[AS]$/.test(r.id)) as ReviewRecord[];
if (prior.length !== 18 || prior.some(r => r.status !== 'pending' || r.notes.length || r.history.some(h => h.actor.identity !== 'agent'))) throw Error('Expected untouched agent drafts; inspect current reviews before replacing them.');
if (oldJobs.jobs.some((j: Data) => (j.updatedBy as Data).identity !== 'agent')) throw Error('Jobs contain human edits; inspect before replacing them.');
const preserved = state.records.filter((r: ReviewRecord) => !prior.some(p => p.key === r.key));
const preservedJSON = JSON.stringify(preserved);
const [convos, corpus, sources, seed, catalog] = await Promise.all(['conversations.json', 'corpus.json', 'sources.json', 'jobs.seed.json', 'catalog-context.json'].map(p => read(join(input, p))));
const at = new Date().toISOString(), actor = {name: 'Codex customer-job revision', identity: 'agent' as const};
const additions: ReviewRecord[] = [];
for (const [kind, entries] of [['sources', sources.sources], ['research', corpus.cards.filter((c: Data) => corpus.added_card_ids.includes(c.id))], ['conversations', convos.conversations]] as [Kind, Data[]][]) {
  for (const item of entries) {
    const data = clone(item), id = String(data.id), key = kind + '/' + id, previous = prior.find(r => r.key === key);
    if (kind === 'sources') {
      const text = await readFile(join(input, String(data.snapshot_text)), 'utf8'), meta = await read(join(input, String(data.snapshot_metadata)));
      for (const field of ['snapshot_text', 'snapshot_metadata']) data[field] = join(input, String(data[field])).replaceAll('\\', '/');
      data.capture_id = 'customer-jobs-' + id;
      const evidence = {text, url:data.url, capturedAt:at, label:'Focused factual notes — partial source coverage', raw:meta};
      state.captures[String(data.capture_id)] = evidence;
      state.evidence[key] = evidence;
    }
    const revision = (previous?.revision || 0) + 1;
    additions.push({key, id, kind, title:titleFor(kind, data, id), data, original:clone(previous?.original || data), revision, status:'pending', notes:[],
      history:[...(previous?.history || []), {revision, previousRevision:revision - 1, actor, createdAt:at, reason:'Requested customer-outcome revision: one explicit board comparison per persona; clarify only when the task needs it. Agent self-review; human acceptance pending.', changedFields:previous ? changedFields(previous.data, data) : Object.keys(data), data:clone(data)}], acceptance:null, dependencies:[], issues:[], ready:false});
  }
}
// Conversations first so the default review desk opens the current examples.
state.records = [...additions.filter(r => r.kind === 'conversations'), ...additions.filter(r => r.kind !== 'conversations'), ...preserved];
state.inputs.conversations.conversations = [...convos.conversations, ...state.inputs.conversations.conversations.filter((c:Data) => !prior.some(r => r.id === c.id))];
state.inputs.conversations.current_set = 'customer_jobs_v2';
state.inputs.corpus.cards.push(...corpus.cards.filter((c:Data) => corpus.added_card_ids.includes(c.id)));
state.inputs.sources.sources.push(...sources.sources);
state.version++;
const summary = refreshRecords(state.records);
const structuralIssues = additions.flatMap(r => r.issues.filter(i => !i.includes('needs review (') && !i.includes('has unresolved review issues.')).map(i => r.key + ': ' + i));
if (structuralIssues.length) throw Error(structuralIssues.join('\n'));
const keptKeys = new Set(preserved.map((r:ReviewRecord) => r.key));
if (JSON.stringify(state.records.filter((r:ReviewRecord) => keptKeys.has(r.key))) !== preservedJSON) throw Error('An unrelated review record changed.');
if (summary.counts.catalog.accepted !== 47) throw Error('Catalog acceptance changed.');
if (convos.conversations.length !== 14 || seed.jobs.length !== 9) throw Error('Unexpected scope.');
const products = new Map(catalog.products.map((p:Data) => [p.sku_id, p]));
for (const c of convos.conversations) for (const m of c.messages) for (const o of m.reference?.options || []) {
  const p = products.get(o.sku_id) as Data;
  if (!p || p.name !== o.product_name || (p.sale_price_usd ?? p.price_usd) !== o.price_usd || p.availability !== o.availability) throw Error('Offer mismatch: ' + c.id);
}
const newJobs = {version:oldJobs.version + 1, status:'research_informed_drafts', sources:seed.sources, jobs:seed.jobs.map((j:Data) => ({...j, createdAt:at, updatedAt:at, updatedBy:actor}))};
if (before !== await readFile(statePath, 'utf8') || jobsBefore !== await readFile(jobsPath, 'utf8')) throw Error('Review data changed during preparation.');
const backup = statePath + '.before-customer-jobs-' + (state.version - 1) + '.json';
await writeFile(backup, before, {encoding:'utf8', flag:'wx'});
await writeFile(jobsPath + '.before-customer-jobs-' + oldJobs.version + '.json', jobsBefore, {encoding:'utf8', flag:'wx'});
await writeFile(join(input, 'superseded-conversations.json'), json({reason:'Previous agent drafts replaced at user request; retained for provenance.', records:prior}));
await writeFile(statePath + '.customer-jobs.tmp', json(state));
await rename(statePath + '.customer-jobs.tmp', statePath);
await writeFile(jobsPath + '.customer-jobs.tmp', json(newJobs));
await rename(jobsPath + '.customer-jobs.tmp', jobsPath);
await writeFile(join(root, 'review-studio/jobs.seed.json'), json(seed));
const report = {imported_at:at, workspace_version:state.version, jobs_version:newJobs.version, current_conversations:14, retained_earlier_development_conversations:25, superseded_drafts_saved:18, unchanged_review_records:preserved.length, accepted_catalog_preserved:47, added_sources:sources.sources.length, added_cards:corpus.added_card_ids.length, structural_issues:structuralIssues, counts:summary.counts, backup, training_started:false};
await writeFile(join(input, 'review-import.json'), json(report));
console.log(json(report));

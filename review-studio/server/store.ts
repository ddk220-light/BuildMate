import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Actor, Data, Dataset, Evidence, Kind, ProcessingResult, ReviewRecord, SaveRequest, SubmissionDetail, SubmissionRequest, SubmissionSummary, Workspace } from '../shared/types.ts';
import { changedFields, clone, dependencyKeys, dependencyRevisions, object, objects, refreshRecords, same, subsetBlockers, titleFor } from './domain.ts';

export class ReviewError extends Error {
  status: 400 | 403 | 404 | 409;
  constructor(message: string, status: 400 | 403 | 404 | 409 = 400) { super(message); this.status = status; }
}

export interface StoreOptions { projectRoot?: string; dataRoot?: string; manifestPath?: string }
type InputName = 'catalog' | 'mappings' | 'corpus' | 'sources' | 'conversations';
interface StoredState {
  schemaVersion: 1; dataset: Dataset; version: number; records: ReviewRecord[];
  inputs: Record<InputName, Data>; baseFingerprints: Record<string, string>; evidence: Record<string, Evidence>;
  captures?: Record<string, Evidence>;
}
export type ResultInput = Omit<ProcessingResult, 'processedAt' | 'exportPath'>;
export interface NewSourceRequest { expectedVersion: number; reviewer: string; data: { id: string; title: string; publisher: string; url: string } }
export interface SourceCaptureRequest {
  expectedVersion: number; expectedRevision: number; sourceId: string; url: string;
  textFile: string; capturedAt: string; partial: boolean; processor: string; reason: string;
}

const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;
const decode = (text: string) => JSON.parse(text.replace(/^\uFEFF/, ''));
const now = () => new Date().toISOString();
const identifier = (value: string) => {
  if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(value)) throw new ReviewError('Invalid record or submission ID.');
  return value;
};
const actorFor = (name: string, actor?: Actor): Actor => {
  const result = actor || { name: name.trim(), identity: 'local' as const };
  if (!result.name.trim()) throw new ReviewError('Enter a reviewer name before saving.');
  return { ...result, name: result.name.trim() };
};

function makeRecord(kind: Kind, id: string, data: Data): ReviewRecord {
  return { key: `${kind}/${id}`, id, kind, title: titleFor(kind, data, id), data: clone(data), original: clone(data), revision: 1, status: 'pending', notes: [], history: [], acceptance: null, dependencies: [], issues: [], ready: false };
}

export class ReviewStore {
  readonly projectRoot: string;
  readonly dataRoot: string;
  private readonly manifestPath: string;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(options: StoreOptions = {}) {
    this.projectRoot = resolve(options.projectRoot || process.env.REVIEW_PROJECT_ROOT || fileURLToPath(new URL('../../', import.meta.url)));
    this.dataRoot = resolve(options.dataRoot || process.env.REVIEW_DATA_ROOT || join(this.projectRoot, 'research/retailer-review/adafruit-pi-20260907'));
    this.manifestPath = resolve(options.manifestPath || join(this.projectRoot, 'review-studio/dataset.json'));
  }

  private serialize<T>(operation: () => Promise<T>): Promise<T> {
    const run = this.queue.then(operation);
    this.queue = run.catch(() => undefined);
    return run;
  }

  private async writeJson(path: string, value: unknown) {
    await mkdir(dirname(path), { recursive: true });
    const temporary = `${path}.${randomUUID()}.tmp`;
    await writeFile(temporary, json(value), 'utf8');
    await rename(temporary, path);
  }

  private async read(): Promise<StoredState> {
    const state = decode(await readFile(join(this.dataRoot, 'workspace.json'), 'utf8')) as StoredState;
    refreshRecords(state.records);
    return state;
  }

  private async persist(state: StoredState) {
    refreshRecords(state.records);
    await this.writeJson(join(this.dataRoot, 'workspace.json'), state);
  }

  async initialize() {
    await this.serialize(async () => {
      try { await this.read(); return; } catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
      const manifest = decode(await readFile(this.manifestPath, 'utf8')) as Dataset & Record<InputName, string>;
      const baseFingerprints: Record<string, string> = {};
      const readOriginal = async (path: string) => {
        const absolute = resolve(path);
        const data = await readFile(absolute);
        baseFingerprints[absolute.replaceAll('\\', '/')] = createHash('sha256').update(data).digest('hex');
        return data.toString('utf8');
      };
      await readOriginal(this.manifestPath);
      const inputs = {} as Record<InputName, Data>;
      for (const name of ['catalog', 'mappings', 'corpus', 'sources', 'conversations'] as InputName[]) inputs[name] = decode(await readOriginal(resolve(this.projectRoot, manifest[name])));
      const mappingBySku = new Map(objects(inputs.mappings.offers).map(data => [String(data.sku_id), data]));
      const records = [
        ...objects(inputs.catalog.products).map(offer => makeRecord('catalog', String(offer.sku_id), { offer, mapping: mappingBySku.get(String(offer.sku_id)) || { sku_id: offer.sku_id, identity_status: 'unresolved' } })),
        ...objects(inputs.corpus.cards).map(data => makeRecord('research', String(data.id), data)),
        ...objects(inputs.sources.sources).map(data => makeRecord('sources', String(data.id), data)),
        ...objects(inputs.conversations.conversations).map(data => makeRecord('conversations', String(data.id), data)),
      ];
      const evidence: Record<string, Evidence> = {};
      for (const record of records) {
        if (record.kind === 'catalog') {
          const offer = object(record.original.offer);
          if (offer.raw_record_path) evidence[record.key] = { raw: decode(await readOriginal(resolve(dirname(resolve(this.projectRoot, manifest.catalog)), String(offer.raw_record_path)))), label: 'Original retailer API record', url: String(offer.source_url || offer.product_url || ''), capturedAt: String(offer.fetched_at || '') };
        }
        if (record.kind === 'sources') {
          const source = record.original;
          const sourceDirectory = dirname(resolve(this.projectRoot, manifest.sources));
          let metadata: Data = {};
          if (source.snapshot_metadata) metadata = decode(await readOriginal(resolve(sourceDirectory, String(source.snapshot_metadata))));
          let text: string | undefined;
          if (source.snapshot_text) {
            try { text = await readOriginal(resolve(sourceDirectory, String(source.snapshot_text))); }
            catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
          }
          if (source.web_evidence) {
            const webText = await readOriginal(resolve(sourceDirectory, String(source.web_evidence)));
            text ||= webText;
          }
          const partial = /partial|web.*extract|extraction only|not.*complete|not.*attempted/i.test(`${metadata.extraction || ''}\n${text?.slice(0, 220) || ''}`);
          evidence[record.key] = { text, raw: metadata, label: text ? (partial ? 'Partial saved web extract — not a complete page capture' : 'Saved source text capture') : 'No saved capture — source metadata only', url: String(source.url || ''), capturedAt: String(metadata.checked_on || source.checked_on || '') };
        }
      }
      const dataset: Dataset = { id: manifest.id, title: manifest.title, retailer: manifest.retailer, category: manifest.category, snapshotDate: manifest.snapshotDate, categories: objects(inputs.corpus.categories).map(category => ({ id: String(category.id), title: String(category.title) })) };
      await this.persist({ schemaVersion: 1, dataset, version: 1, records, inputs, baseFingerprints, evidence });
    });
  }

  private record(state: StoredState, kind: Kind, id: string) {
    const record = state.records.find(record => record.kind === kind && record.id === id);
    if (!record) throw new ReviewError('Record not found.', 404);
    return record;
  }

  private checkVersion(state: StoredState, version: number) {
    if (state.version !== version) throw new ReviewError('This workspace changed in another tab or processing session. Refresh before saving; keep your draft.', 409);
  }

  private async workspace(state: StoredState, reviewer: Actor | null = null): Promise<Workspace> {
    return { dataset: state.dataset, version: state.version, records: state.records, summary: refreshRecords(state.records), submissions: await this.listSubmissions(), reviewer };
  }

  async getWorkspace(reviewer: Actor | null = null): Promise<Workspace> { return this.workspace(await this.read(), reviewer); }

  async saveRecord(kind: Kind, id: string, request: SaveRequest, suppliedActor?: Actor): Promise<Workspace> {
    return this.saveWorkingRecord(kind, id, request, suppliedActor);
  }

  private async saveWorkingRecord(kind: Kind, id: string, request: SaveRequest, suppliedActor?: Actor, capture?: { id: string; evidence: Evidence }): Promise<Workspace> {
    return this.serialize(async () => {
      const state = await this.read();
      this.checkVersion(state, request.expectedVersion);
      const record = this.record(state, kind, id);
      if (record.revision !== request.expectedRevision) throw new ReviewError('This record changed. Refresh before saving; keep your draft.', 409);
      const actor = actorFor(request.reviewer, suppliedActor);
      if (request.decision === 'accept' && actor.identity === 'agent') throw new ReviewError('Only a human reviewer can accept a record.', 403);
      const data = clone(request.data);
      if (kind === 'catalog') {
        if (String(object(data.offer).sku_id) !== id || String(object(data.mapping).sku_id) !== id) throw new ReviewError('Offer and mapping SKU IDs are immutable.');
        const previousOffer = object(record.data.offer), nextOffer = object(data.offer);
        for (const field of ['retailer', 'sku_id', 'stock_raw', 'lifecycle_raw', 'fetched_at', 'raw_record_path', 'source_url']) if (!same(previousOffer[field], nextOffer[field])) throw new ReviewError(`Original catalog field ${field} is immutable. Add a manual correction to its curated field.`);
        const corrected = ['price_usd', 'sale_price_usd', 'availability', 'reported_stock_quantity'].filter(field => !same(previousOffer[field], nextOffer[field]));
        if (corrected.length && !request.reason?.trim()) throw new ReviewError('Add a reason for a manual price or stock correction.');
        if (corrected.some(field => ['availability', 'reported_stock_quantity'].includes(field)) && !request.supportingUrl?.trim()) throw new ReviewError('Add a supporting source URL for a manually verified stock correction.');
      } else if (String(data.id) !== id) throw new ReviewError('Record IDs are immutable.');
      if (kind === 'conversations' && !same(data.review, record.data.review)) throw new ReviewError('Human review attribution is managed by the acceptance action.');
      if (kind === 'sources') {
        for (const field of ['snapshot_text', 'snapshot_metadata', 'web_evidence', 'checked_on', 'capture_id', 'capture_note']) if (!capture && !same(data[field], record.data[field])) throw new ReviewError(`Saved capture field ${field} is immutable.`);
        if (data.url !== record.data.url) {
          data.capture_status = 'pending';
          data.capture_note = 'URL edited manually; the original URL capture is not evidence for this URL.';
          for (const field of ['snapshot_text', 'snapshot_metadata', 'web_evidence', 'checked_on', 'capture_id']) data[field] = null;
        } else if (!capture && !same(data.capture_status, record.data.capture_status)) throw new ReviewError('Capture status changes require an independently recorded capture.');
        if (capture) {
          state.captures ||= {};
          state.captures[capture.id] = capture.evidence;
        }
      }
      const fields = changedFields(record.data, data);
      if (fields.length) {
        const previousRevision = record.revision;
        record.revision++;
        record.data = data;
        record.history.push({ revision: record.revision, previousRevision, actor, createdAt: now(), reason: request.reason?.trim() || 'Working copy edit', ...(request.supportingUrl ? { supportingUrl: request.supportingUrl } : {}), changedFields: fields, data: clone(data) });
        if (record.acceptance) record.status = 'needs_rereview';
      }
      for (const id of request.resolveNoteIds || []) {
        const note = record.notes.find(note => note.id === id);
        if (!note) throw new ReviewError(`Review note ${id} does not exist.`);
        note.resolved = true;
      }
      const noteText = request.note?.trim() || (['request_changes', 'exclude'].includes(request.decision) ? request.reason?.trim() : '');
      if (['request_changes', 'exclude'].includes(request.decision) && !noteText) throw new ReviewError('Add a reason for this review decision.');
      if (noteText) record.notes.push({ id: randomUUID(), text: noteText, blocking: request.decision === 'request_changes', resolved: false, actor, createdAt: now(), ...(request.turnIndex !== undefined ? { turnIndex: request.turnIndex } : {}) });
      refreshRecords(state.records);
      if (request.decision === 'accept') {
        const blocking = record.issues.filter(issue => !issue.includes('needs review (') && !issue.includes('has unresolved review issues.') && !issue.includes('Capture/research pending'));
        if (blocking.length) throw new ReviewError(blocking.join(' '));
        record.acceptance = { revision: record.revision, actor, acceptedAt: now(), dependencyRevisions: dependencyRevisions(record, new Map(state.records.map(r => [r.key, r]))) };
        record.status = 'accepted';
      } else if (request.decision === 'request_changes') record.status = 'needs_changes';
      else if (request.decision === 'exclude') record.status = 'excluded';
      else if (request.decision === 'reopen') record.status = 'pending';
      state.version++;
      await this.persist(state);
      return this.workspace(state, actor.identity === 'agent' ? null : actor);
    });
  }

  async addSource(request: NewSourceRequest, suppliedActor?: Actor): Promise<Workspace> {
    return this.serialize(async () => {
      const state = await this.read();
      this.checkVersion(state, request.expectedVersion);
      const actor = actorFor(request.reviewer, suppliedActor);
      const id = identifier(request.data.id);
      if (state.records.some(record => record.key === `sources/${id}`)) throw new ReviewError('This source ID already exists.');
      const data: Data = { ...request.data, capture_status: 'pending', capture_note: 'Manually entered source; capture/research pending.' };
      const record = makeRecord('sources', id, data);
      record.history.push({ revision: 1, previousRevision: 0, actor, createdAt: now(), reason: 'Manually added source', changedFields: Object.keys(data), data: clone(data) });
      state.records.push(record);
      state.version++;
      await this.persist(state);
      return this.workspace(state, actor);
    });
  }

  async evidence(kind: Kind, id: string): Promise<Evidence> {
    const state = await this.read();
    const record = this.record(state, kind, id);
    return this.evidenceFor(state, record);
  }

  private evidenceFor(state: StoredState, record: ReviewRecord): Evidence {
    if (record.kind === 'sources' && record.data.capture_id) {
      const capture = state.captures?.[String(record.data.capture_id)];
      if (capture && capture.url === record.data.url) return capture;
    }
    if (record.kind === 'sources' && (record.data.url !== record.original.url || record.data.capture_status === 'pending')) return { label: 'Capture/research pending — this URL has no verified saved capture', url: String(record.data.url || '') };
    return state.evidence[record.key] || { raw: record.original, label: 'Original dataset record' };
  }

  async captureSource(request: SourceCaptureRequest): Promise<Workspace> {
    const state = await this.read();
    const record = this.record(state, 'sources', request.sourceId);
    if (request.url !== record.data.url) throw new ReviewError('Capture URL must match the current source URL.');
    const path = resolve(request.textFile);
    const content = await readFile(path);
    if (!content.toString('utf8').trim()) throw new ReviewError('The captured text file is empty.');
    const id = randomUUID();
    const evidence: Evidence = {
      text: content.toString('utf8'), url: request.url, capturedAt: request.capturedAt,
      label: request.partial ? 'Partial saved web extract — recorded during review processing' : 'Saved source text capture — recorded during review processing',
      raw: { capture_file: path.replaceAll('\\', '/'), sha256: createHash('sha256').update(content).digest('hex'), processor: request.processor, captured_at: request.capturedAt, partial: request.partial, source_url: request.url },
    };
    return this.saveWorkingRecord('sources', request.sourceId, {
      expectedVersion: request.expectedVersion, expectedRevision: request.expectedRevision, reviewer: request.processor,
      data: { ...record.data, capture_status: 'captured', capture_id: id, capture_note: evidence.label, checked_on: request.capturedAt },
      decision: 'save', reason: request.reason, supportingUrl: request.url,
    }, { name: request.processor, identity: 'agent' }, { id, evidence });
  }

  private submissionDirectory(id: string) { return join(this.dataRoot, 'submissions', identifier(id)); }

  async getSubmission(id: string): Promise<SubmissionDetail> {
    const directory = this.submissionDirectory(id);
    let submission: SubmissionDetail;
    try { submission = decode(await readFile(join(directory, 'submission.json'), 'utf8')); }
    catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') throw new ReviewError('Submission not found.', 404); throw error; }
    try {
      submission.result = decode(await readFile(join(directory, 'result.json'), 'utf8'));
      submission.status = submission.result!.status;
    } catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
    return submission;
  }

  async listSubmissions(): Promise<SubmissionSummary[]> {
    let entries;
    try { entries = await readdir(join(this.dataRoot, 'submissions'), { withFileTypes: true }); }
    catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []; throw error; }
    const summaries: SubmissionSummary[] = [];
    for (const entry of entries.filter(entry => entry.isDirectory() && !entry.name.startsWith('.'))) {
      const { id, createdAt, reviewer, message, conversationIds, status, readyCount } = await this.getSubmission(entry.name);
      summaries.push({ id, createdAt, reviewer, message, conversationIds, status, readyCount });
    }
    return summaries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  private async materialize(directory: string, state: StoredState, submission: SubmissionDetail, accepted: boolean) {
    const records = submission.records;
    const byKey = new Map(records.map(record => [record.key, record]));
    const includedKeys = new Set(submission.conversationIds.flatMap(id => {
      const record = byKey.get(`conversations/${id}`)!;
      return [record.key, ...dependencyKeys(record, byKey)];
    }));
    const selected = accepted ? records.filter(record => includedKeys.has(record.key)) : records;
    const dataFor = (kind: Kind) => selected.filter(record => record.kind === kind).map(record => clone(record.data));
    const evidenceFiles: Record<string, string> = {};
    const catalogData = selected.filter(record => record.kind === 'catalog').map(record => {
      const offer = clone(object(record.data.offer));
      const evidence = this.evidenceFor(state, record);
      if (evidence.raw) {
        const path = `raw-products/${identifier(record.id)}.json`;
        evidenceFiles[path] = json(evidence.raw);
        offer.raw_record_path = path;
      } else offer.raw_record_path = null;
      return offer;
    });
    const sourceData = selected.filter(record => record.kind === 'sources').map(record => {
      const source = clone(record.data);
      const evidence = this.evidenceFor(state, record);
      source.snapshot_text = null;
      source.snapshot_metadata = null;
      source.web_evidence = null;
      if (evidence.text) {
        const path = `source-snapshots/${identifier(record.id)}.txt`;
        evidenceFiles[path] = evidence.text;
        source.snapshot_text = path;
      }
      if (evidence.raw) {
        const path = `source-snapshots/${identifier(record.id)}.json`;
        evidenceFiles[path] = json(evidence.raw);
        source.snapshot_metadata = path;
      }
      return source;
    });
    const conversationData = selected.filter(record => record.kind === 'conversations' && (!accepted || submission.conversationIds.includes(record.id))).map(record => ({
      ...clone(record.data), review: { ...object(record.data.review), status: record.status === 'accepted' && record.acceptance ? 'human_reviewed' : record.status === 'needs_changes' ? 'changes_requested' : 'human_review_pending', reviewer: record.status === 'accepted' ? record.acceptance?.actor.name ?? null : null, reviewed_at: record.status === 'accepted' ? record.acceptance?.acceptedAt ?? null : null, notes: record.notes.map(note => note.text) },
    }));
    const outputs: Record<string, unknown> = {
      'catalog-normalized.json': { ...state.inputs.catalog, products: catalogData },
      'offer-mappings.json': { ...state.inputs.mappings, offers: dataFor('catalog').map(data => data.mapping) },
      'corpus.json': { ...state.inputs.corpus, cards: dataFor('research') },
      'sources.json': { ...state.inputs.sources, sources: sourceData },
      'conversations.json': { ...state.inputs.conversations, status: accepted ? 'human_reviewed_subset_for_local_baseline' : 'submitted_review_snapshot', inputs: { catalog: 'catalog-normalized.json', corpus: 'corpus.json', sources: 'sources.json', offer_mappings: 'offer-mappings.json' }, conversations: conversationData },
      'review-records.json': selected,
      'source-evidence.json': Object.fromEntries(selected.filter(record => ['sources', 'catalog'].includes(record.kind)).map(record => [record.key, this.evidenceFor(state, record)])),
    };
    const outputFingerprints: Record<string, string> = {};
    await mkdir(directory, { recursive: true });
    for (const [path, content] of Object.entries(evidenceFiles)) {
      await mkdir(dirname(join(directory, path)), { recursive: true });
      await writeFile(join(directory, path), content, 'utf8');
      outputFingerprints[path] = createHash('sha256').update(content).digest('hex');
    }
    for (const [name, data] of Object.entries(outputs)) {
      const content = json(data);
      await writeFile(join(directory, name), content, 'utf8');
      outputFingerprints[name] = createHash('sha256').update(content).digest('hex');
    }
    await this.writeJson(join(directory, 'manifest.json'), {
      dataset: state.dataset, submissionId: submission.id, workspaceVersion: submission.workspaceVersion,
      status: accepted ? 'ready_for_baseline' : 'submitted', conversationIds: submission.conversationIds,
      baseFingerprints: submission.baseFingerprints, outputFingerprints,
      revisions: Object.fromEntries(records.map(record => [record.key, record.revision])),
      acceptances: Object.fromEntries(records.filter(record => record.acceptance).map(record => [record.key, record.acceptance])),
      excludedKeys: records.filter(record => record.status === 'excluded').map(record => record.key),
      pendingKeys: records.filter(record => !['accepted', 'excluded'].includes(record.status)).map(record => record.key),
      omittedConversationIds: records.filter(record => record.kind === 'conversations' && !submission.conversationIds.includes(record.id)).map(record => record.id),
      blockers: submission.blockers, trainingReady: false,
    });
  }

  async submit(request: SubmissionRequest, suppliedActor?: Actor): Promise<SubmissionDetail> {
    return this.serialize(async () => {
      const state = await this.read();
      this.checkVersion(state, request.expectedVersion);
      const reviewer = actorFor(request.reviewer, suppliedActor);
      const conversationIds = [...new Set(request.conversationIds)];
      for (const id of conversationIds) this.record(state, 'conversations', id);
      const createdAt = now();
      const id = `${createdAt.replace(/[-:.]/g, '')}-${randomUUID().slice(0, 8)}`;
      const records = clone(state.records);
      const submission: SubmissionDetail = {
        id, createdAt, reviewer, message: request.message, conversationIds, status: 'submitted', readyCount: records.filter(record => record.kind === 'conversations' && conversationIds.includes(record.id) && record.ready).length,
        workspaceVersion: state.version, records, changedKeys: records.filter(record => record.history.length || record.notes.length || record.status !== 'pending').map(record => record.key),
        baseFingerprints: state.baseFingerprints, result: null, blockers: subsetBlockers(records, conversationIds),
      };
      const temporary = join(this.dataRoot, 'submissions', `.${id}`);
      await mkdir(temporary, { recursive: true });
      await this.materialize(join(temporary, 'effective'), state, submission, false);
      await writeFile(join(temporary, 'submission.json'), json(submission), 'utf8');
      const lines = [`# Review submission ${id}`, '', `Saved on this PC at ${createdAt}. Return to the Codex task and say “process reviews”.`, '', `Reviewer: ${reviewer.name} (${reviewer.identity})`, `Workspace revision: ${state.version}`, `Included conversations: ${conversationIds.join(', ') || '(none)'}`, `Ready: ${submission.readyCount}/${conversationIds.length}. Training remains pending.`, '', request.message, '', '## Review decisions and edits', ''];
      for (const record of records.filter(record => submission.changedKeys.includes(record.key))) {
        lines.push(`### ${record.key} — ${record.title}`, `Status: ${record.status}; content revision ${record.revision}.`);
        for (const revision of record.history) lines.push(`- Revision ${revision.revision}: ${revision.changedFields.join(', ')}. ${revision.reason} (${revision.actor.name}, ${revision.createdAt})${revision.supportingUrl ? ` — ${revision.supportingUrl}` : ''}`);
        for (const note of record.notes) lines.push(`- ${note.blocking ? 'Change request' : 'Note'}${note.resolved ? ' (resolved)' : ''}: ${note.text}`);
        lines.push('');
      }
      lines.push('## Remaining blockers', '', ...submission.blockers.map(blocker => `- ${blocker.key}: ${blocker.reason}`), '', '## Original input SHA-256 fingerprints', '', ...Object.entries(state.baseFingerprints).map(([path, hash]) => `- ${path}: ${hash}`), '', 'The effective folder contains the frozen submitted data. Do not regenerate from the original dated source folders.', 'Assistant-authored corrections must be saved as agent edits and returned for human review; they cannot be signed as human acceptance.');
      await writeFile(join(temporary, 'REVIEW-SUBMISSION.md'), lines.join('\n'), 'utf8');
      await rename(temporary, this.submissionDirectory(id));
      state.version++;
      await this.persist(state);
      return submission;
    });
  }

  async recordResult(id: string, input: ResultInput): Promise<SubmissionDetail> {
    return this.serialize(async () => {
      const submission = await this.getSubmission(id);
      const blockers = subsetBlockers(clone(submission.records), submission.conversationIds);
      if (input.status === 'ready_for_baseline' && (blockers.length || input.unresolved.length || input.changes.length)) throw new ReviewError('Submission is not ready: current human acceptances and resolved requests are required; agent changes need a new human-reviewed submission.');
      const result: ProcessingResult = { ...input, processedAt: now() };
      if (input.status === 'ready_for_baseline') {
        const directory = join(this.dataRoot, 'accepted', identifier(id));
        const state = await this.read();
        // Inputs/evidence are the original immutable snapshot; submitted record data supplies every effective value.
        await this.materialize(directory, state, submission, true);
        result.exportPath = directory;
      }
      await this.writeJson(join(this.submissionDirectory(id), 'result.json'), result);
      return { ...submission, status: result.status, result };
    });
  }
}

export async function createStore(options: StoreOptions = {}): Promise<ReviewStore> {
  const store = new ReviewStore(options);
  await store.initialize();
  return store;
}

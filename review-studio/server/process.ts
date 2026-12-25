import { readFile } from 'node:fs/promises';
import { z } from 'zod';
import type { Data, Kind } from '../shared/types.ts';
import { createStore } from './store.ts';

const help = `Local review processing (does not run a model or sign human acceptance):
  node --import tsx review-studio/server/process.ts list
  node --import tsx review-studio/server/process.ts show <submission-id>
  node --import tsx review-studio/server/process.ts result <submission-id> <result.json>
  node --import tsx review-studio/server/process.ts edit <kind>/<id> <edit.json>
  node --import tsx review-studio/server/process.ts capture <source-id> <capture.json>

Result JSON: { "status": "processing" | "needs_review" | "ready_for_baseline", "processor": "name", "summary": "text", "changes": [{ "key": "research/F01", "note": "what changed" }], "unresolved": [{ "key": "research/F01", "note": "needs review" }] }
Edit JSON: { "expectedVersion": 1, "expectedRevision": 1, "data": { ...entire working record data... }, "processor": "name", "reason": "correction reason", "supportingUrl": "optional URL", "note": "optional outcome", "resolveNoteIds": [] }
Capture JSON: { "expectedVersion": 1, "expectedRevision": 1, "url": "https://publisher/page", "textFile": "absolute path to saved text", "capturedAt": "ISO timestamp", "partial": true, "processor": "name", "reason": "what was checked" }
Use REVIEW_DATA_ROOT for fixture storage. An edited accepted record requires human re-review and a new submission. A ready result only exports a ready, unchanged frozen included subset. Changes and unresolved requests must be empty for a ready result.`;

const [command, target, file] = process.argv.slice(2);
if (!command || command === '--help' || command === 'help') console.log(help);
else {
  try {
    const store = await createStore();
    const readJson = async (path: string) => JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/, ''));
    if (command === 'list') console.log(JSON.stringify(await store.listSubmissions(), null, 2));
    else if (command === 'show' && target) console.log(JSON.stringify(await store.getSubmission(target), null, 2));
    else if (command === 'result' && target && file) {
      const outcome = z.object({ status: z.enum(['processing', 'needs_review', 'ready_for_baseline']), processor: z.string().trim().min(1), summary: z.string().trim().min(1), changes: z.array(z.object({ key: z.string(), note: z.string() })), unresolved: z.array(z.object({ key: z.string(), note: z.string() })) }).parse(await readJson(file));
      console.log(JSON.stringify(await store.recordResult(target, outcome), null, 2));
    } else if (command === 'capture' && target && file) {
      const capture = z.object({ expectedVersion: z.number().int().positive(), expectedRevision: z.number().int().positive(), url: z.url(), textFile: z.string().min(1), capturedAt: z.iso.datetime(), partial: z.boolean(), processor: z.string().trim().min(1), reason: z.string().trim().min(1) }).parse(await readJson(file));
      const workspace = await store.captureSource({ ...capture, sourceId: target });
      console.log(JSON.stringify({ version: workspace.version, record: workspace.records.find(record => record.key === `sources/${target}`) }, null, 2));
    } else if (command === 'edit' && target && file) {
      const [rawKind, id] = target.split('/');
      const kind: Kind = z.enum(['catalog', 'research', 'sources', 'conversations']).parse(rawKind);
      if (!id) throw new Error('Provide the record key as kind/id.');
      const edit = z.object({ expectedVersion: z.number().int().positive(), expectedRevision: z.number().int().positive(), data: z.record(z.string(), z.json()), processor: z.string().trim().min(1), reason: z.string().trim().min(1), supportingUrl: z.url().optional(), note: z.string().optional(), resolveNoteIds: z.array(z.string()).optional() }).parse(await readJson(file));
      const workspace = await store.saveRecord(kind, id, { ...edit, data: edit.data as Data, decision: 'save', reviewer: edit.processor }, { name: edit.processor, identity: 'agent' });
      console.log(JSON.stringify({ version: workspace.version, record: workspace.records.find(record => record.key === target) }, null, 2));
    } else throw new Error(help);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

import { Hono } from 'hono';
import { z } from 'zod';
import type { Context } from 'hono';
import type { Actor, Data, Kind } from '../shared/types.ts';
import { ReviewError, type ReviewStore } from './store.ts';
import { PersonaStore } from './personas.ts';
import { JourneyStore } from './journeys.ts';
import { JobStore } from './jobs.ts';

const version = z.number().int().positive();
const data = z.record(z.string(), z.json());
const saveSchema = z.object({
  expectedVersion: version, expectedRevision: version, data,
  decision: z.enum(['save', 'accept', 'request_changes', 'exclude', 'reopen']), reviewer: z.string(),
  note: z.string().optional(), reason: z.string().optional(), supportingUrl: z.url().optional(),
  turnIndex: z.number().int().nonnegative().optional(), resolveNoteIds: z.array(z.string()).optional(),
});
const sourceSchema = z.object({ expectedVersion: version, reviewer: z.string(), data: z.object({ id: z.string().min(1), title: z.string().trim().min(1), publisher: z.string().trim().min(1), url: z.url() }) });
const submissionSchema = z.object({ expectedVersion: version, reviewer: z.string(), message: z.string(), conversationIds: z.array(z.string()) });
const kindSchema = z.enum(['catalog', 'research', 'sources', 'conversations']);

function tailscaleActor(context: Context): Actor | undefined {
  const login = context.req.header('Tailscale-User-Login');
  return login ? { name: login, identity: 'tailscale' } : undefined;
}

export function createApp(store: ReviewStore) {
  const app = new Hono();
  const personas = new PersonaStore(store);
  const journeys = new JourneyStore(store);
  const jobs = new JobStore(store);
  app.onError((error, context) => {
    if (error instanceof ReviewError) return context.json({ error: error.message }, error.status);
    if (error instanceof z.ZodError) return context.json({ error: error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`).join('; ') }, 400);
    if (error instanceof SyntaxError) return context.json({ error: 'Request body must be valid JSON.' }, 400);
    console.error(error);
    return context.json({ error: 'The local review operation failed. Your browser draft has not been discarded.' }, 500);
  });
  app.use('/api/*', async (context, next) => {
    context.header('Cache-Control', 'no-store');
    if (context.req.method === 'POST') {
      const origin = context.req.header('Origin');
      const host = context.req.header('Host') || new URL(context.req.url).host;
      let sameOrigin = false;
      try { const url = new URL(origin || ''); sameOrigin = ['http:', 'https:'].includes(url.protocol) && url.host === host; } catch { /* Missing or invalid browser origin. */ }
      if (!sameOrigin) return context.json({ error: 'Review mutations must come from this review site.' }, 403);
      if (!context.req.header('Content-Type')?.toLowerCase().startsWith('application/json')) return context.json({ error: 'Use a JSON request for review changes.' }, 400);
    }
    await next();
  });
  app.get('/api/workspace', async context => context.json(await store.getWorkspace(tailscaleActor(context) || null)));
  app.get('/api/personas', async context => context.json(await personas.getWorkspace()));
  app.get('/api/jobs', async context => context.json(await jobs.getWorkspace()));
  app.post('/api/jobs/:id', async context => context.json(await jobs.update(context.req.param('id'), await context.req.json(), tailscaleActor(context))));
  app.get('/api/journeys', async context => context.json(await journeys.getWorkspace()));
  app.post('/api/journeys/:id', async context => context.json(await journeys.update(context.req.param('id'), await context.req.json(), tailscaleActor(context))));
  app.post('/api/personas', async context => context.json(await personas.create(await context.req.json(), tailscaleActor(context))));
  app.post('/api/personas/:id', async context => context.json(await personas.update(context.req.param('id'), await context.req.json(), tailscaleActor(context))));
  app.post('/api/records/:kind/:id', async context => {
    const kind = kindSchema.parse(context.req.param('kind')) as Kind;
    const request = saveSchema.parse(await context.req.json());
    return context.json(await store.saveRecord(kind, context.req.param('id'), { ...request, data: request.data as Data }, tailscaleActor(context)));
  });
  app.get('/api/evidence/:kind/:id', async context => context.json(await store.evidence(kindSchema.parse(context.req.param('kind')), context.req.param('id'))));
  app.post('/api/sources', async context => context.json(await store.addSource(sourceSchema.parse(await context.req.json()), tailscaleActor(context))));
  app.post('/api/submissions', async context => context.json(await store.submit(submissionSchema.parse(await context.req.json()), tailscaleActor(context))));
  app.get('/api/submissions/:id', async context => context.json(await store.getSubmission(context.req.param('id'))));
  app.all('/api/*', context => context.json({ error: 'API route not found.' }, 404));
  return app;
}

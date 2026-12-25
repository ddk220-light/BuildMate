import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { join, relative } from 'node:path';
import { createApp } from './app.ts';
import { createStore } from './store.ts';

const store = await createStore();
const app = createApp(store);
// This installed adapter resolves root from cwd and requires a relative path.
const clientRoot = relative(process.cwd(), join(store.projectRoot, 'review-studio/dist/client')).replaceAll('\\', '/');
app.use('*', serveStatic({ root: clientRoot }));
app.get('*', serveStatic({ path: `${clientRoot}/index.html` }));
const port = Number(process.env.REVIEW_PORT || 4317);
const server = serve({ fetch: app.fetch, hostname: '127.0.0.1', port }, info => {
  console.log(`BuildMate Review Studio: http://127.0.0.1:${info.port}`);
  console.log(`Local review storage: ${store.dataRoot}`);
});
process.on('SIGINT', () => server.close());
process.on('SIGTERM', () => server.close());

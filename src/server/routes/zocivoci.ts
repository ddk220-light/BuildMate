import { Hono } from 'hono';
import type { Env, Variables } from '../types/env';
import { loadZociCatalog, retrieveForQuery } from '../lib/zocivoci/catalog';
import { listOllamaModels, resolveDefaultModel, runZociAdvisorChat } from '../lib/zocivoci/advisor';
import type { ChatTurn } from '../lib/zocivoci/types';

const zociRoutes = new Hono<{ Bindings: Env; Variables: Variables }>();

zociRoutes.get('/status', async (c) => {
  const offers = loadZociCatalog();
  const models = await listOllamaModels();
  const defaultModel = await resolveDefaultModel();
  return c.json({
    store: 'Zoci Voci',
    domain: 'zocivoci.com',
    catalog_count: offers.length,
    ollama_connected: models.length > 0,
    default_model: defaultModel,
    available_models: models.map((m) => ({
      name: m.name,
      size_gb: Number((m.size / 1e9).toFixed(2)),
    })),
  });
});

zociRoutes.get('/catalog/search', (c) => {
  const q = c.req.query('q') || '';
  const maxPriceParam = c.req.query('maxPrice');
  const kind = c.req.query('kind') || null;
  const limit = Math.min(20, Math.max(1, Number(c.req.query('limit') || 6)));
  const maxPrice = maxPriceParam ? Number(maxPriceParam) : null;

  const { candidates, constraints } = retrieveForQuery(q, {
    limit,
    maxPriceOverride: Number.isFinite(maxPrice) ? maxPrice : null,
    kindOverride: kind,
  });

  return c.json({
    query: q,
    constraints,
    count: candidates.length,
    products: candidates.map((p) => ({
      product_id: p.product_id,
      title: p.title,
      url: p.url,
      image_url: p.image_url,
      price_min: p.price_min,
      price_max: p.price_max,
      currency: p.currency,
      available: p.available,
      product_kind: p.vertical_signals.product_kind,
      options: p.options.filter((o) => o.name !== 'Title'),
    })),
  });
});

zociRoutes.post('/chat', async (c) => {
  try {
    const body = await c.req.json<{
      messages?: ChatTurn[];
      message?: string;
      model?: string;
      useLiveUcp?: boolean;
    }>();

    const messages: ChatTurn[] =
      Array.isArray(body.messages) && body.messages.length > 0
        ? body.messages
        : body.message
          ? [{ role: 'user', content: body.message }]
          : [];

    if (messages.length === 0) {
      return c.json({ error: { code: 'VALIDATION_ERROR', message: 'Provide messages or message' } }, 400);
    }

    const result = await runZociAdvisorChat({
      messages,
      model: body.model,
      useLiveUcp: body.useLiveUcp,
    });

    return c.json(result);
  } catch (err) {
    console.error('Zoci Voci advisor error:', err);
    return c.json(
      {
        error: {
          code: 'ADVISOR_ERROR',
          message: err instanceof Error ? err.message : 'Advisor failed to respond',
        },
      },
      500
    );
  }
});

export default zociRoutes;

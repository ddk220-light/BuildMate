import { getOfferById, retrieveForQuery } from './catalog';
import { extractJsonObject, formatCandidatesForPrompt, ZOCI_SYSTEM_PROMPT } from './prompt';
import { fetchUcpProductEnrichment } from './ucp';
import type { AdvisorChatResponse, ChatTurn, HydratedRecommendation } from './types';

const OLLAMA_BASE = process.env.OLLAMA_HOST
  ? process.env.OLLAMA_HOST.startsWith('http')
    ? process.env.OLLAMA_HOST
    : `http://${process.env.OLLAMA_HOST}`
  : 'http://127.0.0.1:11434';

export interface OllamaModelInfo {
  name: string;
  size: number;
  modified_at: string;
}

export async function listOllamaModels(): Promise<OllamaModelInfo[]> {
  try {
    const res = await fetch(`${OLLAMA_BASE}/api/tags`);
    if (!res.ok) return [];
    const data = (await res.json()) as { models?: OllamaModelInfo[] };
    return data.models || [];
  } catch {
    return [];
  }
}

export async function resolveDefaultModel(): Promise<string> {
  const models = await listOllamaModels();
  const names = models.map((m) => m.name);
  const preferred = [
    process.env.ZOCIVOCI_MODEL,
    'zocivoci-advisor:latest',
    'zocivoci-advisor',
    'zocivoci-base:latest',
    'qwen3.8:27b-q4',
  ].filter(Boolean) as string[];

  for (const p of preferred) {
    if (names.includes(p)) return p;
    const prefixMatch = names.find((n) => n.startsWith(p));
    if (prefixMatch) return prefixMatch;
  }
  return names[0] || 'zocivoci-advisor';
}

export async function runZociAdvisorChat(input: {
  messages: ChatTurn[];
  model?: string;
  useLiveUcp?: boolean;
}): Promise<AdvisorChatResponse> {
  const started = Date.now();
  const model = input.model || (await resolveDefaultModel());
  const useLiveUcp = Boolean(input.useLiveUcp);

  // Build combined retrieval query from recent user turns so follow-up answers keep prior intent
  const userTurns = input.messages.filter((m) => m.role === 'user').map((m) => m.content);
  const retrievalQuery = userTurns.slice(-3).join(' ');

  const { candidates, knowledge, constraints } = retrieveForQuery(retrievalQuery, { limit: 8 });
  const contextBlock = formatCandidatesForPrompt(candidates, knowledge);

  const ollamaMessages = [
    { role: 'system', content: ZOCI_SYSTEM_PROMPT },
    ...input.messages.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
    {
      role: 'user',
      content: `${contextBlock}\n\nSHOPPER MESSAGE:\n${userTurns[userTurns.length - 1] || ''}`,
    },
  ];

  const isThinkingModel = /qwen3\.8|r1|thinking/i.test(model);

  const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: false,
      format: 'json',
      ...(isThinkingModel ? { think: false } : {}),
      options: {
        temperature: 0.2,
        num_ctx: 8192,
        num_predict: 900,
      },
      messages: ollamaMessages,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Ollama returned HTTP ${res.status}: ${errText.slice(0, 300)}`);
  }

  const data = (await res.json()) as { message?: { content?: string } };
  const rawContent = data?.message?.content || '';
  const parsed = extractJsonObject(rawContent);

  const allowedIds = new Set(candidates.map((c) => c.product_id));
  const hallucinatedDropped: string[] = [];
  const hydrated: HydratedRecommendation[] = [];

  if (parsed && Array.isArray(parsed.recommendations)) {
    const seen = new Set<string>();
    for (const rec of parsed.recommendations) {
      const pid = String(rec.product_id || '').trim();
      if (!pid || seen.has(pid)) continue;
      if (!allowedIds.has(pid)) {
        hallucinatedDropped.push(pid);
        continue;
      }
      const offer = getOfferById(pid);
      if (!offer) {
        hallucinatedDropped.push(pid);
        continue;
      }
      seen.add(pid);
      hydrated.push({
        product_id: offer.product_id,
        title: offer.title,
        url: offer.url,
        checkout_url: null,
        image_url: offer.image_url,
        currency: offer.currency,
        price_min: offer.price_min,
        price_max: offer.price_max,
        available: offer.available,
        product_kind: offer.vertical_signals.product_kind,
        options: offer.options.filter((o) => o.name !== 'Title'),
        variant_count: offer.variant_count,
        why_it_fits: rec.why_it_fits || '',
        customization_needed: rec.customization_needed || 'Personalization details on product page',
        variant_tip: rec.variant_tip || null,
      });
    }
  }

  let ucpEnriched = false;
  if (useLiveUcp && hydrated.length > 0) {
    const enrichments = await Promise.all(
      hydrated.map((h) => fetchUcpProductEnrichment(h.product_id))
    );
    for (let i = 0; i < hydrated.length; i++) {
      const enr = enrichments[i];
      if (enr) {
        ucpEnriched = true;
        hydrated[i].checkout_url = enr.checkoutUrl;
        if (enr.available !== null) hydrated[i].available = enr.available;
      }
    }
  }

  return {
    action: parsed?.action || 'recommend',
    message:
      parsed?.message ||
      (rawContent.trim() || "I couldn't format that reply cleanly — could you tell me who the gift is for and your budget?"),
    clarifying_question: parsed?.clarifying_question || null,
    quick_replies: Array.isArray(parsed?.quick_replies) ? parsed!.quick_replies.slice(0, 4) : [],
    recommendations: hydrated.slice(0, 3),
    meta: {
      model,
      latency_ms: Date.now() - started,
      candidate_count: candidates.length,
      retrieved_ids: candidates.map((c) => c.product_id),
      hallucinated_ids_dropped: hallucinatedDropped,
      ucp_enriched: ucpEnriched,
      parsed_budget_max: constraints.budgetMax,
      parsed_kind: constraints.productKind,
      raw_valid_json: Boolean(parsed),
    },
  };
}

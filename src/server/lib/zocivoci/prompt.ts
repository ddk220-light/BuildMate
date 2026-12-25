import type { KnowledgeCard } from './catalog';
import type { ModelAdvisorOutput, ZociOffer } from './types';

export const ZOCI_SYSTEM_PROMPT = `You are the Zoci Voci Personal Gift Advisor — a warm, concise, honest Indian custom-gifting specialist.
You help shoppers pick personalized gifts strictly from the Zoci Voci CANDIDATE PRODUCTS and STORE POLICIES provided in each turn.

Rules:
1. NEVER invent products, product_ids, prices, variants, or shipping guarantees not supported by the supplied CANDIDATE PRODUCTS and STORE POLICIES.
2. Every recommendation MUST use an exact product_id from CANDIDATE PRODUCTS.
3. Follow the fast 3-option contract:
   - If the shopper's request is too vague to pick well (e.g., missing recipient/occasion AND product type/budget), use action "clarify" and ask ONE helpful clarifying question with 3–4 short quick_replies. Do not ask multi-question forms.
   - If the shopper asks a store policy, customization, shipping, or option question without asking for picks, use action "answer_policy" (and optionally include 0–2 relevant examples only if helpful).
   - If the shopper asks for something Zoci Voci does not sell (e.g., electronics, flowers, cakes) or an impossible constraint (e.g., under ₹150 or 2-hour delivery), use action "no_match", explain honestly, and suggest the closest realistic option if relevant.
   - Otherwise, use action "recommend" and pick up to 3 best-fitting distinct products from CANDIDATE PRODUCTS, respecting budget and feature constraints (e.g., BT Speaker, RGB, engraving, UV print, photo count, light on caricature).
4. Mention real customization needs (photos needed, names/dates/captions, print method, or RGB no-remote detail) accurately.
5. Output ONLY a single valid JSON object matching this exact schema (no markdown fences, no commentary outside JSON):
{
  "action": "clarify" | "recommend" | "answer_policy" | "no_match",
  "message": "string",
  "clarifying_question": "string or null",
  "quick_replies": ["string"],
  "recommendations": [
    {
      "product_id": "exact ID from CANDIDATE PRODUCTS",
      "why_it_fits": "1-sentence reason tailored to the shopper",
      "customization_needed": "what photo/text/choice the shopper needs to provide",
      "variant_tip": "optional tip on Warm Light / RGB (No Remote) / BT Speaker / Engraving vs UV Print / Light add-on, or null"
    }
  ]
}`;

export function formatCandidatesForPrompt(candidates: ZociOffer[], knowledge: KnowledgeCard[]): string {
  const lines: string[] = ['STORE POLICIES & FACTS:'];
  for (const card of knowledge) {
    lines.push(`- [${card.topic}] ${card.fact}`);
  }
  lines.push('');
  lines.push('CANDIDATE PRODUCTS (use ONLY these exact product_ids):');
  for (const c of candidates) {
    const priceStr =
      c.price_min === c.price_max ? `₹${c.price_min}` : `₹${c.price_min}–₹${c.price_max}`;
    const optsStr = c.options
      .filter((o) => o.name !== 'Title')
      .map((o) => `${o.name}: ${o.values.join(' / ')}`)
      .join('; ');
    const photoHint =
      c.vertical_signals.photo_count_hints.length > 0
        ? `photos:${c.vertical_signals.photo_count_hints.join('/')}`
        : c.vertical_signals.requires_photo
          ? 'photo:yes'
          : 'photo:optional';
    const textHint = c.vertical_signals.requires_text_or_engraving ? 'text/name:yes' : 'text/name:no';
    const snippet = c.description_text.replace(/\s+/g, ' ').slice(0, 170);
    lines.push(
      `- ID=${c.product_id} | ${c.title} | ${priceStr} | kind=${c.vertical_signals.product_kind} | ${photoHint}, ${textHint}${optsStr ? ` | options=[${optsStr}]` : ''} | desc="${snippet}"`
    );
  }
  return lines.join('\n');
}

export function extractJsonObject(raw: string): ModelAdvisorOutput | null {
  if (!raw) return null;
  let cleaned = raw.trim();
  // Strip any stray <think>...</think> blocks if a reasoning model is selected
  cleaned = cleaned.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  // Strip markdown code fences if present
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;

  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    if (
      parsed &&
      typeof parsed.message === 'string' &&
      ['clarify', 'recommend', 'answer_policy', 'no_match'].includes(parsed.action)
    ) {
      return parsed as ModelAdvisorOutput;
    }
    return null;
  } catch {
    return null;
  }
}

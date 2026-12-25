import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import type { ZociOffer } from './types';

export interface KnowledgeCard {
  id: string;
  topic: string;
  keywords: string[];
  fact: string;
}

export const ZOCI_KNOWLEDGE_CARDS: KnowledgeCard[] = [
  {
    id: 'zv-lighting-options',
    topic: 'Lamp lighting & Bluetooth speaker options',
    keywords: ['light', 'warm', 'rgb', 'remote', 'bluetooth', 'speaker', 'bt', 'lamp', 'feature', 'base'],
    fact: 'Many Zoci Voci photo & acrylic lamps offer three base/feature tiers: (1) Warm Light (soft golden glow), (2) RGB Smooth (No Remote — automatically cycles colors, does NOT include a remote unless the product title/variant explicitly says Remote), and (3) Warm Light + BT Speaker (built-in Bluetooth speaker in the wooden base).',
  },
  {
    id: 'zv-print-methods',
    topic: 'Engraving vs Colorful HD UV Print',
    keywords: ['engrav', 'uv', 'print', 'color', 'colour', 'black', 'white', 'acrylic', 'print method'],
    fact: 'Selected acrylic photo lamps and plaques offer two print methods: "Black & White - Engraving" (classic laser-etched look that glows softly) and "Colorful HD UV Print" (vibrant full-color photo reproduction directly on acrylic).',
  },
  {
    id: 'zv-caricature-lights',
    topic: 'Caricature light add-on',
    keywords: ['caricature', 'light', 'wooden', 'bobblehead', 'stand', 'add light'],
    fact: 'Custom wooden caricatures are crafted from the customer’s face photo and typically offer a variant option to buy "Caricature Only / Without Lights" or "Add light to the caricature" for a glowing base.',
  },
  {
    id: 'zv-photo-submission',
    topic: 'How photo & text customization works',
    keywords: ['upload', 'photo', 'picture', 'send', 'customize', 'personalize', 'name', 'message', 'date', 'how'],
    fact: 'Customers personalize Zoci Voci items directly on the product page (or via the post-order customization link/WhatsApp instructions on the product page) by uploading clear, well-lit photos and entering custom names, dates, or captions. Multi-photo collages and rotating lamps specify the exact photo count needed in the product title or description.',
  },
  {
    id: 'zv-shipping-returns',
    topic: 'Shipping timelines & custom return policy',
    keywords: ['ship', 'deliver', 'delivery', 'days', 'fast', 'urgent', 'same day', 'return', 'refund', 'exchange', 'pincode', 'india'],
    fact: 'Zoci Voci ships across India; exact estimated delivery dates are shown on each product page once you enter your delivery pincode (typically a few business days to craft + ship customized orders; instant 2-hour delivery is not offered). Because items are custom-made with personal photos/names, returns or exchanges are only accepted for damaged or defective deliveries, not change-of-mind.',
  },
  {
    id: 'zv-categories',
    topic: 'What Zoci Voci sells',
    keywords: ['sell', 'catalog', 'categories', 'gift', 'types', 'products', 'range', 'budget'],
    fact: 'Zoci Voci specializes in personalized Indian gifts from ~₹349 to ₹9,999: personalized photo & LED lamps (284 items), custom caricatures (116), photo frames & wall collages (69), acrylic/wood home nameplates (48), keepsakes/diaries/travel sets (24), custom clocks (9), and curated occasion hampers.',
  },
];

let cachedOffers: ZociOffer[] | null = null;
let idfMap: Map<string, number> | null = null;
let docTermFreqs: Map<string, Map<string, number>> | null = null;

const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'for', 'to', 'of', 'in', 'on', 'at', 'by', 'with',
  'and', 'or', 'but', 'my', 'me', 'i', 'you', 'your', 'we', 'our', 'can', 'do', 'does', 'have', 'has',
  'want', 'need', 'looking', 'buy', 'get', 'give', 'gift', 'gifts', 'zoci', 'voci', 'please', 'some',
  'good', 'best', 'nice', 'something', 'item', 'items', 'product', 'products', 'under', 'below', 'above',
  'around', 'budget', 'rs', 'inr', 'rupees', 'price', 'cost', 'show', 'suggest', 'recommend',
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9₹]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

function resolveSnapshotPath(): string {
  const candidates = [
    resolve(process.cwd(), 'research', 'catalog-snapshots', '2026-12-22', 'zocivoci', 'offers-normalized.json'),
    resolve(process.cwd(), 'data', 'zocivoci-offers.json'),
  ];
  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  throw new Error(`Zoci Voci catalog snapshot not found. Checked: ${candidates.join(', ')}`);
}

export function loadZociCatalog(): ZociOffer[] {
  if (cachedOffers) return cachedOffers;
  const raw = JSON.parse(readFileSync(resolveSnapshotPath(), 'utf-8')) as ZociOffer[];
  // Filter out non-purchasable / partial-payment / zero-price artifacts
  cachedOffers = raw.filter(
    (o) =>
      o.price_min !== null &&
      o.price_min > 0 &&
      !/partial\s*payment|test\s*order/i.test(o.title)
  );
  buildIndex(cachedOffers);
  return cachedOffers;
}

function buildIndex(offers: ZociOffer[]) {
  const df = new Map<string, number>();
  const tfs = new Map<string, Map<string, number>>();

  for (const offer of offers) {
    const optionText = offer.options.map((o) => `${o.name} ${o.values.join(' ')}`).join(' ');
    const docText = [
      offer.title,
      offer.title, // boost title terms
      offer.vertical_signals.product_kind.replace(/_/g, ' '),
      offer.vertical_signals.occasions.join(' '),
      optionText,
      offer.tags.join(' '),
      offer.description_text.slice(0, 600),
    ].join(' ');

    const tokens = tokenize(docText);
    const tf = new Map<string, number>();
    for (const tok of tokens) {
      tf.set(tok, (tf.get(tok) || 0) + 1);
    }
    tfs.set(offer.product_id, tf);
    for (const tok of tf.keys()) {
      df.set(tok, (df.get(tok) || 0) + 1);
    }
  }

  const N = offers.length;
  const idf = new Map<string, number>();
  for (const [tok, freq] of df.entries()) {
    idf.set(tok, Math.log(1 + (N - freq + 0.5) / (freq + 0.5)));
  }

  idfMap = idf;
  docTermFreqs = tfs;
}

export interface ParsedConstraints {
  budgetMax: number | null;
  budgetMin: number | null;
  productKind: string | null;
  wantsBluetooth: boolean;
  wantsRgb: boolean;
  wantsEngraving: boolean;
  wantsUvPrint: boolean;
  wantsLightOnCaricature: boolean;
  photoCount: number | null;
}

export function parseQueryConstraints(query: string): ParsedConstraints {
  const q = query.toLowerCase();
  let budgetMax: number | null = null;
  let budgetMin: number | null = null;

  const underMatch = q.match(/(?:under|below|less than|upto|up to|max|within|budget(?:\s*of|\s*is)?)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]{2,5})/i);
  if (underMatch) budgetMax = Number(underMatch[1].replace(/,/g, ''));

  const rangeMatch = q.match(/(?:₹|rs\.?|inr)?\s*(\d[\d,]{2,5})\s*(?:-|to)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]{2,5})/i);
  if (rangeMatch) {
    budgetMin = Number(rangeMatch[1].replace(/,/g, ''));
    budgetMax = Number(rangeMatch[2].replace(/,/g, ''));
  }

  const aroundMatch = !budgetMax && q.match(/(?:around|about|approx|~)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]{2,5})/i);
  if (aroundMatch) {
    const val = Number(aroundMatch[1].replace(/,/g, ''));
    budgetMax = Math.round(val * 1.15);
  }

  let productKind: string | null = null;
  if (/\b(lamp|lamps|night\s*light|led\s*lamp|glow\s*lamp|neon)\b/i.test(q)) productKind = 'lamp';
  else if (/\b(caricature|caricatures|bobblehead|cartoon)\b/i.test(q)) productKind = 'caricature';
  else if (/\b(name\s*plate|nameplate|name\s*plates|nameplates)\b/i.test(q)) productKind = 'nameplate';
  else if (/\b(frame|frames|collage|wall\s*decor|canvas)\b/i.test(q)) productKind = 'frame_wall_decor';
  else if (/\b(diary|diaries|notebook|journal|planner)\b/i.test(q)) productKind = 'stationery';
  else if (/\b(clock|clocks|wall\s*clock)\b/i.test(q)) productKind = 'clock';
  else if (/\b(hamper|wallet|purse|passport|travel\s*set|keychain|mug|cushion)\b/i.test(q)) productKind = 'keepsake_accessory';

  const photoMatch = q.match(/\b(\d{1,2})\s*(?:photos?|pictures?|pics?|images?)\b/i);

  return {
    budgetMax,
    budgetMin,
    productKind,
    wantsBluetooth: /\b(bluetooth|bt\s*speaker|speaker|music)\b/i.test(q),
    wantsRgb: /\b(rgb|multi\s*color|multicolor|color\s*changing|colour\s*changing)\b/i.test(q),
    wantsEngraving: /\b(engrav|etched|black\s*(?:&|and)\s*white)\b/i.test(q),
    wantsUvPrint: /\b(uv\s*print|color\s*print|colour\s*print|colorful|hd\s*print)\b/i.test(q),
    wantsLightOnCaricature: /caricature/i.test(q) && /\b(light|lit|glow|led)\b/i.test(q),
    photoCount: photoMatch ? Number(photoMatch[1]) : null,
  };
}

export interface RetrievalResult {
  candidates: ZociOffer[];
  knowledge: KnowledgeCard[];
  constraints: ParsedConstraints;
}

export function retrieveForQuery(
  query: string,
  options: { limit?: number; onlyAvailable?: boolean; maxPriceOverride?: number | null; kindOverride?: string | null } = {}
): RetrievalResult {
  const offers = loadZociCatalog();
  const limit = options.limit ?? 8;
  const onlyAvailable = options.onlyAvailable ?? true;
  const constraints = parseQueryConstraints(query);
  if (options.maxPriceOverride) constraints.budgetMax = options.maxPriceOverride;
  if (options.kindOverride) constraints.productKind = options.kindOverride;

  const qTokens = tokenize(query);
  const scored: Array<{ offer: ZociOffer; score: number }> = [];

  for (const offer of offers) {
    if (onlyAvailable && !offer.available) continue;

    const tf = docTermFreqs?.get(offer.product_id);
    let score = 0;

    if (tf && idfMap) {
      for (const tok of qTokens) {
        const count = tf.get(tok) || 0;
        if (count > 0) {
          const idf = idfMap.get(tok) || 1;
          score += idf * ((count * 2.2) / (count + 1.2));
        }
      }
    }

    // Direct title substring boosts for strong gift intents
    const titleLower = offer.title.toLowerCase();
    const optsLower = offer.options.map((o) => `${o.name} ${o.values.join(' ')}`).join(' ').toLowerCase();

    if (constraints.productKind && offer.vertical_signals.product_kind === constraints.productKind) {
      score += 4.0;
    }
    if (constraints.wantsBluetooth && /bt speaker|bluetooth|speaker/.test(optsLower + ' ' + titleLower)) {
      score += 6.0;
    }
    if (constraints.wantsRgb && /rgb/.test(optsLower + ' ' + titleLower)) {
      score += 4.5;
    }
    if (constraints.wantsEngraving && /engrav/.test(optsLower + ' ' + titleLower)) {
      score += 4.5;
    }
    if (constraints.wantsUvPrint && /uv print/.test(optsLower + ' ' + titleLower)) {
      score += 4.5;
    }
    if (constraints.wantsLightOnCaricature && /add light to the caricature/.test(optsLower)) {
      score += 5.0;
    }
    if (constraints.photoCount && offer.vertical_signals.photo_count_hints.includes(constraints.photoCount)) {
      score += 4.0;
    }

    // Budget adherence: strongly prefer within budget, softly penalize over budget
    if (constraints.budgetMax !== null) {
      if (offer.price_min <= constraints.budgetMax) {
        score += 2.5;
      } else {
        score -= 8.0;
      }
    }
    if (constraints.budgetMin !== null && offer.price_max < constraints.budgetMin) {
      score -= 4.0;
    }

    scored.push({ offer, score });
  }

  scored.sort((a, b) => b.score - a.score || a.offer.price_min - b.offer.price_min);

  // If budgetMax is set and we have enough in-budget hits, keep mostly in-budget items
  let candidates = scored.slice(0, limit).map((s) => s.offer);
  if (constraints.budgetMax !== null) {
    const inBudget = scored.filter((s) => s.offer.price_min <= constraints.budgetMax! && s.score > 0);
    if (inBudget.length >= 3) {
      candidates = inBudget.slice(0, limit).map((s) => s.offer);
    }
  }

  // Select relevant store knowledge cards
  const qLower = query.toLowerCase();
  const matchedCards = ZOCI_KNOWLEDGE_CARDS.filter((card) =>
    card.keywords.some((kw) => qLower.includes(kw))
  );
  // Always include shipping/photo cards if nothing matched directly
  const knowledge =
    matchedCards.length > 0
      ? matchedCards.slice(0, 4)
      : [ZOCI_KNOWLEDGE_CARDS[0], ZOCI_KNOWLEDGE_CARDS[3], ZOCI_KNOWLEDGE_CARDS[4]];

  return { candidates, knowledge, constraints };
}

export function getOfferById(productId: string): ZociOffer | undefined {
  return loadZociCatalog().find((o) => o.product_id === String(productId));
}

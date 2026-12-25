// Shared deterministic Gift Builder engine.
// Used identically by the Vercel API (./_lib/giftEngine.js via NodeNext)
// and the Node 26 data/eval pipeline (native type stripping).
// Keep zero imports and erasable TypeScript syntax only (no enum/namespace/param-props).

export const GIFT_STORES = ["zocivoci", "lemonade", "confetti"] as const;

export const RECIPIENTS = [
  "wife",
  "husband",
  "girlfriend",
  "boyfriend",
  "mom",
  "dad",
  "sister",
  "brother",
  "friend",
  "colleague",
  "kid",
  "grandparent",
  "couple",
  "teacher",
  "self",
] as const;

export const OCCASIONS = [
  "birthday",
  "anniversary",
  "wedding",
  "rakhi",
  "valentines",
  "housewarming",
  "diwali",
  "mothers_day",
  "fathers_day",
  "farewell",
  "graduation",
  "baby",
  "just_because",
  "corporate",
] as const;

export const VIBES = [
  "sentimental",
  "romantic",
  "fun",
  "cute",
  "elegant_decor",
  "premium",
  "practical",
  "spiritual",
] as const;

export const PERSONALIZATION = ["none", "text", "photo", "photo_text"] as const;
export const ROLES = ["hero", "addon", "both"] as const;
export const STAGES = ["intake", "explore", "narrow", "bundle", "answer"] as const;

export type Recipient = (typeof RECIPIENTS)[number];
export type Occasion = (typeof OCCASIONS)[number];
export type Vibe = (typeof VIBES)[number];
export type PersonalizationType = (typeof PERSONALIZATION)[number];
export type ProductRole = (typeof ROLES)[number];
export type GiftStage = (typeof STAGES)[number];

export const VIBE_LABELS: Record<Vibe, string> = {
  sentimental: "Sentimental & Personal",
  romantic: "Romantic Keepsakes",
  fun: "Fun & Playful",
  cute: "Cute & Charming",
  elegant_decor: "Elegant Decor",
  premium: "Premium & Luxe",
  practical: "Practical Everyday",
  spiritual: "Spiritual & Warm",
};

export interface GiftOffer {
  product_id: string;
  title: string;
  url: string;
  price_min: number;
  price_max: number;
  currency: string;
  available: boolean;
  tags?: string[];
  options?: { name: string; values: string[] }[];
  image_url?: string | null;
  description_text?: string;
  enriched?: Record<string, any>;
}

export interface GiftDoc {
  id: string;
  topic: string;
  source?: string;
  content: string;
}

export interface GiftStoreMeta {
  slug: string;
  name: string;
  domain: string;
  vertical?: string;
  currency: string;
  currency_symbol: string;
}

export interface GiftTags {
  recipients: string[];
  occasions: string[];
  vibes: string[];
  personalization: PersonalizationType;
  role: ProductRole;
  lead_days: number;
  gift_summary: string;
}

export interface StoreProfile {
  slug: string;
  strengths: string[];
  signature_vibes: string[];
  hero_kinds: string[];
  preferred_addon_kinds: string[];
  personalization_focus: string;
  budget_sweet_spot: { min: number; max: number };
  lead_time_note: string;
  tone: string;
  owner_notes: string;
  // Optional owner-provided merchandising signals
  recipient_boosts?: Record<string, string[]>; // recipient -> product_ids from owner's curated collections
  no_photo_alternatives?: string[]; // title keywords to boost when shopper has no good photo
  budget_chips?: number[]; // e.g. [1000, 2000] -> "around ₹1000, ₹2000, or premium"
  express_fee?: number | null;
  cod_fee?: number | null;
  cod_max_price?: number | null;
}

// Pincode table: pin -> [express_days|null, standard_days|null, cod_days|null]
export type PincodeTable = Record<string, [number | null, number | null, number | null]>;

export interface DeliveryInfo {
  pincode: string;
  standard_days: number | null;
  express_days: number | null;
  cod_days: number | null;
}

export interface EngineContext {
  pincodeTable?: PincodeTable | null;
}

export interface Brief {
  recipient: string | null;
  occasion: string | null;
  budget_min: number | null;
  budget_max: number | null;
  budget_flexible: boolean;
  vibes_liked: string[];
  vibes_avoided: string[];
  kinds_liked: string[];
  kinds_avoided: string[];
  interests: string[];
  deadline_days: number | null;
  has_photo: boolean | null;
  avoid_notes: string[];
  pincode: string | null;
}

export interface ShownItem {
  id: string;
  vibe: string;
  round: number;
}

export interface BundleAddon {
  product_id: string;
  why: string;
}

export interface Bundle {
  hero_product_id: string;
  addons: BundleAddon[];
  personalization_checklist: string[];
  delivery_note: string;
  total_price?: number;
}

export interface SessionState {
  round: number;
  stage: GiftStage;
  brief: Brief;
  shown: ShownItem[];
  liked: string[];
  rejected: string[];
  chosen_id: string | null;
  bundle: Bundle | null;
  history_summary: string[];
}

export interface ShopperEvent {
  type: "intake" | "react" | "chip" | "text" | "question" | "choose" | "accept";
  fields?: Partial<Brief>;
  text?: string;
  liked?: string[];
  rejected?: string[];
  chip?: string;
  product_id?: string;
  lane_vibe?: string;
  swap_addon_id?: string;
}

export interface LaneOutput {
  vibe: string;
  title: string;
  why: string;
  product_ids: string[];
}

export interface VariantSuggestion {
  option: string;
  value: string;
  reason: string;
}

export interface PickOutput {
  product_id: string;
  label: "best_match" | "alternative";
  why_it_fits: string;
  personalization_note: string;
  variant_suggestion: VariantSuggestion | null;
}

export interface StretchPickOutput {
  product_id: string;
  why_it_fits: string;
  extra_cost: number;
}

export interface GiftTurn {
  stage: GiftStage;
  message: string;
  brief: Brief;
  lanes: LaneOutput[];
  picks: PickOutput[];
  stretch_pick: StretchPickOutput | null;
  bundle: Bundle | null;
  question: string | null;
  nudges: string[];
}

export interface EngineCandidate {
  product_id: string;
  title: string;
  price_min: number;
  price_max: number;
  currency: string;
  kind: string;
  score: number;
  vibe: string;
  stretch?: boolean;
  tags: GiftTags;
  offer: GiftOffer;
}

export interface ExploreLaneCandidate {
  vibe: string;
  title: string;
  items: EngineCandidate[];
}

export interface CandidateSet {
  stage: GiftStage;
  delivery: DeliveryInfo | null;
  brief: Brief;
  lanes: ExploreLaneCandidate[];
  picks: EngineCandidate[];
  stretch: EngineCandidate[];
  hero: EngineCandidate | null;
  addons: EngineCandidate[];
  docs: GiftDoc[];
  all_allowed_ids: string[];
  by_id: Record<string, EngineCandidate>;
}

export interface ValidationResult {
  turn: GiftTurn;
  issues: string[];
}

// --- Defaults & formatting ---

export function formatPrice(sym: string, min: number, max?: number): string {
  const a = Math.round(Number(min) || 0);
  const b = Math.round(Number(max ?? min) || a);
  return b > a ? `${sym}${a}-${sym}${b}` : `${sym}${a}`;
}

export function emptyBrief(): Brief {
  return {
    recipient: null,
    occasion: null,
    budget_min: null,
    budget_max: null,
    budget_flexible: false,
    vibes_liked: [],
    vibes_avoided: [],
    kinds_liked: [],
    kinds_avoided: [],
    interests: [],
    deadline_days: null,
    has_photo: null,
    avoid_notes: [],
    pincode: null,
  };
}

export function cloneBrief(b?: Partial<Brief> | null): Brief {
  const base = emptyBrief();
  if (!b) return base;
  return {
    recipient: b.recipient ?? null,
    occasion: b.occasion ?? null,
    budget_min: typeof b.budget_min === "number" && Number.isFinite(b.budget_min) ? b.budget_min : null,
    budget_max: typeof b.budget_max === "number" && Number.isFinite(b.budget_max) ? b.budget_max : null,
    budget_flexible: Boolean(b.budget_flexible),
    vibes_liked: uniqStr(b.vibes_liked),
    vibes_avoided: uniqStr(b.vibes_avoided),
    kinds_liked: uniqStr(b.kinds_liked),
    kinds_avoided: uniqStr(b.kinds_avoided),
    interests: uniqStr(b.interests),
    deadline_days: typeof b.deadline_days === "number" && Number.isFinite(b.deadline_days) ? b.deadline_days : null,
    has_photo: typeof b.has_photo === "boolean" ? b.has_photo : null,
    avoid_notes: uniqStr(b.avoid_notes),
    pincode: typeof b.pincode === "string" && /^[1-9]\d{5}$/.test(b.pincode.trim()) ? b.pincode.trim() : null,
  };
}

/** Merge a partial LLM brief into a known brief without letting null/empty fields erase known values. */
export function mergeBriefPreferDefined(base: Brief, patch?: Partial<Brief> | null): Brief {
  const out = cloneBrief(base);
  if (!patch || typeof patch !== "object") return out;
  if (patch.recipient !== null && patch.recipient !== undefined && String(patch.recipient).trim()) {
    out.recipient = String(patch.recipient).trim();
  }
  if (patch.occasion !== null && patch.occasion !== undefined && String(patch.occasion).trim()) {
    out.occasion = String(patch.occasion).trim();
  }
  if (typeof patch.budget_min === "number" && Number.isFinite(patch.budget_min)) out.budget_min = patch.budget_min;
  if (typeof patch.budget_max === "number" && Number.isFinite(patch.budget_max)) out.budget_max = patch.budget_max;
  if (patch.budget_flexible === true) out.budget_flexible = true;
  if (Array.isArray(patch.vibes_liked) && patch.vibes_liked.length > 0) out.vibes_liked = uniqStr([...out.vibes_liked, ...patch.vibes_liked]);
  if (Array.isArray(patch.vibes_avoided) && patch.vibes_avoided.length > 0) out.vibes_avoided = uniqStr([...out.vibes_avoided, ...patch.vibes_avoided]);
  if (Array.isArray(patch.kinds_liked) && patch.kinds_liked.length > 0) out.kinds_liked = uniqStr([...out.kinds_liked, ...patch.kinds_liked]);
  if (Array.isArray(patch.kinds_avoided) && patch.kinds_avoided.length > 0) out.kinds_avoided = uniqStr([...out.kinds_avoided, ...patch.kinds_avoided]);
  if (Array.isArray(patch.interests) && patch.interests.length > 0) out.interests = uniqStr([...out.interests, ...patch.interests]);
  if (typeof patch.deadline_days === "number" && Number.isFinite(patch.deadline_days)) out.deadline_days = patch.deadline_days;
  if (typeof patch.has_photo === "boolean") out.has_photo = patch.has_photo;
  if (Array.isArray(patch.avoid_notes) && patch.avoid_notes.length > 0) out.avoid_notes = uniqStr([...out.avoid_notes, ...patch.avoid_notes]);
  if (typeof patch.pincode === "string" && /^[1-9]\d{5}$/.test(patch.pincode.trim())) out.pincode = patch.pincode.trim();
  return out;
}

export function lookupPincode(table: PincodeTable | null | undefined, pin: string | null | undefined): DeliveryInfo | null {
  if (!table || !pin) return null;
  const row = table[String(pin).trim()];
  if (!row) return null;
  return { pincode: String(pin).trim(), express_days: row[0] ?? null, standard_days: row[1] ?? null, cod_days: row[2] ?? null };
}

/** Estimated door-to-door days for a product given delivery info (+1 day handcrafting for personalized items). */
export function productEtaDays(tags: GiftTags, delivery: DeliveryInfo | null): { standard: number | null; express: number | null } {
  if (!delivery) return { standard: null, express: null };
  const prep = tags.personalization === "none" ? 0 : 1;
  return {
    standard: delivery.standard_days !== null ? delivery.standard_days + prep : null,
    express: delivery.express_days !== null ? delivery.express_days + prep : null,
  };
}

export function createInitialState(brief?: Partial<Brief> | null): SessionState {
  return {
    round: 0,
    stage: "intake",
    brief: cloneBrief(brief),
    shown: [],
    liked: [],
    rejected: [],
    chosen_id: null,
    bundle: null,
    history_summary: [],
  };
}

function uniqStr(arr: unknown): string[] {
  if (!Array.isArray(arr)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const x of arr) {
    const s = String(x ?? "").trim().toLowerCase();
    if (s && !seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
  }
  return out;
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function tokenizeSimple(text: string): string[] {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9₹£:]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

// --- Lexical brief extraction ---

const RECIPIENT_PATTERNS: [string, RegExp][] = [
  ["wife", /\b(wife|wifey|biwi|better half|mrs\.?)\b/i],
  ["husband", /\b(husband|hubby|pati)\b/i],
  ["girlfriend", /\b(girlfriend|gf|bae|partner)\b/i],
  ["boyfriend", /\b(boyfriend|bf)\b/i],
  ["mom", /\b(mom|mother|mama|mummy|maa|amma|aai)\b/i],
  ["dad", /\b(dad|father|papa|baba|appa|daddy)\b/i],
  ["sister", /\b(sister|sis|didi|behen|behn|lil sis)\b/i],
  ["brother", /\b(brother|bro|bhai|bhaiya|bhayya)\b/i],
  ["grandparent", /\b(grandma|grandmother|grandpa|grandfather|dadi|nani|dada|nana|grandparent)\b/i],
  ["couple", /\b(couple|newlywed|newlyweds|parents|mom and dad|both of them)\b/i],
  ["colleague", /\b(colleague|coworker|co-worker|boss|manager|teammate|office friend|client)\b/i],
  ["teacher", /\b(teacher|mentor|professor|sir|ma'?am)\b/i],
  ["kid", /\b(kid|child|daughter|son|niece|nephew|toddler|baby girl|baby boy)\b/i],
  ["friend", /\b(friend|bestie|bff|best friend|buddy|dost|roommate|flatmate)\b/i],
  ["self", /\b(myself|for me|my own)\b/i],
];

const OCCASION_PATTERNS: [string, RegExp][] = [
  ["anniversary", /\b(anniversary|anniv|years together|1st year|wedding anniversary)\b/i],
  ["birthday", /\b(birthday|bday|b'day|b day|turns \d+)\b/i],
  ["rakhi", /\b(rakhi|raksha\s*bandhan|rakshabandhan)\b/i],
  ["valentines", /\b(valentine|valentines|v-?day|propose day|rose day)\b/i],
  ["housewarming", /\b(housewarming|griha\s*pravesh|new home|new house|just moved|moved in)\b/i],
  ["wedding", /\b(wedding|shaadi|shadi|marriage|bridal|bride|groom|engagement|roka|sangeet)\b/i],
  ["diwali", /\b(diwali|deepavali|festive|festival)\b/i],
  ["mothers_day", /\b(mother'?s\s*day|mothers day)\b/i],
  ["fathers_day", /\b(father'?s\s*day|fathers day)\b/i],
  ["farewell", /\b(farewell|goodbye|leaving|last day|new job|send[- ]?off)\b/i],
  ["graduation", /\b(graduation|graduating|grad|convocation)\b/i],
  ["baby", /\b(baby shower|newborn|new baby|naming ceremony|welcome baby)\b/i],
  ["corporate", /\b(corporate|bulk|team gift|client gift|employee)\b/i],
  ["just_because", /\b(just because|surprise|no occasion|thinking of|thank you|apology|sorry gift)\b/i],
];

const VIBE_PATTERNS: [Vibe, RegExp][] = [
  ["sentimental", /\b(sentimental|emotional|meaningful|heartfelt|memory|memories|nostalgic|personaliz\w*|personalis\w*|custom\w*|keepsake|touching|cry|tears|teary|keep forever|forever|cherish\w*|long[- ]distance|miss (her|him|them))\b/i],
  ["romantic", /\b(romantic|love|cute couple|intimate|sweet|cosy|cozy|passionate)\b/i],
  ["fun", /\b(fun|funny|playful|quirky|humor\w*|humour\w*|hilarious|caricature|cool|funky|meme|silly|laugh\w*|lol)\b/i],
  ["cute", /\b(cute|adorable|kawaii|sweet|charming|pretty|pastel|aesthetic|chibi)\b/i],
  ["elegant_decor", /\b(elegant|classy|sophisticated|minimal\w*|decor|aesthetic|chic|modern|sleek|tasteful)\b/i],
  ["premium", /\b(premium|luxe|luxury|fancy|grand|high[- ]end|impressive|expensive|rich|hamper)\b/i],
  ["practical", /\b(practical|useful|everyday|functional|utility|desk|office|travel|daily use)\b/i],
  ["spiritual", /\b(spiritual|divine|blessing|pooja|puja|ganesh\w*|krishna|shiva|om|peaceful|zen|sacred|god)\b/i],
];

const KIND_KEYWORDS: [string, RegExp][] = [
  ["lamp", /\b(lamps?|lights?|night ?light|glow|acrylic lamp|led)\b/i],
  ["caricature", /\b(caricatures?|bobbleheads?|figurines?|miniatures?)\b/i],
  ["frame_wall_decor", /\b(frames?|photo frames?|wall ?decor|wall art|collage|posters?|canvas)\b/i],
  ["nameplate", /\b(nameplates?|name plates?|door plates?|door sign)\b/i],
  ["clock", /\b(clocks?|wall clock|table clock)\b/i],
  ["mug", /\b(mugs?|cups?|sippers?|tumblers?|bottles?)\b/i],
  ["keychain", /\b(keychains?|key ?rings?)\b/i],
  ["hamper", /\b(hampers?|gift box\w*|combos?|gift set\w*)\b/i],
  ["candle", /\b(candles?|diffusers?|scented|aroma)\b/i],
  ["stationery", /\b(diary|diaries|notebooks?|journals?|pens?|stationery|planners?)\b/i],
  ["cushion", /\b(cushions?|pillows?)\b/i],
  ["jewellery", /\b(jewell?ery|necklace|bracelet|earring|pendant|ring)\b/i],
  ["chocolate", /\b(chocolates?|sweets?|treats?|brownies?|cookies?)\b/i],
  ["card", /\b(greeting cards?|cards?|notes?)\b/i],
];

const INTEREST_KEYWORDS = [
  "music", "travel", "coffee", "tea", "cricket", "football", "gaming", "anime", "pets",
  "dogs", "cats", "plants", "gardening", "cooking", "baking", "books", "reading", "yoga",
  "fitness", "gym", "art", "painting", "photography", "bike", "car", "tech", "movies", "bollywood",
  "stars", "moon", "galaxy", "beach", "mountains", "wine", "fashion", "skincare", "candles",
];

const POLICY_QUERY_RE =
  /\b(ship|shipping|deliver|delivery|dispatch|return|returns|refund|exchange|cancel|cancellation|cod|cash on delivery|how long|turnaround|lead time|track|tracking|international|bulk order|payment|upi|gst|invoice|photo quality|upload photo|customiz\w* process|how does custom|size guide|dimensions|packaging)\b/i;

export function isPolicyQuestionText(text: string): boolean {
  if (!text) return false;
  return POLICY_QUERY_RE.test(text);
}

export function parseTextToBrief(text: string, current?: Brief | null): Brief {
  const b = cloneBrief(current);
  const raw = String(text || "").trim();
  if (!raw) return b;
  const lower = raw.toLowerCase();

  // Check negation clauses: "no X", "not X", "don't want X", "without X", "less X", "hate(s) X", "avoid X"
  const negMatch = lower.match(/\b(?:no|not|don'?t want|dont want|without|less|hates?|avoid|skip)\s+([a-z0-9 \-]{2,28})/g) || [];
  const negText = negMatch.join(" ");

  for (const [rec, re] of RECIPIENT_PATTERNS) {
    if (re.test(raw) && !b.recipient) {
      b.recipient = rec;
      break;
    }
  }
  for (const [occ, re] of OCCASION_PATTERNS) {
    if (re.test(raw) && !b.occasion) {
      b.occasion = occ;
      break;
    }
  }

  // Budget parsing: range first ("1000 to 2000", "₹1k-₹2k", "between 500 and 1500")
  const normMoney = (val: string, kSuffix?: string): number => {
    const n = parseFloat(val.replace(/,/g, ""));
    if (!Number.isFinite(n)) return 0;
    return kSuffix ? Math.round(n * 1000) : Math.round(n);
  };
  const rangeM = lower.match(
    /(?:between\s+)?(?:₹|rs\.?|inr|£)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k)?\s*(?:-|to|–|and)\s*(?:₹|rs\.?|inr|£)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k)?/i
  );
  if (rangeM && !/(\d+)\s*days?/.test(rangeM[0])) {
    const lo = normMoney(rangeM[1], rangeM[2]);
    const hi = normMoney(rangeM[3], rangeM[4] || (lo >= 1000 && parseFloat(rangeM[3]) < 20 ? "k" : undefined));
    if (hi >= 50 && hi <= 100000 && lo <= hi) {
      b.budget_min = lo;
      b.budget_max = hi;
    }
  } else {
    const maxM = lower.match(
      /(?:under|below|max|upto|up to|within|less than|around|budget(?: is| of)?|<=?)\s*(?:₹|rs\.?|inr|£)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k)?/i
    );
    if (maxM) {
      const val = normMoney(maxM[1], maxM[2]);
      if (val >= 50 && val <= 100000) {
        b.budget_max = /around/i.test(maxM[0]) ? Math.round(val * 1.1) : val;
        if (/around/i.test(maxM[0])) b.budget_min = Math.round(val * 0.7);
      }
    }
  }

  if (/\b(cheaper|lower budget|more affordable|less expensive|tight budget)\b/i.test(lower)) {
    if (b.budget_max) b.budget_max = Math.max(250, Math.round(b.budget_max * 0.75));
    else b.budget_max = 800;
    b.budget_flexible = false;
  }
  if (/\b(stretch|flexible|open budget|splurge|higher budget|worth it|go above|can spend more)\b/i.test(lower)) {
    b.budget_flexible = true;
  }

  // Vibes (respecting negation like "less cute", "not funny")
  for (const [vibe, re] of VIBE_PATTERNS) {
    if (re.test(negText)) {
      if (!b.vibes_avoided.includes(vibe)) b.vibes_avoided.push(vibe);
      b.vibes_liked = b.vibes_liked.filter((v) => v !== vibe);
    } else if (re.test(lower)) {
      if (!b.vibes_liked.includes(vibe)) b.vibes_liked.push(vibe);
      b.vibes_avoided = b.vibes_avoided.filter((v) => v !== vibe);
    }
  }

  // Kinds (respecting negation like "no mugs", "hates mugs")
  for (const [kind, re] of KIND_KEYWORDS) {
    if (re.test(negText)) {
      if (!b.kinds_avoided.includes(kind)) b.kinds_avoided.push(kind);
      if (!b.avoid_notes.includes(`no ${kind}`)) b.avoid_notes.push(`no ${kind}`);
      b.kinds_liked = b.kinds_liked.filter((k) => k !== kind);
    } else if (re.test(lower)) {
      if (!b.kinds_liked.includes(kind)) b.kinds_liked.push(kind);
    }
  }

  // Indian PIN code (6 digits, not a price)
  const pinM = raw.match(/(?:^|[^\d₹.,])([1-9]\d{5})(?!\d)/);
  if (pinM && !/(?:₹|rs\.?|inr)\s*$/i.test(raw.slice(0, pinM.index! + pinM[0].length - 6))) {
    const n = parseInt(pinM[1], 10);
    if (n >= 110000 && n <= 855999 && (!b.budget_max || b.budget_max !== n)) b.pincode = pinM[1];
  }

  // Photo availability
  if (/\b(no photo|don'?t have a? ?photo|dont have a? ?photo|without photo|no pic|no picture)\b/i.test(lower)) {
    b.has_photo = false;
  } else if (/\b(have a? ?photo|got a? ?photo|good photo|clear photo|has photo|great pic|with photo)\b/i.test(lower)) {
    b.has_photo = true;
  }

  // Deadline days
  const daysM = lower.match(/\b(?:in|within|by|next|need(?:ed)? in)\s+(\d{1,2})\s*days?\b/i);
  if (daysM) {
    b.deadline_days = clamp(parseInt(daysM[1], 10), 1, 30);
  } else if (/\b(tomorrow|urgent|asap|today)\b/i.test(lower)) {
    b.deadline_days = 2;
  } else if (/\b(this weekend|friday|saturday|sunday|by fri|by sat)\b/i.test(lower)) {
    b.deadline_days = 4;
  } else if (/\b(next week|within a week|in a week)\b/i.test(lower)) {
    b.deadline_days = 7;
  }

  // Interests
  for (const kw of INTEREST_KEYWORDS) {
    const kwRe = new RegExp(`\\b${kw}\\b`, "i");
    if (kwRe.test(lower) && !kwRe.test(negText) && !b.interests.includes(kw)) {
      b.interests.push(kw);
    }
  }

  return b;
}

const CHIP_EFFECTS: { re: RegExp; apply: (b: Brief) => void }[] = [
  { re: /more personal/i, apply: (b) => { if (!b.vibes_liked.includes("sentimental")) b.vibes_liked.push("sentimental"); } },
  { re: /less cute/i, apply: (b) => { if (!b.vibes_avoided.includes("cute")) b.vibes_avoided.push("cute"); b.vibes_liked = b.vibes_liked.filter((v) => v !== "cute"); if (!b.vibes_liked.includes("elegant_decor")) b.vibes_liked.push("elegant_decor"); } },
  { re: /more classy|more elegant/i, apply: (b) => { if (!b.vibes_liked.includes("elegant_decor")) b.vibes_liked.push("elegant_decor"); } },
  { re: /more fun|playful|funny/i, apply: (b) => { if (!b.vibes_liked.includes("fun")) b.vibes_liked.push("fun"); } },
  { re: /romantic/i, apply: (b) => { if (!b.vibes_liked.includes("romantic")) b.vibes_liked.push("romantic"); } },
  { re: /premium|luxe/i, apply: (b) => { if (!b.vibes_liked.includes("premium")) b.vibes_liked.push("premium"); } },
  { re: /practical|useful/i, apply: (b) => { if (!b.vibes_liked.includes("practical")) b.vibes_liked.push("practical"); } },
  { re: /spiritual/i, apply: (b) => { if (!b.vibes_liked.includes("spiritual")) b.vibes_liked.push("spiritual"); } },
  { re: /add lights|with lights|lamp/i, apply: (b) => { if (!b.kinds_liked.includes("lamp")) b.kinds_liked.push("lamp"); } },
  { re: /no mugs/i, apply: (b) => { if (!b.kinds_avoided.includes("mug")) b.kinds_avoided.push("mug"); if (!b.avoid_notes.includes("no mug")) b.avoid_notes.push("no mug"); } },
  { re: /have a photo|i have a photo/i, apply: (b) => { b.has_photo = true; } },
  { re: /no photo/i, apply: (b) => { b.has_photo = false; } },
  { re: /stretch/i, apply: (b) => { b.budget_flexible = true; } },
  { re: /\b(within 3 days|in 2-3 days|urgent|asap)\b/i, apply: (b) => { b.deadline_days = 3; } },
  { re: /\bthis week\b/i, apply: (b) => { b.deadline_days = 6; } },
  { re: /\b(1-2 weeks|next week|within 2 weeks)\b/i, apply: (b) => { b.deadline_days = 12; } },
  { re: /\bno rush\b/i, apply: (b) => { b.deadline_days = null; } },
  { re: /\bmusic\b/i, apply: (b) => { if (!b.interests.includes("music")) b.interests.push("music"); } },
  { re: /cheaper/i, apply: (b) => { b.budget_max = b.budget_max ? Math.max(250, Math.round(b.budget_max * 0.75)) : 800; b.budget_flexible = false; } },
];

export function mergeEventIntoBrief(state: SessionState, event: ShopperEvent, tagsById?: Record<string, GiftTags>): Brief {
  let b = cloneBrief(state.brief);
  if (event.fields) {
    const f = event.fields;
    if (f.recipient) b.recipient = String(f.recipient).toLowerCase();
    if (f.occasion) b.occasion = String(f.occasion).toLowerCase();
    if (typeof f.budget_min === "number") b.budget_min = f.budget_min;
    if (typeof f.budget_max === "number") b.budget_max = f.budget_max;
    if (typeof f.budget_flexible === "boolean") b.budget_flexible = f.budget_flexible;
    if (typeof f.deadline_days === "number") b.deadline_days = f.deadline_days;
    if (typeof f.has_photo === "boolean") b.has_photo = f.has_photo;
    if (typeof f.pincode === "string" && /^[1-9]\d{5}$/.test(f.pincode.trim())) b.pincode = f.pincode.trim();
    if (f.deadline_days === null && "deadline_days" in f) b.deadline_days = null;
    for (const v of uniqStr(f.vibes_liked)) if (!b.vibes_liked.includes(v)) b.vibes_liked.push(v);
    for (const v of uniqStr(f.vibes_avoided)) if (!b.vibes_avoided.includes(v)) b.vibes_avoided.push(v);
    for (const k of uniqStr(f.kinds_liked)) if (!b.kinds_liked.includes(k)) b.kinds_liked.push(k);
    for (const k of uniqStr(f.kinds_avoided)) if (!b.kinds_avoided.includes(k)) b.kinds_avoided.push(k);
    for (const i of uniqStr(f.interests)) if (!b.interests.includes(i)) b.interests.push(i);
    for (const a of uniqStr(f.avoid_notes)) if (!b.avoid_notes.includes(a)) b.avoid_notes.push(a);
  }
  if (event.lane_vibe) {
    const lv = event.lane_vibe.toLowerCase();
    if (!b.vibes_liked.includes(lv)) b.vibes_liked.push(lv);
    b.vibes_avoided = b.vibes_avoided.filter((v) => v !== lv);
  }
  if (event.chip) {
    const chip = String(event.chip);
    b = parseTextToBrief(chip, b);
    for (const eff of CHIP_EFFECTS) {
      if (eff.re.test(chip)) eff.apply(b);
    }
  }
  if (event.text) {
    b = parseTextToBrief(event.text, b);
  }
  // Infer vibe preference from liked products when reacting
  if (tagsById && Array.isArray(event.liked) && event.liked.length > 0) {
    const counts: Record<string, number> = {};
    for (const id of event.liked) {
      const t = tagsById[String(id)];
      if (!t) continue;
      for (const v of t.vibes || []) counts[v] = (counts[v] || 0) + 1;
    }
    const topVibes = Object.entries(counts)
      .sort((a, c) => c[1] - a[1])
      .slice(0, 2)
      .map(([v]) => v);
    for (const v of topVibes) {
      if (!b.vibes_avoided.includes(v) && !b.vibes_liked.includes(v)) b.vibes_liked.push(v);
    }
  }
  return b;
}

// --- Scoring & staging ---

export function fallbackTagsForOffer(offer: GiftOffer): GiftTags {
  const enr = offer.enriched || {};
  const kind = String(enr.product_kind || "other");
  const titleLower = String(offer.title || "").toLowerCase();
  const text = `${titleLower} ${(offer.tags || []).join(" ")} ${String(offer.description_text || "").slice(0, 200)}`.toLowerCase();
  const pers: PersonalizationType =
    enr.requires_photo && enr.requires_text_or_engraving
      ? "photo_text"
      : enr.requires_photo
        ? "photo"
        : enr.requires_text_or_engraving
          ? "text"
          : "none";
  const vibes: string[] = [];
  if (pers !== "none") vibes.push("sentimental");
  if (/couple|romantic|love|heart|anniv/.test(text)) vibes.push("romantic");
  if (/caricature|fun|funny|quirky|bobble/.test(text)) vibes.push("fun");
  if (/cute|pastel|mini|charm/.test(text)) vibes.push("cute");
  if (/elegant|nameplate|frame|wall|clock|acrylic|wood/.test(text)) vibes.push("elegant_decor");
  if (/hamper|luxury|premium|gift box|combo|set/.test(text)) vibes.push("premium");
  if (/mug|pen|diary|notebook|keychain|bottle|desk|organizer|coaster/.test(text)) vibes.push("practical");
  if (/ganesh|krishna|shiva|diya|pooja|spiritual|om|mandala/.test(text)) vibes.push("spiritual");
  if (vibes.length === 0) vibes.push("sentimental", "elegant_decor");

  const recs: string[] = [];
  for (const [r, re] of RECIPIENT_PATTERNS) if (re.test(text)) recs.push(r);
  if (recs.length === 0) recs.push("friend", "sister", "brother", "partner".replace("partner", "girlfriend"));

  const occs: string[] = [];
  for (const [o, re] of OCCASION_PATTERNS) if (re.test(text)) occs.push(o);
  if (occs.length === 0) occs.push("birthday", "just_because");

  const isAddon =
    offer.price_min <= 450 &&
    /keychain|card|coaster|magnet|chocolate|wax|wrap|tag|bookmark|sticker|candle|mini/.test(titleLower);
  const role: ProductRole = isAddon ? "both" : offer.price_min <= 350 ? "addon" : "hero";
  const lead = Number(enr.lead_days) || (pers === "photo" || pers === "photo_text" ? 5 : pers === "text" ? 4 : 3);
  return {
    recipients: recs.slice(0, 5),
    occasions: occs.slice(0, 4),
    vibes: vibes.slice(0, 3),
    personalization: pers,
    role,
    lead_days: lead,
    gift_summary: `${kind.replace(/_/g, " ")} with ${pers === "none" ? "ready-to-gift finish" : pers.replace("_", " + ") + " personalization"}`.slice(0, 90),
  };
}

export function getOfferKind(offer: GiftOffer): string {
  const k = String(offer.enriched?.product_kind || "").trim().toLowerCase();
  if (k && k !== "other") return k;
  const t = offer.title.toLowerCase();
  if (/lamp|glow|night ?light/.test(t)) return "lamp";
  if (/caricature|bobble/.test(t)) return "caricature";
  if (/nameplate|name plate/.test(t)) return "nameplate";
  if (/frame|collage|wall/.test(t)) return "frame_wall_decor";
  if (/clock/.test(t)) return "clock";
  if (/hamper|gift box|combo/.test(t)) return "hamper";
  if (/mug|cup|tumbler|bottle|glass/.test(t)) return "drinkware";
  if (/candle|diffuser|fragrance/.test(t)) return "candle";
  if (/keychain|key ring|magnet|coaster/.test(t)) return "keepsake_accessory";
  if (/diary|notebook|journal|pen|card|seal|wax|stationery/.test(t)) return "stationery";
  if (/jewell?ery|bracelet|necklace|earring|cufflink/.test(t)) return "jewellery";
  return k || "other";
}

function getBudgetCap(brief: Brief, profile: StoreProfile): number | null {
  if (typeof brief.budget_max === "number" && brief.budget_max > 0) return brief.budget_max;
  if (brief.budget_flexible && profile.budget_sweet_spot?.max) return Math.round(profile.budget_sweet_spot.max * 1.6);
  return null;
}

export function scoreProduct(
  offer: GiftOffer,
  tags: GiftTags,
  brief: Brief,
  state: SessionState,
  profile: StoreProfile,
  opts?: { allowStretch?: boolean; delivery?: DeliveryInfo | null }
): number {
  if (!offer.available) return 0;
  const pid = String(offer.product_id);
  const rejectedSet = new Set(state.rejected.map(String));
  if (rejectedSet.has(pid)) return 0;

  const cap = getBudgetCap(brief, profile);
  const price = offer.price_min;
  let budgetScore = 0.7;
  if (cap !== null) {
    const stretchCap = Math.round(cap * 1.25);
    if (price > cap) {
      if (opts?.allowStretch && price <= stretchCap) {
        budgetScore = 0.55;
      } else {
        return 0;
      }
    } else {
      const sweetMin = typeof brief.budget_min === "number" ? brief.budget_min : cap * 0.35;
      if (price >= sweetMin) budgetScore = 1.0;
      else budgetScore = 0.65 + 0.35 * Math.max(0, price / Math.max(1, sweetMin));
    }
  } else if (profile.budget_sweet_spot) {
    const { min, max } = profile.budget_sweet_spot;
    if (price >= min && price <= max) budgetScore = 0.95;
    else if (price < min) budgetScore = 0.75;
    else budgetScore = 0.7;
  }

  let s = 0.25 * budgetScore;

  // Recipient fit
  if (brief.recipient) {
    const r = brief.recipient.toLowerCase();
    const recMatch = tags.recipients.includes(r) || (r === "couple" && (tags.recipients.includes("wife") || tags.recipients.includes("husband")));
    const partnerSwap =
      (r === "wife" && tags.recipients.includes("girlfriend")) ||
      (r === "girlfriend" && tags.recipients.includes("wife")) ||
      (r === "husband" && tags.recipients.includes("boyfriend")) ||
      (r === "boyfriend" && tags.recipients.includes("husband"));
    s += recMatch ? 0.2 : partnerSwap ? 0.14 : tags.recipients.includes("friend") ? 0.05 : 0.0;
  } else {
    s += 0.1;
  }

  // Occasion fit
  if (brief.occasion) {
    const o = brief.occasion.toLowerCase();
    const occMatch = tags.occasions.includes(o);
    const general = tags.occasions.includes("just_because") || tags.occasions.includes("birthday");
    s += occMatch ? 0.18 : general ? 0.07 : 0.02;
  } else {
    s += 0.09;
  }

  // Vibe fit
  const likedVibes = brief.vibes_liked || [];
  const avoidedVibes = brief.vibes_avoided || [];
  if (avoidedVibes.some((v) => tags.vibes.includes(v))) {
    s -= 0.25;
  }
  if (likedVibes.length > 0) {
    const matches = likedVibes.filter((v) => tags.vibes.includes(v)).length;
    s += matches > 0 ? Math.min(0.22, 0.16 + 0.06 * (matches - 1)) : -0.05;
  } else {
    const sigMatch = (profile.signature_vibes || []).some((v) => tags.vibes.includes(v));
    s += sigMatch ? 0.11 : 0.06;
  }

  // Kind preference / avoidance
  const kind = getOfferKind(offer);
  const titleLower = offer.title.toLowerCase();
  if (brief.kinds_avoided.some((k) => kind.includes(k) || titleLower.includes(k))) {
    return 0.01;
  }
  if (brief.kinds_liked.some((k) => kind.includes(k) || titleLower.includes(k))) {
    s += 0.34;
  } else if (brief.kinds_liked.length > 0) {
    s -= 0.1;
  }

  // Cross-festival mismatch penalty (stops pitching Rakhi/Diwali/etc. for unrelated occasions)
  if (brief.occasion) {
    const occNorm = String(brief.occasion).toLowerCase();
    const festChecks: Array<[RegExp, string[]]> = [
      [/\brakhi\b|\brakshabandhan\b/i, ["rakhi", "rakshabandhan"]],
      [/\bdiwali\b|\bdeepavali\b/i, ["diwali"]],
      [/\bkarwa\s*chauth\b/i, ["karwa_chauth", "karwachauth"]],
      [/\bchristmas\b|\bxmas\b/i, ["christmas"]],
      [/\bmother'?s\s*day\b/i, ["mothers_day", "mother"]],
      [/\bfather'?s\s*day\b/i, ["fathers_day", "father"]],
      [/\bvalentine'?s?\b/i, ["valentines", "valentine"]],
    ];
    for (const [re, allowedOccs] of festChecks) {
      if (re.test(titleLower) && !allowedOccs.some((ao) => occNorm.includes(ao))) {
        s -= 0.3;
        break;
      }
    }
  }

  // Interests overlap
  if (brief.interests.length > 0) {
    const hay = `${titleLower} ${(offer.tags || []).join(" ")} ${tags.gift_summary}`.toLowerCase();
    const hits = brief.interests.filter((kw) => hay.includes(kw)).length;
    if (hits > 0) s += Math.min(0.16, 0.1 * hits);
  }

  // Personalization feasibility
  const needsPhoto = tags.personalization === "photo" || tags.personalization === "photo_text";
  if (brief.has_photo === false && needsPhoto) {
    s -= 0.45;
  } else if (brief.has_photo === true && needsPhoto) {
    s += 0.08;
  }

  // Deadline feasibility (pincode-based ETA when known, else tag lead time)
  if (typeof brief.deadline_days === "number") {
    const eta = productEtaDays(tags, opts?.delivery ?? null);
    if (eta.standard !== null || eta.express !== null) {
      const best = Math.min(eta.standard ?? 99, eta.express ?? 99);
      if (best > brief.deadline_days) s -= 0.4;
      else if ((eta.standard ?? 99) <= brief.deadline_days) s += 0.05;
      else s += 0.02; // feasible only with express
    } else if (tags.lead_days > brief.deadline_days) s -= 0.35;
    else s += 0.05;
  }

  // Owner-curated recipient collections
  if (brief.recipient && profile.recipient_boosts) {
    const r = brief.recipient;
    const keys = [r];
    if (r === "girlfriend" || r === "boyfriend") keys.push("partner");
    if (r === "couple") keys.push("wife", "husband");
    if (keys.some((k) => (profile.recipient_boosts?.[k] || []).includes(pid))) s += 0.12;
  }

  // Owner guidance: never let "no good photo" become a lost sale
  if (brief.has_photo === false && (profile.no_photo_alternatives || []).some((kw) => titleLower.includes(kw.toLowerCase()))) {
    s += 0.12;
  }

  // Profile merchandising boost
  if ((profile.hero_kinds || []).includes(kind)) s += 0.06;
  if ((profile.signature_vibes || []).some((v) => tags.vibes.includes(v))) s += 0.03;

  // Mild penalty for already-shown items unless liked
  const likedSet = new Set(state.liked.map(String));
  if (likedSet.has(pid)) s += 0.22;
  else if (state.shown.some((sh) => sh.id === pid)) s -= 0.06;

  // Prefer products with images
  if (offer.image_url) s += 0.02;

  return clamp(Number(s.toFixed(4)), 0, 2.5);
}

export function decideStage(state: SessionState, event: ShopperEvent, tagsById?: Record<string, GiftTags>): GiftStage {
  if (event.type === "choose" && event.product_id) return "bundle";
  if (event.type === "accept" && state.chosen_id) return "bundle";
  if (event.type === "question") return "answer";
  if (event.type === "text" && event.text && isPolicyQuestionText(event.text) && !event.fields) {
    // Pure mid-flow policy question (shipping/return/COD/etc.)
    const hasRecOrOcc = Boolean(state.brief.recipient || state.brief.occasion);
    if (hasRecOrOcc && !/\b(show me|recommend|suggest|other options|something else|different)\b/i.test(event.text)) {
      return "answer";
    }
  }
  const merged = mergeEventIntoBrief(state, event, tagsById);
  if (!merged.recipient || !merged.occasion) {
    return "intake";
  }
  // If coming from intake (round 0) and shopper gave no vibe/kind signal, show explore vibe board
  if (state.round === 0) {
    const hasStrongSignal = merged.vibes_liked.length > 0 || merged.kinds_liked.length > 0;
    return hasStrongSignal ? "narrow" : "explore";
  }
  return "narrow";
}

const DOC_SYNONYMS: Record<string, string[]> = {
  cod: ["cash", "cod", "payment", "prepaid", "delivery"],
  cash: ["cash", "cod", "payment", "prepaid"],
  damaged: ["damage", "damaged", "defects", "replacement", "return", "warranty"],
  broken: ["damage", "damaged", "defects", "replacement", "return", "warranty"],
  defect: ["damage", "defects", "replacement", "return", "warranty"],
  defective: ["damage", "defects", "replacement", "return", "warranty"],
  urgent: ["express", "shipping", "delivery", "dispatch", "hours"],
  fast: ["express", "shipping", "delivery", "dispatch", "hours"],
  tomorrow: ["express", "shipping", "delivery", "dispatch", "hours", "next"],
  express: ["express", "shipping", "delivery", "dispatch", "hours"],
  "next-day": ["express", "shipping", "delivery", "dispatch", "hours"],
  telepathy: ["telepathy", "voicy", "wi-fi", "wifi", "pair", "touch"],
  voicy: ["telepathy", "voicy", "wi-fi", "wifi", "pair", "touch"],
  wifi: ["telepathy", "voicy", "wi-fi", "wifi", "pair", "touch"],
  distance: ["telepathy", "voicy", "wi-fi", "wifi", "pair", "touch"],
};

function selectRelevantDocs(query: string, docs: GiftDoc[], limit = 3): GiftDoc[] {
  if (!docs.length) return [];
  const rawToks = tokenizeSimple(query);
  const qtoks = new Set(rawToks);
  for (const t of rawToks) {
    const syns = DOC_SYNONYMS[t];
    if (syns) for (const s of syns) qtoks.add(s);
  }
  const topicBoost = (d: GiftDoc, toks: Set<string>): number => {
    const tl = (d.topic || "").toLowerCase();
    const hl = `${tl} ${(d.content || "").toLowerCase()}`;
    let sc = d.id.endsWith("-store-profile") ? 0.5 : 0;
    if (d.source === "owner_upload" && /\(official\)/i.test(d.topic || "")) sc += 2.5;
    for (const t of toks) {
      if (tl.includes(t)) sc += 3.5;
      else if (hl.includes(t)) sc += 1;
    }
    return sc;
  };
  const scored = docs.map((d) => ({
    d,
    sc: topicBoost(d, qtoks),
    headToks: new Set(tokenizeSimple((d.content || "").slice(0, 200))),
    topicStem: (d.topic || "").toLowerCase().split(/[–\-:(]/)[0].trim(),
  }));
  scored.sort((a, b) => b.sc - a.sc);
  const picked: GiftDoc[] = [];
  const pickedHeads: Set<string>[] = [];
  const pickedIds = new Set<string>();
  const addIfUnique = (item: (typeof scored)[number], allowSameStem = false): boolean => {
    if (picked.length >= limit || pickedIds.has(item.d.id)) return false;
    if (!allowSameStem && item.topicStem.length >= 6 && picked.some((p) => (p.topic || "").toLowerCase().split(/[–\-:(]/)[0].trim() === item.topicStem)) {
      return false;
    }
    if (item.headToks.size >= 4) {
      for (const ph of pickedHeads) {
        let overlap = 0;
        for (const t of item.headToks) if (ph.has(t)) overlap++;
        const denom = Math.min(item.headToks.size, ph.size);
        if (denom > 0 && overlap / denom > 0.65) return false;
      }
    }
    picked.push(item.d);
    pickedHeads.push(item.headToks);
    pickedIds.add(item.d.id);
    return true;
  };
  // Reserve 1 top slot for each distinct policy facet present in the raw query so multi-part questions get complete coverage
  const facetGroups: Array<[RegExp, string[]]> = [
    [/\bcod\b|cash on delivery|prepaid|payment/i, ["cod", "cash", "payment", "prepaid"]],
    [/damag|broken|defect|return|refund|replace|warrant/i, ["damage", "defect", "replacement", "return", "warranty"]],
    [/urgent|express|tomorrow|next[- ]day|same[- ]day|shipping|deliver/i, ["express", "same-day", "shipping", "delivery", "dispatch"]],
    [/telepathy|voicy|wi[- ]?fi|pair/i, ["telepathy", "voicy", "wi-fi", "wifi", "pair"]],
  ];
  for (const [re, keys] of facetGroups) {
    if (picked.length >= limit) break;
    if (!re.test(query)) continue;
    const ftoks = new Set(keys);
    const best = docs
      .map((d) => ({
        d,
        sc: topicBoost(d, ftoks),
        headToks: new Set(tokenizeSimple((d.content || "").slice(0, 200))),
        topicStem: (d.topic || "").toLowerCase().split(/[–\-:(]/)[0].trim(),
      }))
      .sort((a, b) => b.sc - a.sc)[0];
    if (best && best.sc >= 3.5) addIfUnique(best);
  }
  for (const item of scored) {
    if (picked.length >= limit) break;
    addIfUnique(item);
  }
  for (const item of scored) {
    if (picked.length >= limit) break;
    addIfUnique(item, true);
  }
  return picked;
}

export function resolveOwnerNotes(baseProfile: StoreProfile, docs: GiftDoc[]): StoreProfile {
  const override = docs.find((d) => d.id === `${baseProfile.slug}-store-profile` && d.source && d.source !== "auto_profile");
  const focusDocs = docs.filter(
    (d) =>
      d.id !== `${baseProfile.slug}-store-profile` &&
      d.source &&
      d.source !== "auto_profile" &&
      /store focus|merchandising|brand voice|strengths/i.test(d.topic || "")
  );
  const notes: string[] = [];
  if (baseProfile.owner_notes) notes.push(baseProfile.owner_notes);
  if (override) notes.push(override.content.slice(0, 500));
  for (const fd of focusDocs.slice(0, 2)) notes.push(fd.content.slice(0, 350));
  if (notes.length === 0) return baseProfile;
  return { ...baseProfile, owner_notes: notes.join(" | ").slice(0, 800) };
}

export function buildCandidates(
  stage: GiftStage,
  rawState: SessionState,
  offers: GiftOffer[],
  tagsById: Record<string, GiftTags>,
  profile: StoreProfile,
  docs: GiftDoc[] = [],
  event?: ShopperEvent,
  ctx?: EngineContext
): CandidateSet {
  // Score against the brief AFTER applying this turn's shopper event (fields, chips, text, reactions)
  const brief = event ? mergeEventIntoBrief(rawState, event, tagsById) : cloneBrief(rawState.brief);
  const liked = uniqStr([...rawState.liked, ...(event?.liked || [])]);
  const rejected = uniqStr([...rawState.rejected, ...(event?.rejected || [])]).filter((id) => !liked.includes(id));
  const workState: SessionState = { ...rawState, brief, liked, rejected };
  const delivery = lookupPincode(ctx?.pincodeTable ?? null, brief.pincode);
  const core = buildCandidatesCore(stage, workState, offers, tagsById, profile, docs, event, delivery);
  return { ...core, delivery, brief };
}

function buildCandidatesCore(
  stage: GiftStage,
  state: SessionState,
  offers: GiftOffer[],
  tagsById: Record<string, GiftTags>,
  profile: StoreProfile,
  docs: GiftDoc[],
  event: ShopperEvent | undefined,
  delivery: DeliveryInfo | null
): Omit<CandidateSet, "delivery" | "brief"> {
  const byId: Record<string, EngineCandidate> = {};
  const allowed = new Set<string>();
  const register = (c: EngineCandidate) => {
    byId[c.product_id] = c;
    allowed.add(c.product_id);
  };

  const rawDocParts = [event?.text || "", event?.chip || "", state.brief.occasion || ""].filter((x) => x.trim().length > 0);
  const docQuery =
    stage === "answer"
      ? rawDocParts.length > 0
        ? rawDocParts.join(" ")
        : "shipping delivery return refund customization"
      : [...rawDocParts, "delivery customization"].join(" ");
  const topDocs = selectRelevantDocs(docQuery, docs, stage === "answer" ? 4 : 2);

  if (stage === "intake") {
    return { stage, lanes: [], picks: [], stretch: [], hero: null, addons: [], docs: topDocs, all_allowed_ids: [], by_id: {} };
  }
  if (stage === "answer") {
    return { stage, lanes: [], picks: [], stretch: [], hero: null, addons: [], docs: topDocs, all_allowed_ids: [], by_id: {} };
  }

  const getTags = (o: GiftOffer): GiftTags => tagsById[String(o.product_id)] || fallbackTagsForOffer(o);

  if (stage === "bundle") {
    const heroId = String(event?.product_id || state.chosen_id || "");
    const heroOffer = offers.find((o) => String(o.product_id) === heroId) || offers.find((o) => o.available);
    if (!heroOffer) {
      return { stage, lanes: [], picks: [], stretch: [], hero: null, addons: [], docs: topDocs, all_allowed_ids: [], by_id: {} };
    }
    const heroTags = getTags(heroOffer);
    const heroCand: EngineCandidate = {
      product_id: String(heroOffer.product_id),
      title: heroOffer.title,
      price_min: heroOffer.price_min,
      price_max: heroOffer.price_max,
      currency: heroOffer.currency,
      kind: getOfferKind(heroOffer),
      score: 1,
      vibe: heroTags.vibes[0] || "sentimental",
      tags: heroTags,
      offer: heroOffer,
    };
    register(heroCand);

    const remaining =
      typeof state.brief.budget_max === "number" ? Math.max(0, state.brief.budget_max - heroOffer.price_min) : 0;
    const addonCap = Math.max(Math.round(heroOffer.price_min * 0.45), remaining, 499);
    const prefKinds = new Set(profile.preferred_addon_kinds || []);
    const heroKind = getOfferKind(heroOffer);

    const addonScored = offers
      .filter((o) => o.available && String(o.product_id) !== heroCand.product_id && !state.rejected.includes(String(o.product_id)))
      .filter((o) => o.price_min <= addonCap)
      .map((o) => {
        const t = getTags(o);
        const k = getOfferKind(o);
        let sc = 0.2;
        if (t.role === "addon") sc += 0.4;
        else if (t.role === "both") sc += 0.25;
        if (prefKinds.has(k)) sc += 0.25;
        if (k !== heroKind) sc += 0.1;
        if (state.brief.occasion && t.occasions.includes(state.brief.occasion)) sc += 0.12;
        if (state.brief.recipient && t.recipients.includes(state.brief.recipient)) sc += 0.08;
        if (o.price_min <= heroOffer.price_min * 0.35) sc += 0.08;
        if (state.brief.kinds_avoided.some((ak) => k.includes(ak))) sc -= 0.5;
        if (state.brief.has_photo === false && (t.personalization === "photo" || t.personalization === "photo_text")) sc -= 0.35;
        return {
          product_id: String(o.product_id),
          title: o.title,
          price_min: o.price_min,
          price_max: o.price_max,
          currency: o.currency,
          kind: k,
          score: clamp(Number(sc.toFixed(4)), 0, 1),
          vibe: t.vibes[0] || "sentimental",
          tags: t,
          offer: o,
        } satisfies EngineCandidate;
      })
      .filter((c) => c.score > 0.1)
      .sort((a, b) => b.score - a.score || a.price_min - b.price_min);

    // Diversity across addon kinds
    const addons: EngineCandidate[] = [];
    const kindCount: Record<string, number> = {};
    for (const c of addonScored) {
      if (addons.length >= 8) break;
      if ((kindCount[c.kind] || 0) >= 2 && addonScored.length > 8) continue;
      kindCount[c.kind] = (kindCount[c.kind] || 0) + 1;
      addons.push(c);
      register(c);
    }
    return {
      stage,
      lanes: [],
      picks: [],
      stretch: [],
      hero: heroCand,
      addons,
      docs: topDocs,
      all_allowed_ids: Array.from(allowed),
      by_id: byId,
    };
  }

  // Score all in-stock offers within budget (+ optional stretch pool for narrow)
  const cap = getBudgetCap(state.brief, profile);
  const scoredAll: EngineCandidate[] = [];
  const stretchAll: EngineCandidate[] = [];

  for (const o of offers) {
    if (!o.available) continue;
    const pid = String(o.product_id);
    if (state.rejected.includes(pid)) continue;
    const t = getTags(o);
    const kind = getOfferKind(o);
    const sc = scoreProduct(o, t, state.brief, state, profile, { allowStretch: false, delivery });
    if (sc > 0.02) {
      scoredAll.push({
        product_id: pid,
        title: o.title,
        price_min: o.price_min,
        price_max: o.price_max,
        currency: o.currency,
        kind,
        score: sc,
        vibe: t.vibes[0] || "sentimental",
        tags: t,
        offer: o,
      });
    } else if (stage === "narrow" && cap !== null && o.price_min > cap && o.price_min <= Math.round(cap * 1.25)) {
      const ssc = scoreProduct(o, t, state.brief, state, profile, { allowStretch: true, delivery });
      if (ssc > 0.05) {
        stretchAll.push({
          product_id: pid,
          title: o.title,
          price_min: o.price_min,
          price_max: o.price_max,
          currency: o.currency,
          kind,
          score: ssc,
          vibe: t.vibes[0] || "premium",
          stretch: true,
          tags: t,
          offer: o,
        });
      }
    }
  }

  const targetPrice = cap !== null && cap > 0 ? cap * 0.78 : 0;
  scoredAll.sort((a, b) => {
    if (Math.abs(b.score - a.score) > 0.015) return b.score - a.score;
    if (cap !== null && cap > 0) {
      return Math.abs(a.price_min - targetPrice) - Math.abs(b.price_min - targetPrice);
    }
    return a.price_min - b.price_min;
  });
  stretchAll.sort((a, b) => b.score - a.score || a.price_min - b.price_min);

  if (stage === "explore") {
    // Choose 4 distinct vibes: liked -> profile signature -> highest scoring available
    const vibePoolMap = new Map<string, EngineCandidate[]>();
    for (const c of scoredAll) {
      for (const v of c.tags.vibes.slice(0, 2)) {
        if (state.brief.vibes_avoided.includes(v)) continue;
        if (!vibePoolMap.has(v)) vibePoolMap.set(v, []);
        vibePoolMap.get(v)!.push(c);
      }
    }
    const orderedVibes: string[] = [];
    const pushVibe = (v: string) => {
      if (!orderedVibes.includes(v) && !state.brief.vibes_avoided.includes(v) && (vibePoolMap.get(v)?.length || 0) >= 2) {
        orderedVibes.push(v);
      }
    };
    for (const v of state.brief.vibes_liked) pushVibe(v);
    for (const v of profile.signature_vibes || []) pushVibe(v);
    const byBestScore = Array.from(vibePoolMap.entries())
      .filter(([, arr]) => arr.length >= 2)
      .sort((a, b) => b[1][0].score - a[1][0].score);
    for (const [v] of byBestScore) pushVibe(v);
    // Fallback allow length >= 1 if catalog slice is tight
    if (orderedVibes.length < 3) {
      for (const [v] of vibePoolMap.entries()) {
        if (!orderedVibes.includes(v) && !state.brief.vibes_avoided.includes(v)) orderedVibes.push(v);
        if (orderedVibes.length >= 4) break;
      }
    }

    const lanes: ExploreLaneCandidate[] = [];
    const usedIds = new Set<string>();
    for (const v of orderedVibes.slice(0, 4)) {
      const pool = (vibePoolMap.get(v) || []).slice().sort((a, b) => b.score - a.score);
      const picked: EngineCandidate[] = [];
      const seenKinds = new Set<string>();
      // First pass: prefer distinct products AND distinct kinds
      for (const c of pool) {
        if (picked.length >= 3) break;
        if (usedIds.has(c.product_id)) continue;
        if (seenKinds.has(c.kind) && pool.length > 6) continue;
        picked.push({ ...c, vibe: v });
        seenKinds.add(c.kind);
        usedIds.add(c.product_id);
      }
      // Second pass: fill up to 3 without repeating already-used if possible
      if (picked.length < 3) {
        for (const c of pool) {
          if (picked.length >= 3) break;
          if (picked.some((p) => p.product_id === c.product_id) || usedIds.has(c.product_id)) continue;
          picked.push({ ...c, vibe: v });
          usedIds.add(c.product_id);
        }
      }
      if (picked.length >= 1) {
        for (const p of picked) register(p);
        lanes.push({
          vibe: v,
          title: VIBE_LABELS[v as Vibe] || v.replace(/_/g, " "),
          items: picked,
        });
      }
    }
    return {
      stage,
      lanes,
      picks: [],
      stretch: [],
      hero: null,
      addons: [],
      docs: topDocs,
      all_allowed_ids: Array.from(allowed),
      by_id: byId,
    };
  }

  // Narrow stage: top 8 in-budget (diverse kinds, prioritizing unseen / liked) + up to 3 stretch
  const picks: EngineCandidate[] = [];
  const kindCounts: Record<string, number> = {};
  for (const c of scoredAll) {
    if (picks.length >= 8) break;
    if ((kindCounts[c.kind] || 0) >= 3 && scoredAll.length > 10) continue;
    kindCounts[c.kind] = (kindCounts[c.kind] || 0) + 1;
    picks.push(c);
    register(c);
  }
  const stretch = stretchAll.slice(0, 3);
  for (const sc of stretch) register(sc);

  return {
    stage,
    lanes: [],
    picks,
    stretch,
    hero: null,
    addons: [],
    docs: topDocs,
    all_allowed_ids: Array.from(allowed),
    by_id: byId,
  };
}

// --- Prompt builder (single source of truth for train & serve!) ---

function trimText(s: string, n: number): string {
  const flat = String(s || "").replace(/\s+/g, " ").trim();
  return flat.length > n ? flat.slice(0, n - 1) + "…" : flat;
}

function formatCandidateLine(c: EngineCandidate, sym: string, tag?: string, delivery?: DeliveryInfo | null, withOptions = false): string {
  const t = c.tags;
  const price = formatPrice(sym, c.price_min, c.price_max);
  const vibes = (t.vibes || []).slice(0, 2).join("/");
  const recs = (t.recipients || []).slice(0, 3).join("/");
  const summary = trimText(t.gift_summary || c.kind, 60);
  const prefix = tag ? `[${tag}] ` : "";
  const eta = productEtaDays(t, delivery ?? null);
  const etaStr =
    eta.standard !== null || eta.express !== null
      ? `eta:${eta.standard ?? "-"}d${eta.express !== null ? `/exp ${eta.express}d` : ""}`
      : `${t.lead_days}d`;
  const optStr = withOptions ? variantOptionSummary(c.offer) : "";
  return `- ${prefix}${c.product_id} | ${trimText(c.title, 62)} | ${price} | ${vibes} | for:${recs} | pers:${t.personalization} | ${t.role} | ${etaStr} | ${summary}${optStr ? ` | opt:${optStr}` : ""}`;
}

const VARIANT_OPTION_RE = /feature|base|light|colou?r|print|style|finish|size|theme|design|material|pack|box|scent|fragrance|glaze/i;

function variantOptionSummary(offer: GiftOffer): string {
  const opts = (offer.options || []).filter((o) => o.name !== "Title" && VARIANT_OPTION_RE.test(o.name) && (o.values || []).length > 1);
  if (opts.length === 0) return "";
  const formatted: string[] = [];
  let totalLen = 0;
  for (const o of opts.slice(0, 2)) {
    const keptVals: string[] = [];
    for (const rawVal of o.values.slice(0, 5)) {
      const val = String(rawVal || "").replace(/\s+/g, " ").trim();
      if (!val) continue;
      const trial = `${o.name}=${[...keptVals, val].join("/")}`;
      const sepLen = formatted.length > 0 ? 2 : 0;
      if (totalLen + sepLen + trial.length <= 180) {
        keptVals.push(val);
      } else {
        break;
      }
    }
    if (keptVals.length >= 2) {
      const seg = `${o.name}=${keptVals.join("/")}`;
      totalLen += (formatted.length > 0 ? 2 : 0) + seg.length;
      formatted.push(seg);
    }
  }
  return formatted.join("; ");
}

/**
 * Owner-guided variant recommendation (e.g. Zoci Voci engraved-lamp rules):
 * music -> Bluetooth speaker base; office/farewell/parents/minimal -> warm white;
 * bedroom/anniversary/wedding/couples -> RGB; colourful/kids photos -> HD UV print; elegant/wedding portraits -> B&W engraving.
 */
export function suggestVariant(offer: GiftOffer, brief: Brief): VariantSuggestion | null {
  const opts = (offer.options || []).filter((o) => o.name !== "Title" && (o.values || []).length > 1);
  if (opts.length === 0) return null;
  const r = brief.recipient || "";
  const occ = brief.occasion || "";
  const vibes = brief.vibes_liked || [];
  const music = brief.interests.includes("music");

  const printOpt = opts.find((o) => /print/i.test(o.name));
  const baseOpt = opts.find((o) => /feature|base|light|colou?r/i.test(o.name) && o.values.some((v) => /rgb|warm|speaker|bt/i.test(v)));

  if (baseOpt) {
    const find = (re: RegExp) => baseOpt.values.find((v) => re.test(v));
    const speaker = find(/speaker|\bbt\b/i);
    const rgb = find(/rgb/i);
    const warm = find(/warm/i) || find(/lamp only/i);
    if (music && speaker) {
      return { option: baseOpt.name, value: speaker, reason: "Since they love music, the Bluetooth speaker base turns it into something they'll use every day, not just display." };
    }
    const professional = ["colleague", "teacher", "self"].includes(r) || ["farewell", "corporate", "graduation"].includes(occ) || vibes.includes("elegant_decor");
    if (professional && warm) {
      return { option: baseOpt.name, value: warm, reason: "The warm white base gives a clean, timeless look that suits a desk or minimal space beautifully." };
    }
    const decorative = ["anniversary", "wedding", "valentines"].includes(occ) || ["couple", "wife", "husband", "girlfriend", "boyfriend"].includes(r) || vibes.includes("romantic");
    if (decorative && rgb) {
      return { option: baseOpt.name, value: rgb, reason: "The RGB base adds soft changing colours, so it feels like a decorative piece even with the room lights off." };
    }
    if (["mom", "dad", "grandparent"].includes(r) && warm) {
      return { option: baseOpt.name, value: warm, reason: "Warm white feels elegant and works in any room, which parents usually love." };
    }
  }
  if (printOpt) {
    const engrave = printOpt.values.find((v) => /engrav|black/i.test(v));
    const color = printOpt.values.find((v) => /colou?r|uv|hd/i.test(v));
    const elegant = ["wedding", "anniversary"].includes(occ) || vibes.includes("elegant_decor");
    if (elegant && engrave) {
      return { option: printOpt.name, value: engrave, reason: "Black & white engraving gives a timeless monochrome look, ideal for elegant couple or wedding portraits." };
    }
    if (color) {
      return { option: printOpt.name, value: color, reason: "HD UV printing keeps every colour in your photo bright and lifelike, perfect for vibrant memories." };
    }
  }
  return null;
}

export function excerptAroundQuery(text: string, query: string, maxChars: number): string {
  const flat = String(text || "").replace(/\s+/g, " ").trim();
  if (flat.length <= maxChars) return flat;
  const toks = tokenizeSimple(query);
  if (toks.length === 0) return flat.slice(0, maxChars - 1) + "…";
  const lower = flat.toLowerCase();
  const focalWin = Math.min(220, maxChars, flat.length);
  const step = Math.max(30, Math.floor(focalWin / 4));
  let bestPos = 0;
  let bestScore = -1;
  // Prefer specific policy terms when locating the focal window, then center maxChars around it
  const highSignal = new Set(["cod", "cash", "3000", "warranty", "replacement", "defect", "express", "same-day", "damage", "damaged", "telepathy", "voicy", "refund", "cancel", "deboss", "wax", "fragile", "unboxing"]);
  for (let pos = 0; pos <= Math.max(0, flat.length - focalWin); pos += step) {
    const slice = lower.slice(pos, pos + focalWin);
    let sc = 0;
    for (const t of toks) {
      const re = new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i");
      if (re.test(slice)) sc += highSignal.has(t) ? 8 : 1;
    }
    if (sc > bestScore) {
      bestScore = sc;
      bestPos = pos;
    }
  }
  if (bestScore <= 0) return flat.slice(0, maxChars - 1) + "…";
  const center = bestPos + Math.floor(focalWin / 2);
  const start = Math.max(0, Math.min(flat.length - maxChars, center - Math.floor(maxChars / 2)));
  const end = Math.min(flat.length, start + maxChars);
  return `${start > 0 ? "…" : ""}${flat.slice(start, end).trim()}${end < flat.length ? "…" : ""}`;
}

export function buildTurnPrompt(
  meta: GiftStoreMeta,
  profile: StoreProfile,
  docs: GiftDoc[],
  state: SessionState,
  event: ShopperEvent,
  candidates: CandidateSet
): { system: string; user: string } {
  const ownerNote = profile.owner_notes ? `\nOwner guidance: ${trimText(profile.owner_notes, 700)}` : "";
  const system = `You are the ${meta.name} Gift Builder Advisor (${meta.domain}).
Help shoppers find the right gift in at most 3 visual suggestion rounds without typing fatigue.
Store strengths: ${(profile.strengths || []).join("; ")}
Signature vibes: ${(profile.signature_vibes || []).join(", ")}
Hero categories: ${(profile.hero_kinds || []).join(", ")}
Preferred add-ons: ${(profile.preferred_addon_kinds || []).join(", ")}
Personalization focus: ${profile.personalization_focus}
Tone: ${profile.tone}${ownerNote}

Rules:
1. Return ONLY valid JSON matching the exact contract below. Include every key (use null or [] when unused).
2. Set "stage" to the TARGET STAGE given in the user prompt.
3. NEVER invent product_ids, prices, or policies. Use ONLY exact IDs from CANDIDATES.
4. For "explore": return 3-4 vibe lanes, each with 2-3 distinct product_ids from that lane's candidates.
5. For "narrow": return 1-3 in-budget picks (never include rejected IDs): picks[0] has label "best_match", others "alternative". Optionally include 1 stretch_pick (the premium upgrade) from [STRETCH] candidates (priced <= +25% over budget_max) ONLY when it genuinely improves the gift, with exact extra_cost = price_min - budget_max. Add variant_suggestion only using an option/value listed in that candidate's opt: field, else null.
6. For "bundle": hero_product_id MUST match the chosen hero; add 1-2 complementary add-ons from CANDIDATES plus personalization_checklist and delivery_note.
7. For "answer": answer the policy/spec question clearly using POLICY SNIPPETS; keep lanes/picks empty.
8. Explain WHY each pick suits this recipient (benefits first, never "bestseller"). If DELIVERY is given, only promise what the eta allows and mention express when needed. Keep message warm and concise (1-2 sentences). Ask at most ONE light question and provide 2-4 tappable nudges. Currency: ${meta.currency_symbol} (${meta.currency}).

Exact JSON contract:
{"stage":"intake|explore|narrow|bundle|answer","message":"...","brief":{"recipient":null,"occasion":null,"budget_min":null,"budget_max":null,"budget_flexible":false,"vibes_liked":[],"vibes_avoided":[],"kinds_liked":[],"kinds_avoided":[],"interests":[],"deadline_days":null,"has_photo":null,"avoid_notes":[],"pincode":null},"lanes":[{"vibe":"...","title":"...","why":"...","product_ids":["..."]}],"picks":[{"product_id":"...","label":"best_match|alternative","why_it_fits":"...","personalization_note":"...","variant_suggestion":{"option":"...","value":"...","reason":"..."}|null}],"stretch_pick":{"product_id":"...","why_it_fits":"...","extra_cost":0}|null,"bundle":{"hero_product_id":"...","addons":[{"product_id":"...","why":"..."}],"personalization_checklist":["..."],"delivery_note":"..."}|null,"question":"..."|null,"nudges":["..."]}`;

  const parts: string[] = [];
  parts.push(`TARGET STAGE: ${candidates.stage}`);
  parts.push(`ROUND: ${state.round}/3`);
  parts.push(`CURRENT BRIEF: ${JSON.stringify(state.brief)}`);
  if (state.liked.length > 0) parts.push(`LIKED IDS: ${state.liked.slice(-6).join(", ")}`);
  if (state.rejected.length > 0) parts.push(`REJECTED IDS (do not show): ${state.rejected.slice(-12).join(", ")}`);
  if (state.chosen_id) parts.push(`CHOSEN HERO ID: ${state.chosen_id}`);

  const eventCompact: Record<string, any> = { type: event.type };
  if (event.fields) eventCompact.fields = event.fields;
  if (event.liked?.length) eventCompact.liked = event.liked;
  if (event.rejected?.length) eventCompact.rejected = event.rejected;
  if (event.lane_vibe) eventCompact.lane_vibe = event.lane_vibe;
  if (event.chip) eventCompact.chip = event.chip;
  if (event.product_id) eventCompact.product_id = event.product_id;
  if (event.text) eventCompact.text = trimText(event.text, 220);
  parts.push(`SHOPPER EVENT: ${JSON.stringify(eventCompact)}`);

  const sym = meta.currency_symbol;
  const dl = candidates.delivery;
  if (dl) {
    const exp = dl.express_days !== null ? `, express ${dl.express_days}d${profile.express_fee ? ` (+${sym}${profile.express_fee})` : ""}` : ", no express";
    const cod = dl.cod_days !== null ? `, COD ok${profile.cod_fee ? ` (+${sym}${profile.cod_fee})` : ""}` : ", no COD";
    parts.push(`DELIVERY TO PIN ${dl.pincode}: standard ${dl.standard_days ?? "?"}d (free)${exp}${cod}; personalized items +1d handcrafting`);
  }
  if (candidates.stage === "explore" && candidates.lanes.length > 0) {
    parts.push("\nCANDIDATES (grouped by vibe lane):");
    for (const lane of candidates.lanes) {
      parts.push(`[LANE vibe=${lane.vibe} | ${lane.title}]`);
      for (const item of lane.items) parts.push(formatCandidateLine(item, sym, undefined, dl));
    }
  } else if (candidates.stage === "narrow") {
    parts.push("\nCANDIDATES (in-budget):");
    if (candidates.picks.length === 0) {
      parts.push("- (none strictly within budget; explain honestly and offer stretch or suggest raising budget)");
    } else {
      for (const item of candidates.picks) parts.push(formatCandidateLine(item, sym, undefined, dl, true));
    }
    if (candidates.stretch.length > 0) {
      parts.push("STRETCH CANDIDATES (<= +25% over budget):");
      for (const item of candidates.stretch) parts.push(formatCandidateLine(item, sym, "STRETCH", dl, true));
    }
  } else if (candidates.stage === "bundle") {
    parts.push("\nCANDIDATES (hero + add-ons):");
    if (candidates.hero) parts.push(formatCandidateLine(candidates.hero, sym, "HERO", dl));
    for (const item of candidates.addons) parts.push(formatCandidateLine(item, sym, "ADDON", dl));
  }

  const maxSnip = candidates.stage === "answer" ? 4 : 2;
  const maxChars = candidates.stage === "answer" ? 600 : 200;
  const snipQuery = [event.text || "", event.chip || "", state.brief.occasion || ""].join(" ");
  const snippets = (candidates.docs.length > 0 ? candidates.docs : selectRelevantDocs("", docs, maxSnip)).slice(0, maxSnip);
  if (snippets.length > 0) {
    parts.push("\nPOLICY SNIPPETS:");
    for (const d of snippets) {
      parts.push(`- [${trimText(d.topic, 60)}] ${excerptAroundQuery(d.content, snipQuery, maxChars)}`);
    }
  }

  return { system, user: parts.join("\n") };
}

// --- Deterministic validation & repair ---

function personalizationNoteFor(c: EngineCandidate): string {
  const p = c.tags.personalization;
  if (p === "photo_text") return "Needs 1 clear photo plus custom name/text.";
  if (p === "photo") return "Needs 1 clear, well-lit photo.";
  if (p === "text") return "Needs custom name, date, or short message.";
  return "Ready to gift as-is — no upload needed.";
}

export function buildChecklistFor(c: EngineCandidate, delivery?: DeliveryInfo | null): string[] {
  const list: string[] = [];
  if (c.tags.personalization === "photo" || c.tags.personalization === "photo_text") {
    list.push("Upload a clear, well-lit photo (front-facing works best)");
  }
  if (c.tags.personalization === "text" || c.tags.personalization === "photo_text") {
    list.push("Double-check spelling of names, dates, or message");
  }
  if (list.length === 0) list.push("No customization needed — ready to dispatch");
  const eta = productEtaDays(c.tags, delivery ?? null);
  if (eta.standard !== null) {
    list.push(`Estimated delivery to ${delivery!.pincode}: ~${eta.standard} days${eta.express !== null ? ` (~${eta.express} with express)` : ""}`);
  } else {
    list.push(`Estimated prep + delivery: ~${c.tags.lead_days} days`);
  }
  return list;
}

export function validateTurn(
  rawTurn: any,
  stage: GiftStage,
  candidates: CandidateSet,
  state: SessionState
): ValidationResult {
  const issues: string[] = [];
  const allowed = new Set(candidates.all_allowed_ids);
  const byId = candidates.by_id;

  const src = rawTurn && typeof rawTurn === "object" ? rawTurn : {};
  if (!rawTurn || typeof rawTurn !== "object") issues.push("missing_turn_object");

  const outStage: GiftStage = src.stage === stage ? stage : stage;
  if (src.stage && src.stage !== stage) issues.push(`stage_mismatch:${src.stage}->${stage}`);

  const brief = mergeBriefPreferDefined(candidates.brief, src.brief && typeof src.brief === "object" ? src.brief : null);
  const message =
    typeof src.message === "string" && src.message.trim().length > 0
      ? src.message.trim()
      : stage === "intake"
        ? "Tell me who you're shopping for and the occasion, and I'll curate ideas fast."
        : stage === "explore"
          ? "Here are a few different vibes to spark ideas — tap what feels closest."
          : stage === "narrow"
            ? "Here are my closest picks based on what you liked."
            : stage === "bundle"
              ? "Great choice! Here's a complete gift set ready to go."
              : "Here's what you need to know.";

  const nudges = Array.isArray(src.nudges)
    ? src.nudges.map((x: any) => String(x || "").trim()).filter(Boolean).slice(0, 4)
    : [];
  const question = typeof src.question === "string" && src.question.trim() ? src.question.trim() : null;

  const lanes: LaneOutput[] = [];
  const picks: PickOutput[] = [];
  let stretchPick: StretchPickOutput | null = null;
  let bundle: Bundle | null = null;

  if (stage === "explore") {
    const rawLanes = Array.isArray(src.lanes) ? src.lanes : [];
    const seenVibes = new Set<string>();
    const laneIdSetByVibe = new Map<string, Set<string>>();
    for (const lc of candidates.lanes) {
      laneIdSetByVibe.set(lc.vibe, new Set(lc.items.map((x) => x.product_id)));
    }
    for (const rl of rawLanes) {
      if (lanes.length >= 4) break;
      const vibe = String(rl?.vibe || "").toLowerCase();
      if (!vibe || seenVibes.has(vibe)) continue;
      const rawIds = Array.isArray(rl?.product_ids) ? rl.product_ids.map(String) : [];
      const cleanIds: string[] = [];
      for (const id of rawIds) {
        if (cleanIds.length >= 3) break;
        if (!allowed.has(id)) {
          issues.push(`dropped_lane_id:${id}`);
          continue;
        }
        if (!cleanIds.includes(id)) cleanIds.push(id);
      }
      if (cleanIds.length < 2) {
        const pool = candidates.lanes.find((l) => l.vibe === vibe)?.items || [];
        for (const it of pool) {
          if (cleanIds.length >= 2) break;
          if (!cleanIds.includes(it.product_id)) {
            cleanIds.push(it.product_id);
            issues.push(`backfilled_lane_id:${vibe}:${it.product_id}`);
          }
        }
      }
      if (cleanIds.length >= 1) {
        seenVibes.add(vibe);
        lanes.push({
          vibe,
          title: typeof rl?.title === "string" && rl.title.trim() ? rl.title.trim() : VIBE_LABELS[vibe as Vibe] || vibe,
          why: typeof rl?.why === "string" && rl.why.trim() ? rl.why.trim() : "A distinct direction from this store.",
          product_ids: cleanIds,
        });
      }
    }
    // Backfill lanes up to min(3, available)
    const minLanes = Math.min(3, candidates.lanes.length);
    for (const lc of candidates.lanes) {
      if (lanes.length >= minLanes) break;
      if (seenVibes.has(lc.vibe)) continue;
      seenVibes.add(lc.vibe);
      lanes.push({
        vibe: lc.vibe,
        title: lc.title,
        why: "A great style direction to explore.",
        product_ids: lc.items.slice(0, 3).map((x) => x.product_id),
      });
      issues.push(`backfilled_lane:${lc.vibe}`);
    }
  } else if (stage === "narrow") {
    const inBudgetAllowed = new Set(candidates.picks.map((p) => p.product_id));
    const stretchAllowed = new Set(candidates.stretch.map((p) => p.product_id));
    const rawPicks = Array.isArray(src.picks) ? src.picks : [];
    const seen = new Set<string>();
    for (const rp of rawPicks) {
      if (picks.length >= 3) break;
      const pid = String(rp?.product_id || "").trim();
      if (!pid || seen.has(pid)) continue;
      if (!inBudgetAllowed.has(pid)) {
        issues.push(`dropped_pick_id:${pid}`);
        continue;
      }
      seen.add(pid);
      const c = byId[pid];
      // Variant suggestion must reference a real option/value on this product
      let vs: VariantSuggestion | null = null;
      if (rp?.variant_suggestion && typeof rp.variant_suggestion === "object") {
        const optName = String(rp.variant_suggestion.option || "");
        const optVal = String(rp.variant_suggestion.value || "");
        const opt = (c.offer.options || []).find((o) => o.name === optName);
        if (opt && opt.values.includes(optVal)) {
          vs = {
            option: optName,
            value: optVal,
            reason: typeof rp.variant_suggestion.reason === "string" ? rp.variant_suggestion.reason.trim() : "",
          };
        } else if (optName || optVal) {
          issues.push(`dropped_variant:${pid}`);
        }
      }
      picks.push({
        product_id: pid,
        label: picks.length === 0 ? "best_match" : "alternative",
        why_it_fits: typeof rp?.why_it_fits === "string" && rp.why_it_fits.trim() ? rp.why_it_fits.trim() : c.tags.gift_summary,
        personalization_note:
          typeof rp?.personalization_note === "string" && rp.personalization_note.trim()
            ? rp.personalization_note.trim()
            : personalizationNoteFor(c),
        variant_suggestion: vs,
      });
    }
    if (picks.length === 0 && candidates.picks.length > 0) {
      for (const c of candidates.picks.slice(0, 3)) {
        picks.push({
          product_id: c.product_id,
          label: picks.length === 0 ? "best_match" : "alternative",
          why_it_fits: c.tags.gift_summary || "Top match for your brief.",
          personalization_note: personalizationNoteFor(c),
          variant_suggestion: suggestVariant(c.offer, brief),
        });
        issues.push(`backfilled_pick:${c.product_id}`);
      }
    }
    // Validate optional stretch pick (cap strictly <= 1.25 * budget_max)
    if (src.stretch_pick && typeof src.stretch_pick === "object" && typeof brief.budget_max === "number") {
      const spid = String(src.stretch_pick.product_id || "").trim();
      const sc = byId[spid];
      const maxStretch = Math.round(brief.budget_max * 1.25);
      if (spid && stretchAllowed.has(spid) && sc && sc.price_min <= maxStretch) {
        stretchPick = {
          product_id: spid,
          why_it_fits:
            typeof src.stretch_pick.why_it_fits === "string" && src.stretch_pick.why_it_fits.trim()
              ? src.stretch_pick.why_it_fits.trim()
              : sc.tags.gift_summary,
          extra_cost: Math.max(0, Math.round(sc.price_min - brief.budget_max)),
        };
      } else if (spid) {
        issues.push(`dropped_stretch_id:${spid}`);
      }
    }
  } else if (stage === "bundle" && candidates.hero) {
    const hero = candidates.hero;
    const addonAllowed = new Set(candidates.addons.map((a) => a.product_id));
    const rawB = src.bundle && typeof src.bundle === "object" ? src.bundle : {};
    if (rawB.hero_product_id && String(rawB.hero_product_id) !== hero.product_id) {
      issues.push(`hero_corrected:${rawB.hero_product_id}->${hero.product_id}`);
    }
    const addons: BundleAddon[] = [];
    const seen = new Set<string>();
    for (const ra of Array.isArray(rawB.addons) ? rawB.addons : []) {
      if (addons.length >= 2) break;
      const aid = String(ra?.product_id || "").trim();
      if (!aid || seen.has(aid)) continue;
      if (!addonAllowed.has(aid)) {
        issues.push(`dropped_addon_id:${aid}`);
        continue;
      }
      seen.add(aid);
      addons.push({
        product_id: aid,
        why: typeof ra?.why === "string" && ra.why.trim() ? ra.why.trim() : "Complements your main gift nicely.",
      });
    }
    const total = hero.price_min + addons.reduce((acc, a) => acc + (byId[a.product_id]?.price_min || 0), 0);
    const checklist =
      Array.isArray(rawB.personalization_checklist) && rawB.personalization_checklist.length > 0
        ? rawB.personalization_checklist.map((x: any) => String(x)).filter(Boolean).slice(0, 4)
        : buildChecklistFor(hero, candidates.delivery);
    const heroEta = productEtaDays(hero.tags, candidates.delivery);
    const deliveryNote =
      typeof rawB.delivery_note === "string" && rawB.delivery_note.trim()
        ? rawB.delivery_note.trim()
        : heroEta.standard !== null
          ? `Estimated delivery to ${candidates.delivery!.pincode} in ~${heroEta.standard} days${heroEta.express !== null ? ` (~${heroEta.express} with express)` : ""}.`
          : `Estimated delivery in ~${hero.tags.lead_days} days from order confirmation.`;

    bundle = {
      hero_product_id: hero.product_id,
      addons,
      personalization_checklist: checklist,
      delivery_note: deliveryNote,
      total_price: Math.round(total),
    };
  }

  return {
    turn: {
      stage: outStage,
      message,
      brief,
      lanes,
      picks,
      stretch_pick: stretchPick,
      bundle,
      question,
      nudges,
    },
    issues,
  };
}

// --- State transition ---

export function applyTurn(state: SessionState, event: ShopperEvent, turn: GiftTurn, tagsById?: Record<string, GiftTags>): SessionState {
  const mergedBrief = mergeBriefPreferDefined(mergeEventIntoBrief(state, event, tagsById), turn.brief);
  // Ensure list fields stay unioned from explicit event reactions
  if (event.lane_vibe && !mergedBrief.vibes_liked.includes(event.lane_vibe)) {
    mergedBrief.vibes_liked.push(event.lane_vibe);
  }
  const liked = uniqStr([...state.liked, ...(event.liked || [])]);
  const rejected = uniqStr([...state.rejected, ...(event.rejected || [])]).filter((id) => !liked.includes(id));

  const nextRound = turn.stage === "explore" || turn.stage === "narrow" ? state.round + 1 : state.round;
  const shown = state.shown.slice();
  if (turn.stage === "explore") {
    for (const lane of turn.lanes) {
      for (const id of lane.product_ids) shown.push({ id, vibe: lane.vibe, round: nextRound });
    }
  } else if (turn.stage === "narrow") {
    for (const p of turn.picks) shown.push({ id: p.product_id, vibe: "pick", round: nextRound });
    if (turn.stretch_pick) shown.push({ id: turn.stretch_pick.product_id, vibe: "stretch", round: nextRound });
  }

  const chosen_id =
    turn.stage === "bundle" ? turn.bundle?.hero_product_id || event.product_id || state.chosen_id : state.chosen_id;

  const summaryLine = `R${nextRound} ${turn.stage}: ${turn.message.slice(0, 80)}`;
  const history_summary = [...state.history_summary.slice(-5), summaryLine];

  return {
    round: nextRound,
    stage: turn.stage,
    brief: mergedBrief,
    shown,
    liked,
    rejected,
    chosen_id,
    bundle: turn.stage === "bundle" ? turn.bundle : state.bundle,
    history_summary,
  };
}

// --- Deterministic fallback turn (used if LLM upstream is unreachable) ---

export function engineFallbackTurn(
  meta: GiftStoreMeta,
  profile: StoreProfile,
  state: SessionState,
  event: ShopperEvent,
  candidates: CandidateSet
): GiftTurn {
  const brief = mergeEventIntoBrief(state, event);
  const sym = meta.currency_symbol;
  const stage = candidates.stage;
  const who = brief.recipient || "them";
  const occ = brief.occasion ? brief.occasion.replace(/_/g, " ") : "the occasion";

  if (stage === "intake") {
    return {
      stage: "intake",
      message: `I'd love to help you build a great ${meta.name} gift! Who is it for and what's the occasion?`,
      brief,
      lanes: [],
      picks: [],
      stretch_pick: null,
      bundle: null,
      question: "Who are you gifting, and what's the occasion?",
      nudges: ["Wife · Anniversary", "Friend · Birthday", "Sister · Rakhi", "Mom · Birthday"],
    };
  }

  if (stage === "answer") {
    const doc = candidates.docs[0];
    const msg = doc
      ? `${trimText(doc.content, 240)}`
      : `Most ${meta.name} orders ship according to ${profile.lead_time_note || "standard store timelines"}.`;
    return {
      stage: "answer",
      message: msg,
      brief,
      lanes: [],
      picks: [],
      stretch_pick: null,
      bundle: null,
      question: "Want to jump back into your gift picks?",
      nudges: ["Back to gift picks", "Need it sooner", "More personalized"],
    };
  }

  if (stage === "explore") {
    const lanes: LaneOutput[] = candidates.lanes.slice(0, 4).map((l) => ({
      vibe: l.vibe,
      title: l.title,
      why: `Explore our ${l.title.toLowerCase()} picks for ${who}.`,
      product_ids: l.items.slice(0, 3).map((x) => x.product_id),
    }));
    return {
      stage: "explore",
      message: `Here are ${lanes.length} distinct ${meta.name} directions for ${who}'s ${occ} — tap a vibe or react to any item.`,
      brief,
      lanes,
      picks: [],
      stretch_pick: null,
      bundle: null,
      question: "Any of these vibes feel right, or a different direction?",
      nudges: [
        "More personalized",
        brief.budget_max ? `Under ${sym}${Math.round(brief.budget_max * 0.75)}` : "Budget-friendly",
        "Need it by Friday",
        "No mugs",
      ],
    };
  }

  if (stage === "narrow") {
    const picks: PickOutput[] = candidates.picks.slice(0, 3).map((c, i) => ({
      product_id: c.product_id,
      label: i === 0 ? "best_match" : "alternative",
      why_it_fits: `${c.tags.gift_summary} — strong ${occ} pick for ${who}.`,
      personalization_note: personalizationNoteFor(c),
      variant_suggestion: suggestVariant(c.offer, brief),
    }));
    let stretchPick: StretchPickOutput | null = null;
    if (candidates.stretch.length > 0 && typeof brief.budget_max === "number") {
      const topS = candidates.stretch[0];
      const thirdScore = candidates.picks[2]?.score ?? 0;
      if (brief.budget_flexible || topS.score >= thirdScore || picks.length < 3) {
        stretchPick = {
          product_id: topS.product_id,
          why_it_fits: `A step-up option: ${topS.tags.gift_summary}.`,
          extra_cost: Math.max(0, Math.round(topS.price_min - brief.budget_max)),
        };
      }
    }
    const msg =
      picks.length > 0
        ? `Narrowed down to ${picks.length} strong ${meta.name} picks for ${who}'s ${occ}${brief.budget_max ? ` within ${sym}${brief.budget_max}` : ""}.`
        : `Nothing strictly fits within ${sym}${brief.budget_max || 0} right now — check the closest stretch option or widen your budget.`;
    return {
      stage: "narrow",
      message: msg,
      brief,
      lanes: [],
      picks,
      stretch_pick: stretchPick,
      bundle: null,
      question: "Love one of these, or should I steer it another way?",
      nudges: ["Less cute, more classy", "More personalized", "Cheaper", "Stretch a bit"],
    };
  }

  // Bundle
  const hero = candidates.hero;
  const addons: BundleAddon[] = hero
    ? candidates.addons.slice(0, 2).map((a) => ({
        product_id: a.product_id,
        why: `Pairs naturally with your ${hero.kind.replace(/_/g, " ")}.`,
      }))
    : [];
  const total = hero
    ? hero.price_min + addons.reduce((acc, a) => acc + (candidates.by_id[a.product_id]?.price_min || 0), 0)
    : 0;
  return {
    stage: "bundle",
    message: hero
      ? `Awesome pick! Here's your complete ${meta.name} gift set for ${who}'s ${occ}.`
      : "Let's pick a hero item to complete your gift set.",
    brief,
    lanes: [],
    picks: [],
    stretch_pick: null,
    bundle: hero
      ? {
          hero_product_id: hero.product_id,
          addons,
          personalization_checklist: buildChecklistFor(hero, candidates.delivery),
          delivery_note: `Estimated delivery in ~${hero.tags.lead_days} days. ${profile.lead_time_note || ""}`.trim(),
          total_price: Math.round(total),
        }
      : null,
    question: "Ready to check out, or want to swap an add-on?",
    nudges: ["Swap add-on", "Start over"],
  };
}

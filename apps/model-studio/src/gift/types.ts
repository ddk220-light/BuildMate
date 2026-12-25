// Shared client-side types & helpers for the Gift Builder UI and Studio gift tabs.
// Self-contained (no Node imports, no global CSS class dependencies).

export interface GiftStoreMetaLight {
  name: string;
  currency_symbol: string;
  accent: string;
}

export interface GiftCtx {
  site_key?: string;
  bm_sid?: string;
  bm_vid?: string;
  page_url?: string;
  source?: string;
}

export interface GiftEventPayload {
  type: string;
  props?: Record<string, unknown>;
}

export interface GiftConfig {
  slug: string;
  name: string;
  domain: string;
  accent: string;
  tagline: string;
  currency: string;
  currency_symbol: string;
  recipients: string[];
  occasions: string[];
  vibes: { id: string; label: string }[];
  budget_chips: number[];
  budget_sweet_spot: { min: number; max: number } | null;
  supports_pincode: boolean;
  express_fee: number | null;
  cod_fee: number | null;
  signature_vibes: string[];
  default_model: string;
}

export interface DeliveryInfo {
  pincode: string;
  standard_days: number | null;
  express_days: number | null;
  cod_days: number | null;
}

export interface EtaResponse {
  pincode: string;
  supported: boolean;
  found: boolean;
  delivery: DeliveryInfo | null;
  express_fee?: number | null;
  personalized_extra_days?: number;
}

export interface HydratedProduct {
  product_id: string;
  title: string;
  url: string;
  image_url: string | null;
  price_min: number;
  price_max: number;
  currency: string;
  currency_symbol: string;
  available: boolean;
  personalization: string;
  vibes: string[];
  kind: string;
  options: { name: string; values: string[] }[];
  eta_days: { standard: number | null; express: number | null } | null;
  checkout_url?: string | null;
}

export type GiftStage = "intake" | "explore" | "narrow" | "bundle" | "answer";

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

export interface SessionState {
  round: number;
  stage: GiftStage;
  brief: Brief;
  shown: { id: string; vibe: string; round: number }[];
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

export interface GiftTurnResponse {
  turn: GiftTurn;
  products: Record<string, HydratedProduct>;
  state: SessionState;
  delivery: DeliveryInfo | null;
  bundle_checkout_url: string | null;
  meta: {
    stage: GiftStage;
    round: number;
    issues: string[];
    usage: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
    latency_ms: number;
    model: string;
    requested_model: string;
    fallback: boolean;
    fallback_reason: string | null;
    candidate_count: number;
  };
}

export interface GoldenTurnRecord {
  event: ShopperEvent;
  stage: GiftStage;
  candidates_ids?: string[];
  turn: GiftTurn;
  applied_swaps?: Record<string, string>;
  edit?: { author?: string; updated_at?: string };
}

export interface GoldenSessionSummary {
  id: string;
  outcome_round: number | "special";
  category: string;
  approved: boolean;
  is_edited: boolean;
  is_custom: boolean;
  duplicated_from: string | null;
  recipient: string | null;
  occasion: string | null;
  budget: { min?: number; max?: number } | null;
  pincode: string | null;
  turns_count: number;
  stages: GiftStage[];
  opening: string | null;
  hero_product_id: string | null;
  seed?: number | null;
}

export interface GoldenSessionDetail {
  id: string;
  outcome_round: number | "special";
  category: string;
  approved: boolean;
  is_edited?: boolean;
  is_custom?: boolean;
  duplicated_from?: string;
  hidden_brief?: Record<string, any>;
  seed?: number;
  turns: GoldenTurnRecord[];
}

export interface GiftEvalMetrics {
  label: string;
  sessions: number;
  turns: number;
  valid_json_pct: number;
  schema_ok_pct: number;
  id_grounding_pct: number;
  grounded_ids?: string;
  budget_ok_pct: number;
  lane_diversity_pct: number;
  reaction_adherence_pct: number;
  bundle_valid_pct?: number;
  store_alignment_pct: number;
  brief_accuracy_pct?: number;
  repair_rate_pct: number;
  success_at_3_pct: number;
  abandon_rate_pct: number;
  avg_rounds_to_pick: number;
  outcome_rounds?: Record<string, number>;
  avg_tokens_per_session: number;
  avg_latency_ms_per_session: number;
}

export interface GiftEvalReplaySide {
  success_at_3: boolean;
  chosen_utility: number;
  rounds_to_pick: number | null;
  abandoned: boolean;
  transcript: {
    stage: GiftStage;
    event: ShopperEvent;
    raw_valid_json: boolean;
    issues: string[];
    message: string;
    question: string | null;
    lanes: LaneOutput[];
    picks: PickOutput[];
    stretch_pick: StretchPickOutput | null;
    bundle: Bundle | null;
  }[];
}

export interface GiftEvalReplay {
  id: string;
  seed?: number;
  hidden_brief: Record<string, any>;
  base: GiftEvalReplaySide;
  candidate: GiftEvalReplaySide;
  judge: {
    base_score: number;
    candidate_score: number;
    winner: "candidate" | "base" | "tie";
    rationale: string;
    base_breakdown?: Record<string, number>;
    candidate_breakdown?: Record<string, number>;
  } | null;
}

export interface GiftEvalReport {
  store: string;
  base_model: string;
  candidate_model: string;
  evaluated_at: string;
  base_metrics: GiftEvalMetrics;
  candidate_metrics: GiftEvalMetrics;
  judge_summary: {
    judge_model: string;
    judged_sessions: number;
    candidate_wins: number;
    base_wins: number;
    ties: number;
    win_rate_pct: number;
    non_loss_rate_pct: number;
    avg_base_score: number;
    avg_candidate_score: number;
    wall_seconds: number;
  } | null;
  replays: GiftEvalReplay[];
}

export const GIFT_STORE_SLUGS = ["zocivoci", "lemonade", "confetti"] as const;

export function isGiftSlug(slug: string | undefined | null): boolean {
  return Boolean(slug && (GIFT_STORE_SLUGS as readonly string[]).includes(slug));
}

export function fmtMoney(sym: string, min: number, max?: number): string {
  const fmt = (n: number) =>
    sym === "£"
      ? `£${Number(n || 0).toFixed(2)}`
      : `${sym}${Math.round(Number(n || 0)).toLocaleString("en-IN")}`;
  const a = fmt(min);
  if (typeof max === "number" && Math.round(max) > Math.round(min)) {
    return `${a}–${fmt(max)}`;
  }
  return a;
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = String(hex || "").replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  if (!/^[0-9a-f]{6}$/i.test(full)) {
    return `rgba(28, 25, 23, ${alpha})`;
  }
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function withUtm(url: string, source = "buildmate"): string {
  if (!url) return "#";
  try {
    const u = new URL(url);
    if (!u.searchParams.has("utm_source")) {
      u.searchParams.set("utm_source", source);
    }
    return u.toString();
  } catch {
    return url.includes("?") ? `${url}&utm_source=${source}` : `${url}?utm_source=${source}`;
  }
}

export function mergeCartUrls(urls: (string | null | undefined)[]): string | null {
  const parts: string[] = [];
  let origin: string | null = null;
  let query = "";
  for (const u of urls) {
    if (!u) continue;
    try {
      const parsed = new URL(u);
      const m = parsed.pathname.match(/^\/cart\/([\d:,]+)$/);
      if (!m) return null;
      if (origin && origin !== parsed.origin) return null;
      origin = parsed.origin;
      if (!query) query = parsed.search;
      parts.push(...m[1].split(",").filter(Boolean));
    } catch {
      return null;
    }
  }
  if (!origin || parts.length === 0) return null;
  return `${origin}/cart/${parts.join(",")}${query}`;
}

export function humanize(s: string | null | undefined): string {
  if (!s) return "";
  return String(s)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function personalizationLabel(p: string | undefined): string | null {
  if (p === "photo_text") return "Photo + Text";
  if (p === "photo") return "Photo";
  if (p === "text") return "Custom Text";
  if (p === "none") return "Ready to Gift";
  return null;
}

export function joinApiUrl(apiBase: string, path: string): string {
  const base = (apiBase || "/api").replace(/\/+$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}

export const RECIPIENT_LABELS: Record<string, string> = {
  wife: "Wife",
  husband: "Husband",
  girlfriend: "Girlfriend",
  boyfriend: "Boyfriend",
  mom: "Mom",
  dad: "Dad",
  sister: "Sister",
  brother: "Brother",
  friend: "Friend",
  colleague: "Colleague",
  kid: "Kid",
  grandparent: "Grandparent",
  couple: "Couple",
  teacher: "Teacher",
  self: "Myself",
};

export const OCCASION_LABELS: Record<string, string> = {
  birthday: "Birthday",
  anniversary: "Anniversary",
  wedding: "Wedding",
  rakhi: "Rakhi",
  valentines: "Valentine's",
  housewarming: "Housewarming",
  diwali: "Diwali",
  mothers_day: "Mother's Day",
  fathers_day: "Father's Day",
  farewell: "Farewell",
  graduation: "Graduation",
  baby: "New Baby",
  just_because: "Just Because",
  corporate: "Corporate",
};

// Commerce-Core stable contracts (C1–C5).
// RULE: nothing in this file may name a specific vertical, store, product category or locale.
// Expansion = new tools / skill packs / store manifests / locale packs / adapters — never edits here.

export const CONTRACT_VERSION = "1.0.0";

// ---------------------------------------------------------------------------
// Shared primitives
// ---------------------------------------------------------------------------

export type JsonValue = string | number | boolean | null | JsonValue[] | { [k: string]: JsonValue };
export type Json = { [k: string]: JsonValue };

/** Normalized product as ingested from a store catalog (store-agnostic). */
export interface Offer {
  product_id: string;
  title: string;
  url?: string;
  vendor?: string;
  currency: string;
  price_min: number;
  price_max: number;
  available: boolean;
  options: { name: string; values: string[] }[];
  tags: string[];
  image_url?: string | null;
  description_text?: string;
}

/** Attributes extracted at onboarding time (keys defined by skill packs' extract specs + universal keys). */
export type ProductSpecs = { [attr: string]: JsonValue };

/** Universal spec keys every normalizer emits (others come from skill packs). */
export interface UniversalSpecs {
  summary?: string;
  role?: "primary" | "accessory" | "consumable" | "addon" | "kit";
  pack_qty?: number;
  prep_days?: number;
  export_flags?: string[];
}

/** Atomic policy chunk (<= ~400 chars) produced at onboarding. */
export interface PolicyChunk {
  id: string;
  topic: string;
  text: string;
  source?: string;
}

// ---------------------------------------------------------------------------
// C1 — Tool protocol
// ---------------------------------------------------------------------------

export interface JsonSchemaProp {
  type: "string" | "number" | "integer" | "boolean" | "array" | "object";
  description?: string;
  enum?: string[];
  items?: JsonSchemaProp;
  properties?: { [k: string]: JsonSchemaProp };
  required?: string[];
}

export interface ToolDeclaration {
  name: string;
  description: string;
  version: string;
  /** Which skill packs this tool belongs to; "universal" = always declared. */
  skill_tags: string[];
  parameters: { type: "object"; properties: { [k: string]: JsonSchemaProp }; required?: string[] };
}

export type WarningSeverity = "critical" | "advisory";

export interface ToolWarning {
  severity: WarningSeverity;
  code: string;
  message: string;
  /** Catalog product ids that would resolve this warning (may be empty if the store does not sell a fix). */
  fix_candidates?: string[];
  /** Product ids this warning is about (empty = applies to the whole selection). */
  about?: string[];
}

/** The ONE result envelope every tool returns. */
export interface ToolResult {
  ok: boolean;
  data: Json;
  warnings: ToolWarning[];
  truncated?: boolean;
  error?: string;
}

/** Read-only context handed to every tool execution. */
export interface ToolContext {
  store: LoadedStore;
  session: SessionState;
  locale: LocalePack;
}

export interface Tool {
  declaration: ToolDeclaration;
  run: (args: Json, ctx: ToolContext) => ToolResult | Promise<ToolResult>;
}

// ---------------------------------------------------------------------------
// C2 — UI response protocol (vertical-agnostic blocks)
// ---------------------------------------------------------------------------

export interface ProductItem {
  id: string;
  reason: string;
  label?: "best" | "alternative" | "upgrade" | "addon" | "required" | "optional";
  qty?: number;
  variant?: { option: string; value: string } | null;
}

export interface TurnCheck {
  asked: string;
  matched: string;
  missing: string;
  path: 1 | 2 | 3;
}

export type UiBlock =
  | { type: "say"; text: string }
  | { type: "ask"; question: string; chips: string[] }
  | { type: "products"; items: ProductItem[] }
  | { type: "explore"; groups: { title: string; why: string; ids: string[] }[] }
  | { type: "compare"; ids: string[]; rows: { attribute: string; values: { [id: string]: string } }[]; verdict: string }
  | { type: "kit"; required: ProductItem[]; optional: ProductItem[]; notes: string[] }
  | { type: "answer"; text: string; cites: string[] }
  | { type: "handoff"; mode: "human_chat" | "followup_log" | "direct_contact"; summary: string; ask_contact?: boolean; contact?: string };

export const BLOCK_TYPES = ["say", "ask", "products", "explore", "compare", "kit", "answer", "handoff"] as const;

export interface StatePatch {
  goal?: string | null;
  slots?: { [k: string]: JsonValue };
  add_constraints?: Constraint[];
  remove_constraints?: string[];
  owned?: string[];
  reply_language?: string;
}

export interface AgentResponse {
  check?: TurnCheck;
  blocks: UiBlock[];
  state_patch?: StatePatch;
}

// ---------------------------------------------------------------------------
// C3 — Session state (generic)
// ---------------------------------------------------------------------------

export type ConstraintType = "budget" | "exclude" | "require" | "deadline" | "compat" | "destination";

export interface Constraint {
  type: ConstraintType;
  /** budget: {max, min?, stretch_pct?}; exclude/require: {keyword|attr, value?}; deadline: {days}; destination: {country, postal_code?} */
  value: Json;
  note?: string;
}

export interface SessionState {
  goal: string | null;
  slots: { [k: string]: JsonValue };
  constraints: Constraint[];
  owned: string[];
  shown: string[];
  liked: string[];
  rejected: string[];
  locale: string;
  reply_language: string | null;
  turn: number;
  /** Product ids surfaced by tools in this session (grounding whitelist). */
  known_ids: string[];
  history: { role: "user" | "assistant"; text: string }[];
}

// ---------------------------------------------------------------------------
// C4 — Skill pack
// ---------------------------------------------------------------------------

export interface SlotDef {
  name: string;
  type: "string" | "number" | "boolean" | "string[]";
  description: string;
}

export interface ExtractAttr {
  name: string;
  type: "string" | "number" | "boolean" | "string[]";
  description: string;
  enum?: string[];
}

export interface SkillManifest {
  name: string;
  version: string;
  description: string;
  /** 0..1 guidance weights: taste/personal fit, spec tradeoffs, compatibility/completeness. */
  mode_weights: { taste: number; tradeoff: number; compatibility: number };
  slots: SlotDef[];
  tools: string[];
  blocks: string[];
  verifiers: string[];
  extract: ExtractAttr[];
  adapter?: string | null;
}

export interface SkillPack {
  manifest: SkillManifest;
  playbook: string;
  tools: Tool[];
  verifiers: Verifier[];
}

// ---------------------------------------------------------------------------
// C5 — Store manifest + locale pack
// ---------------------------------------------------------------------------

export interface FulfillmentConfig {
  ship_from_country: string;
  domestic: {
    standard_days: number;
    express_days?: number | null;
    express_fee?: number | null;
    shipping_fee?: number;
    free_shipping_over?: number | null;
  };
  cod?: { enabled: boolean; fee?: number; max_cart?: number | null; excluded_keywords?: string[] } | null;
  international?: { allowed: boolean; countries?: string[]; blocked_flags?: string[]; days?: number | null; note?: string } | null;
  /** Optional postal-code ETA table file (relative to store dir): { code: [express_days|null, standard_days|null, cod_days|null] } */
  postal_table?: string | null;
  same_day?: { cities: string[]; fee?: number | null; cutoff?: string | null; label?: string | null } | null;
}

export interface VoiceProfile {
  persona: string;
  warmth: "high" | "balanced" | "minimal";
  conciseness: "brief" | "balanced";
  upsell_posture: "none" | "helpful_only" | "proactive";
}

export type UnmetPolicyMode = "escalate_human" | "capture_followup_log" | "direct_contact_exception" | "polite_online_only";

export interface UnmetRequestPolicy {
  mode: UnmetPolicyMode;
  contact?: { channel?: string; address?: string; note?: string } | null;
}

export interface WarrantyTierRule {
  id: string;
  label: string;
  match_keywords: string[];
  duration_days: number;
  coverage_label: string;
  covers_defects: boolean;
  covers_wear_and_tear?: boolean;
}

export interface DependencyRule {
  id: string;
  when_spec?: { [k: string]: string | number | boolean };
  when_title_keywords?: string[];
  requires_any_keywords: string[];
  requires_label: string;
}

/** Layer 3 declarative per-store rules (compiled at onboarding, zero core edits). */
export interface StoreRules {
  return_window_days?: number | null;
  return_notes?: string;
  faulty_item_instructions?: string;
  warranty_tiers?: WarrantyTierRule[];
  dependency_rules?: DependencyRule[];
  search_synonyms?: { [term: string]: string[] };
  accessory_title_keywords?: string[];
}

export interface StoreManifest {
  slug: string;
  name: string;
  domain: string;
  locale: string;
  currency: string;
  currency_symbol: string;
  tagline: string;
  brand_voice: string;
  voice_profile?: VoiceProfile | null;
  unmet_request_policy?: UnmetRequestPolicy | null;
  owner_notes?: string;
  skills: string[];
  mode_weights: { taste: number; tradeoff: number; compatibility: number };
  data: { offers: string; specs: string; policies: string; rules?: string };
  fulfillment: FulfillmentConfig;
  adapter?: string | null;
}

export interface LoadedStore {
  manifest: StoreManifest;
  offers: Offer[];
  offersById: Map<string, Offer>;
  specs: { [product_id: string]: ProductSpecs };
  policies: PolicyChunk[];
  postalTable: { [code: string]: [number | null, number | null, number | null] } | null;
  rules?: StoreRules | null;
}

export interface LocalePack {
  code: string;
  country: string;
  currency: string;
  currency_symbol: string;
  tax_display: "pre_tax" | "vat_included" | "gst_included";
  units: "metric" | "imperial";
  statutory_returns_days: number | null;
  register: string;
  default_reply_language: string;
}

// ---------------------------------------------------------------------------
// Verifiers
// ---------------------------------------------------------------------------

export interface VerifierIssue {
  code: string;
  severity: "error" | "warning";
  message: string;
  /** JSON-pointer-ish path to offending block/item, e.g. "blocks[2].items[0]". */
  path?: string;
  /** Catalog ids that would fix the issue (deterministic repair may add the first one). */
  fix_ids?: string[];
}

export interface VerifierContext {
  store: LoadedStore;
  session: SessionState;
  locale: LocalePack;
  /** All tool results returned during this turn (for cross-checks). */
  toolResults: { name: string; args: Json; result: ToolResult }[];
  runTool: (name: string, args: Json) => Promise<ToolResult>;
}

export interface Verifier {
  id: string;
  check: (resp: AgentResponse, ctx: VerifierContext) => VerifierIssue[] | Promise<VerifierIssue[]>;
}

// ---------------------------------------------------------------------------
// LLM adapter (model-agnostic, OpenAI-style chat with tools)
// ---------------------------------------------------------------------------

export interface ChatToolCall {
  id: string;
  name: string;
  arguments: Json;
}

export type ChatContentPart = { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } };

export type ChatMessage =
  | { role: "system"; content: string }
  | { role: "user"; content: string | ChatContentPart[] }
  | { role: "assistant"; content: string; tool_calls?: ChatToolCall[] }
  | { role: "tool"; tool_call_id: string; name: string; content: string };

export interface ChatRequest {
  messages: ChatMessage[];
  tools: ToolDeclaration[];
  tool_choice?: "auto" | "none";
  max_tokens?: number;
  temperature?: number;
}

export interface ChatReply {
  content: string;
  tool_calls: ChatToolCall[];
  usage: { prompt_tokens: number; completion_tokens: number };
  latency_ms: number;
  raw?: string;
}

export interface LlmClient {
  label: string;
  chat: (req: ChatRequest) => Promise<ChatReply>;
}

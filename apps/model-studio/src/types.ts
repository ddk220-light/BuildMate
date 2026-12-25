export interface StoreSummary {
  slug: string;
  name: string;
  domain: string;
  vertical: "gifts" | "electronics";
  currency: string;
  currency_symbol: string;
  accent: string;
  tagline: string;
  adapter_name: string;
  clean_offers_count: number;
  in_stock_count: number;
  knowledge_docs_count: number;
  golden_count: number;
  dataset_count: number;
  promoted_model: string;
  pending_requests: number;
  price_range: { min: number; max: number };
  by_product_kind: Record<string, number>;
  eval_headline: {
    base_schema_pct: number;
    candidate_schema_pct: number;
    base_action_pct: number;
    candidate_action_pct: number;
    judge_win_rate_pct: number | null;
    judge_non_loss_pct: number | null;
  } | null;
}

export interface Offer {
  product_id: string;
  title: string;
  url: string;
  price_min: number;
  price_max: number;
  currency: string;
  available: boolean;
  variant_count: number;
  image_url: string | null;
  description_text: string;
  options: { name: string; values: string[] }[];
  enriched: Record<string, any>;
  is_edited?: boolean;
  edit_meta?: any;
}

export interface KnowledgeDoc {
  id: string;
  topic: string;
  source: string;
  source_url?: string;
  filename?: string | null;
  content: string;
  author?: string;
  created_at?: string;
  is_custom?: boolean;
  is_override?: boolean;
}

export interface ActivityEntry {
  id: string;
  ts: string;
  type: string;
  summary: string;
  actor: string;
}

export interface ModelChatStats {
  chats: number;
  turns: number;
  prompt_tokens: number;
  completion_tokens: number;
  last_chat_at: string | null;
}

export interface ChatStats extends ModelChatStats {
  by_model: Record<string, ModelChatStats>;
}

export interface TrainingRun {
  id: string;
  model: string;
  status: string;
  created_at: string | null;
  completed_at: string | null;
  final_loss?: number | null;
  train_examples?: number | null;
  train_seconds?: number | null;
  epochs?: number | null;
  lora_r?: number | null;
  peak_vram_gb?: number | null;
  judge_win_rate_pct?: number | null;
  requested_by?: string;
  note?: string;
  changes_summary?: Record<string, number> | null;
  source: "eval_report" | "training_request";
}

export interface LinkedSource {
  id: string;
  url: string;
  kind: "google_doc" | "google_sheet" | "google_slides" | "drive_folder" | "web_link";
  title: string;
  status: "synced" | "error" | "needs_api_key";
  error?: string | null;
  doc_ids: string[];
  catalog_like?: boolean;
  last_synced_at: string | null;
}

export interface CsvImportDiff {
  product_id: string;
  field: string;
  old: string;
  new: string;
}

export interface CsvImportResult {
  ok?: boolean;
  dry_run: boolean;
  matched: number;
  changed: number;
  unknown_ids: string[];
  unknown_count?: number;
  errors: string[];
  preview: CsvImportDiff[];
}

export interface OverviewResponse {
  meta: Record<string, any>;
  state_enabled: boolean;
  counts: {
    catalog: number;
    in_stock: number;
    product_kinds: number;
    product_edits: number;
    docs: number;
    crawled_docs: number;
    custom_docs: number;
    linked_sources: number;
    golden: number;
    golden_edited: number;
    dataset_total: number;
    dataset_train: number;
    dataset_eval: number;
    dataset_edited: number;
    edits_made: number;
  };
  activity: ActivityEntry[];
  chat_stats: ChatStats;
  training_runs: TrainingRun[];
  promoted_model: string;
  models_registry: { id: string; label: string; kind: string }[];
  training_requests: any[];
  eval_summary: {
    training?: Record<string, any>;
    trained_at?: string;
    candidate_model?: string;
    base_metrics?: Record<string, any>;
    candidate_metrics?: Record<string, any>;
    judge_summary?: Record<string, any> | null;
  } | null;
}

export interface GoldenItem {
  id: string;
  category: string;
  query: string;
  expected_action: string;
  expected_message: string;
  expected_recommendations: any[];
  notes?: string;
  is_custom?: boolean;
  is_edited?: boolean;
}

export interface DatasetRow {
  id: string;
  split: "train" | "eval";
  category: string;
  query: string;
  budget_max: number | null;
  expected_action: string;
  expected_message: string;
  expected_recommendations: any[];
  is_edited?: boolean;
}

export interface EvalCaseSide {
  action: string;
  valid_json: boolean;
  full_schema: boolean;
  action_ok: boolean;
  grounded: string;
  budget_ok: boolean;
  raw_output: string;
  parsed_message: string;
}

export interface EvalCase {
  id: string;
  category: string;
  query: string;
  budget_max: number | null;
  expected_action: string;
  expected_message: string;
  base: EvalCaseSide;
  candidate: EvalCaseSide;
  judge: {
    base_score: number;
    candidate_score: number;
    winner: "candidate" | "base" | "tie";
    rationale: string;
    base_breakdown?: Record<string, number>;
    candidate_breakdown?: Record<string, number>;
  } | null;
}

export interface EvalReport {
  store: string;
  base_model: string;
  candidate_model: string;
  trained_at: string;
  training: {
    train_examples: number;
    epochs: number;
    lora_r: number;
    lr: number;
    final_loss: number;
    peak_vram_gb: number;
    train_seconds: number;
  };
  base_metrics: Record<string, any>;
  candidate_metrics: Record<string, any>;
  judge_summary: {
    judge_model: string;
    judged_cases: number;
    candidate_wins: number;
    base_wins: number;
    ties: number;
    win_rate_pct: number;
    non_loss_rate_pct: number;
    avg_base_score: number;
    avg_candidate_score: number;
    wall_seconds: number;
  } | null;
  cases: EvalCase[];
}

export interface ZociVariant {
  variant_id: string;
  sku: string | null;
  title: string;
  price: number;
  compare_at_price: number | null;
  available: boolean;
}

export interface ZociOption {
  name: string;
  values: string[];
}

export interface ZociGiftSignals {
  product_kind: string;
  requires_photo: boolean;
  photo_count_hints: number[];
  requires_text_or_engraving: boolean;
  dimensions_hint: string | null;
  lead_time_hint: string | null;
  occasions: string[];
}

export interface ZociOffer {
  retailer: string;
  vertical: string;
  product_id: string;
  handle: string;
  title: string;
  url: string;
  vendor: string;
  product_type: string;
  currency: string;
  price_min: number;
  price_max: number;
  available: boolean;
  variant_count: number;
  options: ZociOption[];
  variants: ZociVariant[];
  collections: string[];
  tags: string[];
  image_url: string | null;
  image_count: number;
  description_text: string;
  retrieved_at: string;
  vertical_signals: ZociGiftSignals;
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export type AdvisorAction = 'clarify' | 'recommend' | 'answer_policy' | 'no_match';

export interface ModelRecommendation {
  product_id: string;
  why_it_fits: string;
  customization_needed: string;
  variant_tip?: string | null;
}

export interface ModelAdvisorOutput {
  action: AdvisorAction;
  message: string;
  clarifying_question?: string | null;
  quick_replies?: string[];
  recommendations?: ModelRecommendation[];
}

export interface HydratedRecommendation {
  product_id: string;
  title: string;
  url: string;
  checkout_url?: string | null;
  image_url: string | null;
  currency: string;
  price_min: number;
  price_max: number;
  available: boolean;
  product_kind: string;
  options: ZociOption[];
  variant_count: number;
  why_it_fits: string;
  customization_needed: string;
  variant_tip: string | null;
}

export interface AdvisorChatResponse {
  action: AdvisorAction;
  message: string;
  clarifying_question: string | null;
  quick_replies: string[];
  recommendations: HydratedRecommendation[];
  meta: {
    model: string;
    latency_ms: number;
    candidate_count: number;
    retrieved_ids: string[];
    hallucinated_ids_dropped: string[];
    ucp_enriched: boolean;
    parsed_budget_max: number | null;
    parsed_kind: string | null;
    raw_valid_json: boolean;
  };
}

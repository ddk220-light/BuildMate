export interface WidgetConfig {
  slug: string;
  name: string;
  domain: string;
  vertical: "gifts" | "electronics";
  accent: string;
  currency: string;
  currency_symbol: string;
  tagline: string;
  mode: "gift" | "chat";
  launcher_label: string;
  greeting: string;
  starters: string[];
  privacy_notice: string;
  enabled?: boolean;
  rollout_pct?: number;
}

export interface WidgetCtx {
  site_key: string;
  bm_sid: string;
  bm_vid: string;
  page_url: string;
  referrer?: string;
  utm?: Record<string, string>;
  device?: string;
  source: "widget";
  consent: boolean;
  variant?: string;
}

/** Contract between public/widget.js (loader) and the lazily loaded app bundle. */
export interface MountApi {
  base: string;
  slug: string;
  cfg: WidgetConfig;
  position: "left" | "right";
  accent: string;
  font: string;
  track: (type: string, props?: Record<string, unknown>) => void;
  ctx: () => WidgetCtx;
  ids: () => { sid: string; vid: string };
  onClose: () => void;
}

export interface AppHandle {
  open: () => void;
  close: () => void;
}

export interface RecCard {
  product_id: string;
  title: string;
  url: string;
  checkout_url?: string | null;
  image_url: string | null;
  currency_symbol: string;
  price_min: number;
  price_max: number;
  available: boolean;
  why_it_fits: string;
  customization_or_spec_note: string;
  variant_tip: string | null;
}

export interface ChatResp {
  action: "clarify" | "recommend" | "answer_policy" | "no_match";
  message: string;
  clarifying_question: string | null;
  quick_replies: string[];
  recommendations: RecCard[];
}

declare global {
  interface Window {
    BuildMateDemo?: {
      addToCart?: (productId: string) => void;
      openProduct?: (productId: string) => void;
      checkout?: () => void;
    };
    __BuildMateApp?: { mount: (api: MountApi) => AppHandle };
  }
}

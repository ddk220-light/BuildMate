import { useEffect, useMemo, useRef, useState } from "react";
import { GiftProductCard } from "./GiftProductCard";
import type {
  Brief,
  DeliveryInfo,
  EtaResponse,
  GiftConfig,
  GiftCtx,
  GiftEventPayload,
  GiftStoreMetaLight,
  GiftTurn,
  GiftTurnResponse,
  HydratedProduct,
  SessionState,
  ShopperEvent,
} from "./types";
import {
  OCCASION_LABELS,
  RECIPIENT_LABELS,
  fmtMoney,
  hexToRgba,
  humanize,
  joinApiUrl,
  mergeCartUrls,
  personalizationLabel,
  withUtm,
} from "./types";

const DEFAULT_RECIPIENTS = [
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
];

const DEFAULT_OCCASIONS = [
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
];

const TIMELINE_OPTIONS: { label: string; days: number | null }[] = [
  { label: "Within 3 days", days: 3 },
  { label: "This week", days: 6 },
  { label: "1–2 weeks", days: 12 },
  { label: "No rush", days: null },
];

const PHOTO_AVOID_CHIPS: { key: string; label: string }[] = [
  { key: "has_photo", label: "I have a clear photo" },
  { key: "no_photo", label: "No good photo handy" },
  { key: "avoid_mug", label: "No mugs" },
  { key: "avoid_keychain", label: "No keychains" },
];

interface PersistedGiftSession {
  state: SessionState;
  turn: GiftTurn | null;
  products: Record<string, HydratedProduct>;
  delivery: DeliveryInfo | null;
  bundleCheckoutUrl: string | null;
  lastUserText: string | null;
  excludedAddonIds: string[];
  prevNonAnswerTurn: GiftTurn | null;
}

function emptyClientState(): SessionState {
  return {
    round: 0,
    stage: "intake",
    brief: {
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
    },
    shown: [],
    liked: [],
    rejected: [],
    chosen_id: null,
    bundle: null,
    history_summary: [],
  };
}

function RecipientGlyph({ id }: { id: string }) {
  const cls = "w-4 h-4 shrink-0";
  switch (id) {
    case "wife":
    case "girlfriend":
    case "husband":
    case "boyfriend":
    case "couple":
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" />
        </svg>
      );
    case "mom":
    case "dad":
    case "grandparent":
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
          <path d="M9.5 20v-5.5h5V20" />
        </svg>
      );
    case "sister":
    case "brother":
    case "friend":
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l2.2 5.4L20 9.1l-4.3 3.9 1.3 5.7L12 15.8 7 18.7l1.3-5.7L4 9.1l5.8-.7L12 3Z" />
        </svg>
      );
    case "colleague":
    case "teacher":
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <path d="M3 12h18" />
        </svg>
      );
    case "kid":
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M9 10h.01M15 10h.01M8.5 14.5c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      );
  }
}

export default function GiftBuilder(props: {
  apiBase: string;
  slug: string;
  storeMeta: GiftStoreMetaLight;
  ctx?: GiftCtx;
  onEvent?: (e: GiftEventPayload) => void;
  compact?: boolean;
}) {
  const { apiBase, slug, storeMeta, ctx, onEvent, compact = false } = props;
  const accent = storeMeta.accent || "#b45309";
  const sym = storeMeta.currency_symbol || "₹";
  const storageKey = `bm_gift_builder_v1_${slug}`;

  const [config, setConfig] = useState<GiftConfig | null>(null);
  const [sessionState, setSessionState] = useState<SessionState>(emptyClientState);
  const [currentTurn, setCurrentTurn] = useState<GiftTurn | null>(null);
  const [prevNonAnswerTurn, setPrevNonAnswerTurn] = useState<GiftTurn | null>(null);
  const [products, setProducts] = useState<Record<string, HydratedProduct>>({});
  const [delivery, setDelivery] = useState<DeliveryInfo | null>(null);
  const [bundleCheckoutUrl, setBundleCheckoutUrl] = useState<string | null>(null);
  const [lastUserText, setLastUserText] = useState<string | null>(null);
  const [excludedAddonIds, setExcludedAddonIds] = useState<string[]>([]);

  // Intake form state
  const [recipient, setRecipient] = useState<string | null>(null);
  const [occasion, setOccasion] = useState<string | null>(null);
  const [budgetChip, setBudgetChip] = useState<number | "premium" | null>(null);
  const [sliderBudget, setSliderBudget] = useState<number>(1500);
  const [budgetFlexible, setBudgetFlexible] = useState(false);
  const [deadlineDays, setDeadlineDays] = useState<number | null>(null);
  const [pincodeInput, setPincodeInput] = useState("");
  const [etaState, setEtaState] = useState<{
    loading: boolean;
    error: string | null;
    data: EtaResponse | null;
  }>({ loading: false, error: null, data: null });
  const [photoPref, setPhotoPref] = useState<boolean | null>(null);
  const [avoidKinds, setAvoidKinds] = useState<string[]>([]);
  const [intakeNote, setIntakeNote] = useState("");

  // Pending reactions on Explore lanes
  const [pendingLikes, setPendingLikes] = useState<string[]>([]);
  const [pendingRejects, setPendingRejects] = useState<string[]>([]);

  // Composer & request state
  const [freeText, setFreeText] = useState("");
  const [loading, setLoading] = useState(false);
  const [warmup, setWarmup] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  // Restore sessionStorage on slug change
  useEffect(() => {
    setError(null);
    setFallbackNotice(false);
    setPendingLikes([]);
    setPendingRejects([]);
    setEtaState({ loading: false, error: null, data: null });
    try {
      const raw = window.sessionStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedGiftSession;
        if (parsed && parsed.state) {
          setSessionState(parsed.state);
          setCurrentTurn(parsed.turn || null);
          setPrevNonAnswerTurn(parsed.prevNonAnswerTurn || null);
          setProducts(parsed.products || {});
          setDelivery(parsed.delivery || null);
          setBundleCheckoutUrl(parsed.bundleCheckoutUrl || null);
          setLastUserText(parsed.lastUserText || null);
          setExcludedAddonIds(Array.isArray(parsed.excludedAddonIds) ? parsed.excludedAddonIds : []);
          if (parsed.state.brief?.pincode) setPincodeInput(parsed.state.brief.pincode);
          if (parsed.state.brief?.recipient) setRecipient(parsed.state.brief.recipient);
          if (parsed.state.brief?.occasion) setOccasion(parsed.state.brief.occasion);
          return;
        }
      }
    } catch {
      // storage disabled
    }
    setSessionState(emptyClientState());
    setCurrentTurn(null);
    setPrevNonAnswerTurn(null);
    setProducts({});
    setDelivery(null);
    setBundleCheckoutUrl(null);
    setLastUserText(null);
    setExcludedAddonIds([]);
    setRecipient(null);
    setOccasion(null);
    setBudgetChip(null);
    setBudgetFlexible(false);
    setDeadlineDays(null);
    setPincodeInput("");
    setPhotoPref(null);
    setAvoidKinds([]);
    setIntakeNote("");
  }, [slug, storageKey]);

  // Load store config
  useEffect(() => {
    let cancelled = false;
    fetch(joinApiUrl(apiBase, `/studio/stores/${slug}/gift/config`))
      .then((r) => (r.ok ? r.json() : null))
      .then((j: GiftConfig | null) => {
        if (cancelled || !j) return;
        setConfig(j);
        if (j.budget_sweet_spot?.max) {
          const mid = Math.round((j.budget_sweet_spot.min + j.budget_sweet_spot.max) / 2 / 100) * 100;
          setSliderBudget(Math.max(500, Math.min(5000, mid || 1500)));
        }
      })
      .catch(() => {
        // gracefully fall back to defaults
      });
    return () => {
      cancelled = true;
    };
  }, [apiBase, slug]);

  // Persist to sessionStorage
  useEffect(() => {
    if (!currentTurn && sessionState.round === 0) return;
    try {
      const payload: PersistedGiftSession = {
        state: sessionState,
        turn: currentTurn,
        products,
        delivery,
        bundleCheckoutUrl,
        lastUserText,
        excludedAddonIds,
        prevNonAnswerTurn,
      };
      window.sessionStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // ignore quota / sandbox errors
    }
  }, [storageKey, sessionState, currentTurn, products, delivery, bundleCheckoutUrl, lastUserText, excludedAddonIds, prevNonAnswerTurn]);

  // Inline PIN code ETA lookup
  useEffect(() => {
    if (!config?.supports_pincode) return;
    const pin = pincodeInput.trim();
    if (!pin) {
      setEtaState({ loading: false, error: null, data: null });
      return;
    }
    if (!/^[1-9]\d{5}$/.test(pin)) {
      setEtaState({ loading: false, error: pin.length === 6 ? "Enter a valid 6-digit Indian PIN code." : null, data: null });
      return;
    }
    let cancelled = false;
    setEtaState({ loading: true, error: null, data: null });
    fetch(joinApiUrl(apiBase, `/studio/stores/${slug}/gift/eta?pin=${encodeURIComponent(pin)}`))
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Could not check PIN");
        return j as EtaResponse;
      })
      .then((data) => {
        if (!cancelled) setEtaState({ loading: false, error: null, data });
      })
      .catch((err) => {
        if (!cancelled) setEtaState({ loading: false, error: err instanceof Error ? err.message : "Lookup failed", data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [apiBase, slug, config?.supports_pincode, pincodeInput]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const recipients = config?.recipients?.length ? config.recipients : DEFAULT_RECIPIENTS;
  const occasions = config?.occasions?.length ? config.occasions : DEFAULT_OCCASIONS;
  const hasBudgetChips = Boolean(config?.budget_chips && config.budget_chips.length > 0);
  const effectiveStage = currentTurn?.stage || "intake";
  const roundDisplay = sessionState.round === 0 ? 1 : Math.min(3, sessionState.round);

  const emit = (type: string, eventProps?: Record<string, unknown>) => {
    if (onEvent) onEvent({ type, props: { store: slug, ...eventProps } });
  };

  async function sendEvent(event: ShopperEvent, labelForEcho?: string, stateOverride?: SessionState) {
    if (loading) return;
    setError(null);
    setLoading(true);
    setWarmup(false);
    if (labelForEcho) setLastUserText(labelForEcho);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setWarmup(true), 4000);

    try {
      const res = await fetch(joinApiUrl(apiBase, `/studio/stores/${slug}/gift/turn`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          state: stateOverride ?? sessionState,
          event,
          ctx,
        }),
      });
      const data = (await res.json()) as GiftTurnResponse & { error?: string };
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);

      if (currentTurn && currentTurn.stage !== "answer" && data.turn.stage === "answer") {
        setPrevNonAnswerTurn(currentTurn);
      }
      if (data.turn.stage !== "answer") {
        setPrevNonAnswerTurn(null);
      }
      setProducts((prev) => ({ ...prev, ...(data.products || {}) }));
      setSessionState(data.state);
      setCurrentTurn(data.turn);
      setDelivery(data.delivery || null);
      setFallbackNotice(Boolean(data.meta?.fallback));

      if (data.turn.stage === "bundle") {
        setBundleCheckoutUrl(data.bundle_checkout_url || null);
        setExcludedAddonIds([]);
        emit("bundle_shown", {
          hero_product_id: data.turn.bundle?.hero_product_id || null,
          addon_ids: (data.turn.bundle?.addons || []).map((a) => a.product_id),
          total_price: data.turn.bundle?.total_price ?? null,
          round: data.state.round,
        });
      }

      if (event.type === "react" || data.turn.stage === "narrow" || data.turn.stage === "explore") {
        setPendingLikes([]);
        setPendingRejects([]);
      }

      window.requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setLoading(false);
      setWarmup(false);
    }
  }

  function handleStartOver() {
    try {
      window.sessionStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    setSessionState(emptyClientState());
    setCurrentTurn(null);
    setPrevNonAnswerTurn(null);
    setProducts({});
    setDelivery(null);
    setBundleCheckoutUrl(null);
    setLastUserText(null);
    setExcludedAddonIds([]);
    setPendingLikes([]);
    setPendingRejects([]);
    setError(null);
    setFallbackNotice(false);
    setRecipient(null);
    setOccasion(null);
    setBudgetChip(null);
    setBudgetFlexible(false);
    setDeadlineDays(null);
    setPincodeInput("");
    setPhotoPref(null);
    setAvoidKinds([]);
    setIntakeNote("");
  }

  function handleSubmitIntake() {
    if (!recipient || !occasion) return;
    const fields: Partial<Brief> = {
      recipient,
      occasion,
      budget_flexible: budgetFlexible,
    };
    if (hasBudgetChips) {
      if (budgetChip === "premium") {
        fields.budget_min = (config?.budget_chips?.[config.budget_chips.length - 1] || 2000) + 1;
        fields.budget_flexible = true;
      } else if (typeof budgetChip === "number") {
        fields.budget_min = Math.round(budgetChip * 0.65);
        fields.budget_max = Math.round(budgetChip * 1.15);
      }
    } else if (!budgetFlexible) {
      fields.budget_min = Math.max(200, Math.round(sliderBudget * 0.65));
      fields.budget_max = sliderBudget;
    }
    if (deadlineDays !== null) fields.deadline_days = deadlineDays;
    if (/^[1-9]\d{5}$/.test(pincodeInput.trim())) fields.pincode = pincodeInput.trim();
    if (photoPref !== null) fields.has_photo = photoPref;
    if (avoidKinds.length > 0) {
      fields.kinds_avoided = avoidKinds;
      fields.avoid_notes = avoidKinds.map((k) => `no ${k}`);
    }
    const note = intakeNote.trim();
    emit("gift_intake", {
      recipient,
      occasion,
      budget_max: fields.budget_max ?? null,
      budget_flexible: fields.budget_flexible ?? false,
      deadline_days: fields.deadline_days ?? null,
      has_pincode: Boolean(fields.pincode),
      has_photo: fields.has_photo ?? null,
    });
    const echo = `${RECIPIENT_LABELS[recipient] || humanize(recipient)} · ${OCCASION_LABELS[occasion] || humanize(occasion)}${fields.budget_max ? ` · ~${fmtMoney(sym, fields.budget_max)}` : ""}`;
    sendEvent(
      {
        type: "intake",
        fields,
        text: note || undefined,
      },
      echo,
      emptyClientState()
    );
  }

  function toggleLike(id: string) {
    const isLiked = pendingLikes.includes(id);
    setPendingLikes((prev) => (isLiked ? prev.filter((x) => x !== id) : [...prev, id]));
    setPendingRejects((prev) => prev.filter((x) => x !== id));
    emit("gift_react", { product_id: id, reaction: isLiked ? "unlike" : "like", stage: effectiveStage });
  }

  function toggleReject(id: string) {
    const isRej = pendingRejects.includes(id);
    setPendingRejects((prev) => (isRej ? prev.filter((x) => x !== id) : [...prev, id]));
    setPendingLikes((prev) => prev.filter((x) => x !== id));
    emit("gift_react", { product_id: id, reaction: isRej ? "undismiss" : "dismiss", stage: effectiveStage });
  }

  function handleMoreLikeLane(vibe: string, title: string) {
    emit("gift_react", { lane_vibe: vibe, reaction: "more_like_lane", stage: effectiveStage });
    sendEvent(
      {
        type: "react",
        lane_vibe: vibe,
        liked: pendingLikes.length ? pendingLikes : undefined,
        rejected: pendingRejects.length ? pendingRejects : undefined,
        text: `More like ${title}`,
      },
      `More like: ${title}`
    );
  }

  function handleRefinePicks() {
    emit("gift_react", { liked_count: pendingLikes.length, rejected_count: pendingRejects.length, reaction: "refine" });
    sendEvent(
      {
        type: "react",
        liked: pendingLikes.length ? pendingLikes : undefined,
        rejected: pendingRejects.length ? pendingRejects : undefined,
        text:
          pendingLikes.length || pendingRejects.length
            ? "Refine my picks based on my reactions"
            : "Show me your best narrowed picks",
      },
      pendingLikes.length ? `Loved ${pendingLikes.length} item${pendingLikes.length > 1 ? "s" : ""} — refine picks` : "Refine my picks"
    );
  }

  function handleChoose(productId: string, isStretch = false) {
    emit("gift_choose", {
      product_id: productId,
      is_stretch: isStretch,
      price: products[productId]?.price_min ?? null,
      round: sessionState.round,
    });
    sendEvent({ type: "choose", product_id: productId }, `Picked: ${products[productId]?.title || productId}`);
  }

  function handleSwapAddon(addonId?: string) {
    const targetId = addonId || currentTurn?.bundle?.addons?.[0]?.product_id;
    if (!targetId) return;
    emit("gift_react", { reaction: "swap_addon", product_id: targetId, stage: "bundle" });
    sendEvent(
      {
        type: "accept",
        swap_addon_id: targetId,
        rejected: [targetId],
        text: "Swap an add-on for something different",
      },
      "Swap add-on"
    );
  }

  function handleChip(chip: string) {
    if (/start over/i.test(chip)) {
      handleStartOver();
      return;
    }
    if (/swap add-?on/i.test(chip) && currentTurn?.stage === "bundle") {
      handleSwapAddon();
      return;
    }
    sendEvent({ type: "chip", chip }, chip);
  }

  function handleFreeTextSubmit(e: React.FormEvent) {
    e.preventDefault();
    const txt = freeText.trim();
    if (!txt || loading) return;
    setFreeText("");
    sendEvent(
      {
        type: "text",
        text: txt,
        liked: pendingLikes.length ? pendingLikes : undefined,
        rejected: pendingRejects.length ? pendingRejects : undefined,
      },
      txt
    );
  }

  function handleProductClick(p: HydratedProduct) {
    emit("product_click", { product_id: p.product_id, title: p.title, price: p.price_min, stage: effectiveStage });
  }

  const bundleView = useMemo(() => {
    const b = currentTurn?.bundle;
    if (!b) return null;
    const hero = products[b.hero_product_id];
    const activeAddons = (b.addons || []).filter((a) => !excludedAddonIds.includes(a.product_id));
    const allChecked = activeAddons.length === (b.addons || []).length;
    const heroPrice = hero?.price_min || 0;
    const addonsPrice = activeAddons.reduce((sum, a) => sum + (products[a.product_id]?.price_min || 0), 0);
    const total = Math.round(heroPrice + addonsPrice);
    const budgetMax = currentTurn?.brief?.budget_max || sessionState.brief?.budget_max || null;
    const diff = budgetMax ? total - budgetMax : null;

    let checkoutHref = "#";
    if (allChecked && bundleCheckoutUrl) {
      checkoutHref = bundleCheckoutUrl;
    } else {
      const merged = mergeCartUrls([hero?.checkout_url, ...activeAddons.map((a) => products[a.product_id]?.checkout_url)]);
      if (merged) checkoutHref = merged;
      else if (hero?.checkout_url) checkoutHref = hero.checkout_url;
      else if (hero?.url) checkoutHref = withUtm(hero.url);
    }

    return { hero, addons: b.addons || [], activeAddons, total, budgetMax, diff, checkoutHref };
  }, [currentTurn, products, excludedAddonIds, bundleCheckoutUrl, sessionState.brief]);

  const briefSummaryPills = useMemo(() => {
    const b = currentTurn?.brief || sessionState.brief;
    const pills: string[] = [];
    if (b.recipient) pills.push(RECIPIENT_LABELS[b.recipient] || humanize(b.recipient));
    if (b.occasion) pills.push(OCCASION_LABELS[b.occasion] || humanize(b.occasion));
    if (b.budget_max) pills.push(`≤ ${fmtMoney(sym, b.budget_max)}`);
    else if (b.budget_flexible) pills.push("Flexible budget");
    if (b.deadline_days) pills.push(`In ${b.deadline_days}d`);
    if (b.pincode) pills.push(`PIN ${b.pincode}`);
    if (b.has_photo === false) pills.push("No photo");
    return pills;
  }, [currentTurn, sessionState.brief, sym]);

  return (
    <div
      className={`flex flex-col w-full h-full min-h-0 bg-[#fcfbf7] text-[#1c1917] ${compact ? "text-[13px]" : "text-[14px]"}`}
      style={{ fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif" }}
    >
      {/* Top concierge status strip */}
      <div
        className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b bg-white shrink-0"
        style={{ borderColor: "#e6dfd4" }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap"
            style={{ backgroundColor: hexToRgba(accent, 0.1), color: accent }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accent }} />
            {effectiveStage === "bundle" ? "Gift Ready" : `Round ${roundDisplay} of 3`}
          </span>
          <div className="hidden sm:flex items-center gap-1" aria-hidden="true">
            {[1, 2, 3].map((dot) => (
              <span
                key={dot}
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: dot <= roundDisplay ? "14px" : "6px",
                  backgroundColor: dot <= roundDisplay ? accent : "#ded6ca",
                }}
              />
            ))}
          </div>
          {fallbackNotice && (
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
              Instant guide
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleStartOver}
          className="text-[11px] font-semibold px-2.5 py-1 rounded-full border border-[#d8cfc2] text-[#4b433b] hover:bg-[#f4efe7] hover:text-[#1c1917] transition-colors cursor-pointer whitespace-nowrap"
          aria-label="Start over gift builder"
        >
          Start over
        </button>
      </div>

      {/* Scrollable workspace */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3.5 py-4 space-y-4 min-h-0">
        {error && (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12px] text-rose-900">
            {error}
          </div>
        )}

        {/* Loading Overlay Card */}
        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl border bg-white p-4 shadow-sm flex items-center gap-3"
            style={{ borderColor: hexToRgba(accent, 0.3) }}
          >
            <span className="relative flex h-3 w-3 shrink-0">
              <span
                className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60"
                style={{ backgroundColor: accent }}
              />
              <span className="relative inline-flex rounded-full h-3 w-3" style={{ backgroundColor: accent }} />
            </span>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-[#1c1917]">
                {warmup ? "Waking up the gift expert…" : "Curating thoughtful picks for you…"}
              </div>
              <div className="text-[11px] text-[#6d6256]">
                {warmup
                  ? "First turn can take ~15–25s while the dedicated model warms up."
                  : `Matching ${storeMeta.name}'s live catalog & delivery rules.`}
              </div>
            </div>
          </div>
        )}

        {/* STAGE: INTAKE */}
        {!currentTurn && !loading && (
          <div className="space-y-4">
            <div className="rounded-2xl border bg-white p-4 shadow-sm space-y-4" style={{ borderColor: "#e6dfd4" }}>
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-[0.14em]" style={{ color: accent }}>
                  {storeMeta.name} Gift Concierge
                </div>
                <h2 className="text-[17px] font-bold tracking-tight text-[#1c1917] mt-0.5 leading-snug">
                  Find the right gift in under a minute
                </h2>
                <p className="text-[12px] text-[#60564b] mt-1">
                  Pick who it’s for and the occasion — we’ll guide you visually in at most 3 rounds.
                </p>
              </div>

              {/* Recipient tiles */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11.5px] font-bold text-[#2d2823]">Who is it for? *</label>
                  {recipient && (
                    <span className="text-[11px] font-semibold" style={{ color: accent }}>
                      {RECIPIENT_LABELS[recipient] || humanize(recipient)}
                    </span>
                  )}
                </div>
                <div className={`grid gap-1.5 ${compact ? "grid-cols-3" : "grid-cols-3 sm:grid-cols-4"}`}>
                  {recipients.map((r) => {
                    const active = recipient === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRecipient(r)}
                        aria-pressed={active}
                        className="flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl border text-[11.5px] font-semibold transition-all cursor-pointer"
                        style={{
                          backgroundColor: active ? hexToRgba(accent, 0.1) : "#faf8f4",
                          borderColor: active ? accent : "#e6dfd4",
                          color: active ? accent : "#3f3831",
                        }}
                      >
                        <RecipientGlyph id={r} />
                        <span className="truncate">{RECIPIENT_LABELS[r] || humanize(r)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Occasion chips */}
              <div>
                <label className="block text-[11.5px] font-bold text-[#2d2823] mb-2">What’s the occasion? *</label>
                <div className="flex flex-wrap gap-1.5">
                  {occasions.map((o) => {
                    const active = occasion === o;
                    return (
                      <button
                        key={o}
                        type="button"
                        onClick={() => setOccasion(o)}
                        aria-pressed={active}
                        className="px-2.5 py-1.5 rounded-full border text-[11.5px] font-medium transition-all cursor-pointer"
                        style={{
                          backgroundColor: active ? accent : "#ffffff",
                          borderColor: active ? accent : "#dcd4c7",
                          color: active ? "#ffffff" : "#3f3831",
                        }}
                      >
                        {OCCASION_LABELS[o] || humanize(o)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Budget */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label className="text-[11.5px] font-bold text-[#2d2823]">Budget</label>
                  <button
                    type="button"
                    onClick={() => {
                      setBudgetFlexible((v) => !v);
                      if (!budgetFlexible) setBudgetChip(null);
                    }}
                    aria-pressed={budgetFlexible}
                    className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border cursor-pointer transition-colors"
                    style={{
                      backgroundColor: budgetFlexible ? hexToRgba(accent, 0.12) : "#fff",
                      borderColor: budgetFlexible ? accent : "#dcd4c7",
                      color: budgetFlexible ? accent : "#574f46",
                    }}
                  >
                    {budgetFlexible ? "✓ I'm flexible" : "I'm flexible"}
                  </button>
                </div>

                {hasBudgetChips ? (
                  <div className="flex flex-wrap gap-1.5">
                    {(config?.budget_chips || []).map((val) => {
                      const active = budgetChip === val && !budgetFlexible;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => {
                            setBudgetChip(active ? null : val);
                            setBudgetFlexible(false);
                          }}
                          aria-pressed={active}
                          className="px-3 py-1.5 rounded-full border text-[11.5px] font-semibold transition-all cursor-pointer"
                          style={{
                            backgroundColor: active ? accent : "#faf8f4",
                            borderColor: active ? accent : "#dcd4c7",
                            color: active ? "#ffffff" : "#2d2823",
                          }}
                        >
                          Around {fmtMoney(sym, val)}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => {
                        const active = budgetChip === "premium";
                        setBudgetChip(active ? null : "premium");
                        if (!active) setBudgetFlexible(true);
                      }}
                      aria-pressed={budgetChip === "premium"}
                      className="px-3 py-1.5 rounded-full border text-[11.5px] font-semibold transition-all cursor-pointer"
                      style={{
                        backgroundColor: budgetChip === "premium" ? accent : "#faf8f4",
                        borderColor: budgetChip === "premium" ? accent : "#dcd4c7",
                        color: budgetChip === "premium" ? "#ffffff" : "#2d2823",
                      }}
                    >
                      Something premium
                    </button>
                  </div>
                ) : (
                  <div className={`space-y-1.5 ${budgetFlexible ? "opacity-50" : ""}`}>
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="text-[#60564b]">Up to</span>
                      <span className="font-bold tabular-nums" style={{ color: accent }}>
                        {budgetFlexible ? "Any budget" : fmtMoney(sym, sliderBudget)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={400}
                      max={6000}
                      step={100}
                      value={sliderBudget}
                      disabled={budgetFlexible}
                      onChange={(e) => setSliderBudget(Number(e.target.value))}
                      aria-label="Maximum gift budget"
                      className="w-full cursor-pointer"
                      style={{ accentColor: accent }}
                    />
                    <div className="flex justify-between text-[10px] text-[#83776a]">
                      <span>{fmtMoney(sym, 400)}</span>
                      <span>{fmtMoney(sym, 3000)}</span>
                      <span>{fmtMoney(sym, 6000)}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Timeline */}
              <div>
                <label className="block text-[11.5px] font-bold text-[#2d2823] mb-2">When do you need it?</label>
                <div className="flex flex-wrap gap-1.5">
                  {TIMELINE_OPTIONS.map((opt) => {
                    const active = deadlineDays === opt.days;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setDeadlineDays(opt.days)}
                        aria-pressed={active}
                        className="px-2.5 py-1.5 rounded-full border text-[11.5px] font-medium transition-all cursor-pointer"
                        style={{
                          backgroundColor: active ? hexToRgba(accent, 0.12) : "#faf8f4",
                          borderColor: active ? accent : "#dcd4c7",
                          color: active ? accent : "#3f3831",
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional PIN code lookup */}
              {config?.supports_pincode && (
                <div>
                  <label htmlFor={`pin-${slug}`} className="block text-[11.5px] font-bold text-[#2d2823] mb-1.5">
                    Delivery PIN code <span className="font-normal text-[#83776a]">(optional)</span>
                  </label>
                  <input
                    id={`pin-${slug}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincodeInput}
                    onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="e.g. 560001"
                    className="w-full rounded-xl border bg-[#faf8f4] px-3 py-2 text-[12.5px] text-[#1c1917] focus:outline-none"
                    style={{ borderColor: etaState.error ? "#e11d48" : "#dcd4c7" }}
                  />
                  {etaState.loading && (
                    <p className="text-[11px] text-[#6d6256] mt-1">Checking delivery estimate…</p>
                  )}
                  {etaState.error && <p className="text-[11px] text-rose-700 mt-1">{etaState.error}</p>}
                  {etaState.data?.found && etaState.data.delivery && (
                    <div className="mt-1.5 rounded-xl bg-[#eef5f0] border border-[#cfe3d5] px-2.5 py-1.5 text-[11px] text-[#214f36] leading-snug">
                      Standard: ~{etaState.data.delivery.standard_days ?? "?"}d (free)
                      {etaState.data.delivery.express_days !== null && (
                        <>
                          {" "}
                          · Express: ~{etaState.data.delivery.express_days}d
                          {etaState.data.express_fee ? ` (+${sym}${etaState.data.express_fee})` : ""}
                        </>
                      )}
                      {etaState.data.delivery.cod_days !== null ? " · COD available" : " · Prepaid only"}
                      <span className="text-[#3f6f54]"> (+1d for personalized items)</span>
                    </div>
                  )}
                  {etaState.data && etaState.data.supported && !etaState.data.found && (
                    <p className="text-[11px] text-[#7a6f63] mt-1">PIN not found in express table; standard shipping applies.</p>
                  )}
                </div>
              )}

              {/* Photo / avoid chips */}
              <div>
                <label className="block text-[11.5px] font-bold text-[#2d2823] mb-2">
                  Preferences <span className="font-normal text-[#83776a]">(optional)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PHOTO_AVOID_CHIPS.map((ch) => {
                    const active =
                      ch.key === "has_photo"
                        ? photoPref === true
                        : ch.key === "no_photo"
                          ? photoPref === false
                          : ch.key === "avoid_mug"
                            ? avoidKinds.includes("mug")
                            : avoidKinds.includes("keychain");
                    return (
                      <button
                        key={ch.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          if (ch.key === "has_photo") setPhotoPref(photoPref === true ? null : true);
                          else if (ch.key === "no_photo") setPhotoPref(photoPref === false ? null : false);
                          else if (ch.key === "avoid_mug") {
                            setAvoidKinds((prev) =>
                              prev.includes("mug") ? prev.filter((x) => x !== "mug") : [...prev, "mug"]
                            );
                          } else {
                            setAvoidKinds((prev) =>
                              prev.includes("keychain") ? prev.filter((x) => x !== "keychain") : [...prev, "keychain"]
                            );
                          }
                        }}
                        className="px-2.5 py-1.5 rounded-full border text-[11px] font-medium transition-all cursor-pointer"
                        style={{
                          backgroundColor: active ? "#1c1917" : "#ffffff",
                          borderColor: active ? "#1c1917" : "#dcd4c7",
                          color: active ? "#ffffff" : "#4b433b",
                        }}
                      >
                        {ch.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional free note */}
              <div>
                <textarea
                  rows={2}
                  value={intakeNote}
                  onChange={(e) => setIntakeNote(e.target.value)}
                  placeholder="Anything else they love or dislike? (e.g. loves music, minimal style)"
                  className="w-full rounded-xl border border-[#dcd4c7] bg-[#faf8f4] px-3 py-2 text-[12px] text-[#1c1917] placeholder:text-[#8b7f72] focus:outline-none resize-none"
                />
              </div>

              <button
                type="button"
                disabled={!recipient || !occasion || loading}
                onClick={handleSubmitIntake}
                className="w-full py-2.5 rounded-xl text-[13px] font-bold text-white transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                style={{ backgroundColor: accent }}
              >
                Show me ideas
              </button>
            </div>
          </div>
        )}

        {/* Active conversation turns */}
        {currentTurn && (
          <div className="space-y-4">
            {/* Brief context & last user action */}
            {briefSummaryPills.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {briefSummaryPills.map((pill) => (
                  <span
                    key={pill}
                    className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[#f1ebe2] text-[#4b433b]"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            )}

            {lastUserText && (
              <div className="flex justify-end">
                <div
                  className="max-w-[85%] px-3.5 py-2 rounded-2xl rounded-br-sm text-[12px] font-medium text-white shadow-sm"
                  style={{ backgroundColor: accent }}
                >
                  {lastUserText}
                </div>
              </div>
            )}

            {/* Advisor message bubble */}
            <div
              className="rounded-2xl rounded-tl-sm border bg-white p-3.5 shadow-sm space-y-2"
              style={{
                borderColor: "#e6dfd4",
                borderLeftWidth: currentTurn.stage === "answer" ? "3px" : "1px",
                borderLeftColor: currentTurn.stage === "answer" ? accent : "#e6dfd4",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[10px] font-bold uppercase tracking-[0.12em] px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: hexToRgba(accent, 0.1), color: accent }}
                >
                  {currentTurn.stage === "explore"
                    ? "Explore vibes"
                    : currentTurn.stage === "narrow"
                      ? "Shortlist"
                      : currentTurn.stage === "bundle"
                        ? "Gift bundle"
                        : currentTurn.stage === "answer"
                          ? "Store answer"
                          : "Tell us more"}
                </span>
                {delivery && (
                  <span className="text-[10px] font-medium text-[#28593d]">
                    PIN {delivery.pincode}: ~{delivery.standard_days ?? "?"}d
                  </span>
                )}
              </div>
              <p className="text-[13px] text-[#1c1917] leading-relaxed">{currentTurn.message}</p>
              {currentTurn.question && (
                <p className="text-[12px] font-semibold text-[#3f3831] bg-[#faf7f2] rounded-xl px-3 py-2 border border-[#ebe4d9]">
                  {currentTurn.question}
                </p>
              )}
            </div>

            {/* STAGE: EXPLORE */}
            {currentTurn.stage === "explore" && (
              <div className="space-y-4">
                {(currentTurn.lanes || []).map((lane) => (
                  <section key={lane.vibe} className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-[13px] font-bold text-[#1c1917] leading-tight">{lane.title}</h3>
                        <p className="text-[11px] text-[#6d6256] leading-snug">{lane.why}</p>
                      </div>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleMoreLikeLane(lane.vibe, lane.title)}
                        className="text-[10.5px] font-bold px-2.5 py-1 rounded-full border shrink-0 transition-colors cursor-pointer disabled:opacity-50"
                        style={{
                          borderColor: hexToRgba(accent, 0.45),
                          color: accent,
                          backgroundColor: "#ffffff",
                        }}
                      >
                        More like this
                      </button>
                    </div>
                    <div className="flex gap-2.5 overflow-x-auto pb-1.5 snap-x snap-mandatory -mx-1 px-1">
                      {(lane.product_ids || []).map((pid) => (
                        <GiftProductCard
                          key={pid}
                          product={products[pid]}
                          productId={pid}
                          currencySymbol={sym}
                          accent={accent}
                          layout="lane"
                          liked={pendingLikes.includes(pid)}
                          rejected={pendingRejects.includes(pid)}
                          onLike={toggleLike}
                          onReject={toggleReject}
                          onProductClick={handleProductClick}
                        />
                      ))}
                    </div>
                  </section>
                ))}

                <div className="pt-1">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleRefinePicks}
                    className="w-full py-2.5 rounded-xl text-[13px] font-bold text-white shadow-sm cursor-pointer disabled:opacity-50"
                    style={{ backgroundColor: accent }}
                  >
                    {pendingLikes.length > 0
                      ? `Refine my picks (${pendingLikes.length} loved)`
                      : "Refine my picks"}
                  </button>
                </div>
              </div>
            )}

            {/* STAGE: NARROW */}
            {currentTurn.stage === "narrow" && (
              <div className="space-y-3">
                {(currentTurn.picks || []).map((pick) => {
                  const p = products[pick.product_id];
                  const isBest = pick.label === "best_match";
                  const pers = personalizationLabel(p?.personalization);
                  const isRej = pendingRejects.includes(pick.product_id);
                  return (
                    <article
                      key={pick.product_id}
                      className="rounded-2xl border bg-white p-3.5 space-y-2.5 shadow-sm transition-opacity"
                      style={{
                        borderColor: isBest ? accent : "#e6dfd4",
                        boxShadow: isBest ? `0 8px 22px -12px ${hexToRgba(accent, 0.45)}` : undefined,
                        opacity: isRej ? 0.5 : 1,
                      }}
                    >
                      <div className="flex gap-3">
                        <a
                          href={p?.url ? withUtm(p.url) : "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => p && handleProductClick(p)}
                          className="w-20 h-20 rounded-xl overflow-hidden bg-[#f4efe7] shrink-0 block"
                        >
                          {p?.image_url ? (
                            <img src={p.image_url} alt={p.title} loading="lazy" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[11px] text-[#9c9184]">Gift</div>
                          )}
                        </a>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span
                                className="inline-block text-[10px] font-bold uppercase tracking-[0.08em] px-2 py-0.5 rounded-full mb-1"
                                style={{
                                  backgroundColor: isBest ? accent : "#f1ebe2",
                                  color: isBest ? "#ffffff" : "#4b433b",
                                }}
                              >
                                {isBest ? "Best Match" : "Alternative"}
                              </span>
                              <a
                                href={p?.url ? withUtm(p.url) : "#"}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => p && handleProductClick(p)}
                                className="block text-[13px] font-bold text-[#1c1917] leading-snug hover:underline"
                              >
                                {p?.title || `Product ${pick.product_id}`}
                              </a>
                            </div>
                            {p && (
                              <span className="text-[13.5px] font-bold whitespace-nowrap tabular-nums" style={{ color: accent }}>
                                {fmtMoney(sym, p.price_min, p.price_max)}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {pers && (
                              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#f4efe7] text-[#4b433b]">
                                {pers}
                              </span>
                            )}
                            {p?.eta_days?.standard !== null && p?.eta_days?.standard !== undefined && (
                              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#eef5f0] text-[#28593d]">
                                ~{p.eta_days.standard}d std
                                {p.eta_days.express !== null ? ` / ${p.eta_days.express}d exp` : ""}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <p className="text-[12px] text-[#352f29] leading-relaxed">{pick.why_it_fits}</p>

                      {pick.personalization_note && (
                        <div className="text-[11px] text-[#574f46] rounded-xl bg-[#faf7f2] border border-[#ebe4d9] px-2.5 py-1.5">
                          {pick.personalization_note}
                        </div>
                      )}

                      {pick.variant_suggestion && (
                        <div
                          className="rounded-xl px-2.5 py-2 border text-[11px] space-y-0.5"
                          style={{ backgroundColor: hexToRgba(accent, 0.06), borderColor: hexToRgba(accent, 0.25) }}
                        >
                          <div className="font-bold" style={{ color: accent }}>
                            Recommended: {pick.variant_suggestion.value}
                          </div>
                          {pick.variant_suggestion.reason && (
                            <div className="text-[#4b433b] leading-snug">{pick.variant_suggestion.reason}</div>
                          )}
                        </div>
                      )}

                      <div className="flex items-center gap-2 pt-0.5">
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => handleChoose(pick.product_id, false)}
                          className="flex-1 py-2 rounded-xl text-[12.5px] font-bold text-white cursor-pointer disabled:opacity-50 shadow-sm"
                          style={{ backgroundColor: accent }}
                        >
                          Choose this
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleReject(pick.product_id)}
                          aria-label={`Not this one: ${p?.title || pick.product_id}`}
                          aria-pressed={isRej}
                          className="px-3 py-2 rounded-xl border text-[11.5px] font-semibold cursor-pointer"
                          style={{
                            borderColor: isRej ? "#1c1917" : "#dcd4c7",
                            backgroundColor: isRej ? "#1c1917" : "#ffffff",
                            color: isRej ? "#ffffff" : "#574f46",
                          }}
                        >
                          Skip
                        </button>
                      </div>
                    </article>
                  );
                })}

                {/* Stretch / Premium Upgrade card */}
                {currentTurn.stretch_pick && (() => {
                  const sp = currentTurn.stretch_pick;
                  const p = products[sp.product_id];
                  return (
                    <article
                      className="rounded-2xl border p-3.5 space-y-2.5"
                      style={{
                        borderColor: "#d9c7a8",
                        background: "linear-gradient(135deg, #fffdf9 0%, #f8f2e6 100%)",
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-bold uppercase tracking-[0.1em] px-2 py-0.5 rounded-full bg-[#1c1917] text-[#f8f2e6]">
                            Premium Upgrade
                          </span>
                          <span className="text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                            +{fmtMoney(sym, sp.extra_cost)}
                          </span>
                        </div>
                        {p && (
                          <span className="text-[13px] font-bold tabular-nums text-[#1c1917]">
                            {fmtMoney(sym, p.price_min, p.price_max)}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-3">
                        {p?.image_url && (
                          <img
                            src={p.image_url}
                            alt={p.title}
                            loading="lazy"
                            className="w-16 h-16 rounded-xl object-cover bg-[#efe7d8] shrink-0"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <a
                            href={p?.url ? withUtm(p.url) : "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => p && handleProductClick(p)}
                            className="block text-[12.5px] font-bold text-[#1c1917] leading-snug hover:underline"
                          >
                            {p?.title || `Product ${sp.product_id}`}
                          </a>
                          <p className="text-[11.5px] text-[#4b433b] mt-1 leading-snug">{sp.why_it_fits}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleChoose(sp.product_id, true)}
                        className="w-full py-2 rounded-xl text-[12px] font-bold bg-[#1c1917] text-white hover:opacity-90 cursor-pointer disabled:opacity-50"
                      >
                        Choose upgrade (+{fmtMoney(sym, sp.extra_cost)})
                      </button>
                    </article>
                  );
                })()}

                {pendingRejects.length > 0 && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleRefinePicks}
                    className="w-full py-2 rounded-xl border border-[#1c1917] text-[12px] font-bold text-[#1c1917] bg-white cursor-pointer"
                  >
                    Refresh picks (skip {pendingRejects.length})
                  </button>
                )}
              </div>
            )}

            {/* STAGE: BUNDLE */}
            {currentTurn.stage === "bundle" && bundleView && (
              <div className="space-y-3">
                {/* Hero */}
                <div
                  className="rounded-2xl border bg-white p-3.5 shadow-sm space-y-2"
                  style={{ borderColor: accent }}
                >
                  <GiftProductCard
                    product={bundleView.hero}
                    productId={currentTurn.bundle!.hero_product_id}
                    currencySymbol={sym}
                    accent={accent}
                    layout="row"
                    badge="Your Gift"
                    onProductClick={handleProductClick}
                  />
                </div>

                {/* Toggleable Add-ons */}
                {bundleView.addons.length > 0 && (
                  <div className="rounded-2xl border bg-white p-3.5 space-y-2.5" style={{ borderColor: "#e6dfd4" }}>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[12px] font-bold text-[#1c1917]">Complete the set (optional add-ons)</h3>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleSwapAddon()}
                        className="text-[11px] font-bold underline cursor-pointer disabled:opacity-50"
                        style={{ color: accent }}
                      >
                        Swap add-on
                      </button>
                    </div>
                    <div className="space-y-2">
                      {bundleView.addons.map((addon) => {
                        const prod = products[addon.product_id];
                        const included = !excludedAddonIds.includes(addon.product_id);
                        return (
                          <div
                            key={addon.product_id}
                            className="flex items-center gap-2.5 rounded-xl border p-2.5 transition-all"
                            style={{
                              borderColor: included ? hexToRgba(accent, 0.4) : "#e6dfd4",
                              backgroundColor: included ? hexToRgba(accent, 0.04) : "#faf8f4",
                              opacity: included ? 1 : 0.65,
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={included}
                              onChange={() => {
                                setExcludedAddonIds((prev) =>
                                  prev.includes(addon.product_id)
                                    ? prev.filter((id) => id !== addon.product_id)
                                    : [...prev, addon.product_id]
                                );
                              }}
                              aria-label={`Include add-on ${prod?.title || addon.product_id}`}
                              className="w-4 h-4 cursor-pointer shrink-0"
                              style={{ accentColor: accent }}
                            />
                            {prod?.image_url && (
                              <img
                                src={prod.image_url}
                                alt={prod.title}
                                loading="lazy"
                                className="w-11 h-11 rounded-lg object-cover bg-[#f4efe7] shrink-0"
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <a
                                href={prod?.url ? withUtm(prod.url) : "#"}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => prod && handleProductClick(prod)}
                                className="block text-[11.5px] font-semibold text-[#1c1917] leading-snug truncate hover:underline"
                              >
                                {prod?.title || `Add-on ${addon.product_id}`}
                              </a>
                              <p className="text-[10.5px] text-[#60564b] leading-snug line-clamp-2">{addon.why}</p>
                            </div>
                            <div className="text-right shrink-0 space-y-1">
                              {prod && (
                                <div className="text-[11.5px] font-bold tabular-nums" style={{ color: accent }}>
                                  +{fmtMoney(sym, prod.price_min)}
                                </div>
                              )}
                              <button
                                type="button"
                                disabled={loading}
                                onClick={() => handleSwapAddon(addon.product_id)}
                                className="text-[10px] font-semibold text-[#6d6256] hover:text-[#1c1917] underline cursor-pointer"
                              >
                                Swap
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Live Total vs Budget */}
                <div className="rounded-2xl border bg-white p-3.5 space-y-2.5" style={{ borderColor: "#e6dfd4" }}>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-medium text-[#6d6256]">
                        Bundle total ({1 + bundleView.activeAddons.length} item{bundleView.activeAddons.length === 0 ? "" : "s"})
                      </div>
                      <div className="text-[19px] font-bold tabular-nums text-[#1c1917]">
                        {fmtMoney(sym, bundleView.total)}
                      </div>
                    </div>
                    {bundleView.budgetMax !== null && bundleView.diff !== null && (
                      <span
                        className="text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap"
                        style={{
                          backgroundColor: bundleView.diff <= 0 ? "#e8f5ec" : "#fef3c7",
                          color: bundleView.diff <= 0 ? "#1f5b38" : "#92400e",
                        }}
                      >
                        {bundleView.diff <= 0
                          ? `Within ${fmtMoney(sym, bundleView.budgetMax)} budget`
                          : `+${fmtMoney(sym, bundleView.diff)} over ${fmtMoney(sym, bundleView.budgetMax)}`}
                      </span>
                    )}
                  </div>

                  {/* Personalization checklist */}
                  {currentTurn.bundle!.personalization_checklist?.length > 0 && (
                    <div className="rounded-xl bg-[#faf7f2] border border-[#ebe4d9] p-2.5 space-y-1">
                      <div className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#574f46]">
                        Before you order
                      </div>
                      <ul className="space-y-1">
                        {currentTurn.bundle!.personalization_checklist.map((item, i) => (
                          <li key={i} className="flex items-start gap-1.5 text-[11.5px] text-[#352f29] leading-snug">
                            <span style={{ color: accent }} aria-hidden="true">✓</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Delivery note */}
                  {currentTurn.bundle!.delivery_note && (
                    <p className="text-[11.5px] text-[#4b433b] leading-snug">{currentTurn.bundle!.delivery_note}</p>
                  )}

                  <div className="flex gap-2 pt-0.5">
                    <a
                      href={bundleView.checkoutHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        emit("checkout_click", {
                          hero_product_id: currentTurn.bundle!.hero_product_id,
                          addon_ids: bundleView.activeAddons.map((a) => a.product_id),
                          total_price: bundleView.total,
                          url: bundleView.checkoutHref,
                        })
                      }
                      className="flex-1 text-center py-2.5 px-4 rounded-xl text-[13px] font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
                      style={{ backgroundColor: accent }}
                    >
                      Checkout {fmtMoney(sym, bundleView.total)} ↗
                    </a>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleSwapAddon()}
                      className="px-3.5 py-2.5 rounded-xl border border-[#d8cfc2] bg-white text-[12px] font-semibold text-[#3f3831] hover:bg-[#f4efe7] cursor-pointer"
                    >
                      Swap add-on
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE: ANSWER */}
            {currentTurn.stage === "answer" && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    if (prevNonAnswerTurn) {
                      setCurrentTurn(prevNonAnswerTurn);
                      setPrevNonAnswerTurn(null);
                      setLastUserText("Back to gift picks");
                    } else {
                      sendEvent({ type: "chip", chip: "Show me my gift picks" }, "Back to gift picks");
                    }
                  }}
                  className="px-3.5 py-2 rounded-full text-[12px] font-bold text-white cursor-pointer shadow-sm"
                  style={{ backgroundColor: accent }}
                >
                  ← Back to gift picks
                </button>
              </div>
            )}

            {/* Nudge / steer chips */}
            {currentTurn.nudges?.length > 0 && currentTurn.stage !== "bundle" && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {currentTurn.nudges
                  .filter((n) => !(currentTurn.stage === "answer" && /back to gift picks/i.test(n)))
                  .map((nudge) => (
                    <button
                      key={nudge}
                      type="button"
                      disabled={loading}
                      onClick={() => handleChip(nudge)}
                      className="px-2.5 py-1.5 rounded-full border border-[#d8cfc2] bg-white text-[11.5px] font-medium text-[#3f3831] hover:border-[#1c1917] hover:bg-[#faf7f2] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {nudge}
                    </button>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Persistent free-text input bar */}
      <form
        onSubmit={handleFreeTextSubmit}
        className="px-3 py-2.5 bg-white border-t flex items-center gap-2 shrink-0"
        style={{ borderColor: "#e6dfd4" }}
      >
        <input
          type="text"
          value={freeText}
          onChange={(e) => setFreeText(e.target.value)}
          disabled={loading}
          placeholder={
            currentTurn
              ? "Refine budget, ask delivery, or describe what you want…"
              : "Or just type: e.g. anniversary gift for wife under ₹1500"
          }
          aria-label="Message the gift builder"
          className="flex-1 min-w-0 rounded-xl border border-[#d8cfc2] bg-[#faf8f4] px-3 py-2 text-[12.5px] text-[#1c1917] placeholder:text-[#8b7f72] focus:outline-none focus:bg-white"
        />
        <button
          type="submit"
          disabled={loading || !freeText.trim()}
          className="px-3.5 py-2 rounded-xl text-[12.5px] font-bold text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          style={{ backgroundColor: accent }}
        >
          Send
        </button>
      </form>
    </div>
  );
}

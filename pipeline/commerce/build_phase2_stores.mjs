// Build Phase 2 stores:
// - Onboard existing synthetic gifting stores: atelier_nomad, chai_and_craft, mitti_and_bloom (HELD OUT)
// - Create synthetic training vertical stores: soundcraft_eu (audio_gear, es-ES, €), trailform_us (outdoor_apparel, en-US, $)
// - Create HELD-OUT vertical store: rigforge_us (pc_build, en-US, $)
// Zero Gemini API calls needed. Run: node pipeline/commerce/build_phase2_stores.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "research", "commerce-data", "stores");
const rj = (p) => JSON.parse(readFileSync(p, "utf-8").replace(/^\uFEFF/, ""));
const wj = (p, d) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, JSON.stringify(d, null, 2)); };

function chunkText(text, max = 400) {
  const flat = String(text || "").replace(/\s+/g, " ").trim();
  if (flat.length <= max) return [flat];
  const sentences = flat.split(/(?<=[.!?])\s+(?=[A-Z0-9#*"(\-–])/);
  const out = [];
  let cur = "";
  for (const s of sentences) {
    if (s.length > max) {
      if (cur) out.push(cur), (cur = "");
      for (let i = 0; i < s.length; i += max) out.push(s.slice(i, i + max));
      continue;
    }
    if ((cur + " " + s).trim().length > max) out.push(cur.trim()), (cur = s);
    else cur = (cur + " " + s).trim();
  }
  if (cur) out.push(cur.trim());
  return out.filter((c) => c.length > 20);
}

// 1) Onboard existing synthetic gifting stores
const GIFT_STORES = {
  atelier_nomad: {
    name: "Atelier Nomad", domain: "ateliernomad.example", tagline: "Personalised leather journals, brass desk objects & travel keepsakes",
    brand_voice: "Understated, tactile, craft-minded gifting advisor.", prep_days: 3, shipping_fee: 99, free_over: 1999, std_days: 5,
  },
  chai_and_craft: {
    name: "Chai & Craft", domain: "chaiandcraft.example", tagline: "Artisanal tea blends, brassware & warm festive hampers",
    brand_voice: "Cozy, celebratory, nostalgic Indian gifting host.", prep_days: 2, shipping_fee: 0, free_over: null, std_days: 4,
  },
  mitti_and_bloom: {
    name: "Mitti & Bloom", domain: "mittiandbloom.example", tagline: "Handcrafted studio ceramics, soy candles & dried-botanical gift boxes",
    brand_voice: "Earthy, serene, thoughtful studio-craft gifting guide.", prep_days: 2, shipping_fee: 120, free_over: 1800, std_days: 5,
  },
};

for (const [slug, cfg] of Object.entries(GIFT_STORES)) {
  const srcDir = join(ROOT, "research", "gemma-data", "stores", slug);
  const offers = rj(join(srcDir, "offers.json"));
  const tags = rj(join(srcDir, "gift_tags.json"));
  const docs = rj(join(srcDir, "knowledge_docs.json"));
  const specs = {};
  for (const o of offers) {
    const t = tags[String(o.product_id)];
    if (!t) continue;
    const pers = t.personalization || "none";
    specs[String(o.product_id)] = {
      summary: t.gift_summary || null,
      role: t.role === "addon" ? "addon" : "primary",
      pack_qty: 1,
      prep_days: pers === "none" ? 0 : cfg.prep_days,
      export_flags: [],
      recipients: t.recipients || [],
      occasions: t.occasions || [],
      vibes: t.vibes || [],
      personalization: pers,
      requires_photo: pers === "photo" || pers === "photo_text",
    };
  }
  const chunks = [];
  const seen = new Set();
  for (const d of docs) {
    if (d.source === "auto_profile") continue;
    chunkText(d.content).forEach((text, i, arr) => {
      const k = text.toLowerCase().slice(0, 150);
      if (seen.has(k)) return;
      seen.add(k);
      chunks.push({ id: `${slug}-p${String(chunks.length + 1).padStart(3, "0")}`, topic: arr.length > 1 ? `${d.topic} (part ${i + 1})` : d.topic, text, source: d.source || "policy" });
    });
  }
  const outDir = join(OUT, slug);
  wj(join(outDir, "manifest.json"), {
    slug, name: cfg.name, domain: cfg.domain, locale: "en-IN", currency: "INR", currency_symbol: "₹",
    tagline: cfg.tagline, brand_voice: cfg.brand_voice, skills: ["gifting"],
    mode_weights: { taste: 0.8, tradeoff: 0.05, compatibility: 0.15 },
    fulfillment: {
      ship_from_country: "IN",
      domestic: { standard_days: cfg.std_days, express_days: null, express_fee: null, shipping_fee: cfg.shipping_fee, free_shipping_over: cfg.free_over },
      cod: null, international: null, postal_table: null, same_day: null,
    },
    data: {
      offers: `research/gemma-data/stores/${slug}/offers.json`,
      specs: `research/commerce-data/stores/${slug}/specs.json`,
      policies: `research/commerce-data/stores/${slug}/policy_chunks.json`,
    },
    adapter: null,
  });
  wj(join(outDir, "specs.json"), specs);
  wj(join(outDir, "policy_chunks.json"), chunks);
  console.log(`Onboarded ${slug}: ${offers.length} offers, ${Object.keys(specs).length} specs, ${chunks.length} chunks`);
}

function makeOffer(id, title, price, currency, tags, desc, options = [], avail = true, vendor = "") {
  return {
    product_id: String(id), title, url: `https://example.com/products/${id}`, vendor,
    currency, price_min: price, price_max: price, available: avail, options, tags,
    image_url: null, description_text: desc,
  };
}

// 2) Synthetic training store: soundcraft_eu (audio_gear, es-ES, €)
const scItems = [
  ["sc-01", "Solano Studio Open 250Ω", 159, ["open-back", "studio", "mixing", "250ohm", "wired"], "Open-back reference studio headphones (250Ω) with wide soundstage and velour pads. Terminates in 3.5mm with 6.35mm screw-on adapter. Needs a headphone amp or audio interface for phones/laptops.", { product_type: "headphone_over_ear", design: "open_back", impedance_ohm: 250, connector: "3.5mm", wireless: false, anc: false, has_mic: false, low_latency_dongle: false, sound_signature: "neutral", role: "primary", summary: "250Ω open-back reference headphones for mixing and critical home listening" }],
  ["sc-02", "Solano Studio Open 32Ω", 149, ["open-back", "studio", "32ohm", "wired"], "Easy-to-drive 32Ω open-back headphones for home music listening and casual mixing directly from laptops or phones. Natural neutral tuning, 235g weight.", { product_type: "headphone_over_ear", design: "open_back", impedance_ohm: 32, connector: "3.5mm", wireless: false, anc: false, has_mic: false, low_latency_dongle: false, sound_signature: "neutral", role: "primary", summary: "32Ω open-back headphones that plug straight into a laptop" }],
  ["sc-03", "Solano Closed Pro 80Ω", 139, ["closed-back", "studio", "tracking", "isolation"], "Closed-back studio monitor headphones (80Ω) with strong passive isolation for vocal tracking and noisy offices. Detachable 3.5mm cable.", { product_type: "headphone_over_ear", design: "closed_back", impedance_ohm: 80, connector: "3.5mm", wireless: false, anc: false, has_mic: false, low_latency_dongle: false, sound_signature: "neutral", role: "primary", summary: "Isolating 80Ω closed-back monitors for offices and recording" }],
  ["sc-04", "Norte QuietWave ANC", 219, ["anc", "bluetooth", "commute", "wireless", "travel"], "Over-ear Bluetooth ANC wireless headphones with 38h battery, multipoint pairing, built-in mic for calls, and 3.5mm backup cable. Warm balanced sound.", { product_type: "headphone_over_ear", design: "anc_wireless", impedance_ohm: 32, connector: "bluetooth", wireless: true, anc: true, has_mic: true, low_latency_dongle: false, sound_signature: "warm", role: "primary", summary: "ANC wireless headphones for quiet commuting, flights and office calls" }],
  ["sc-05", "Norte Commute Lite ANC", 119, ["anc", "bluetooth", "commute", "budget"], "Affordable lightweight ANC wireless headphones (210g) with 28h battery, clear voice mic and USB-C fast charging. Slightly bass-boosted tuning.", { product_type: "headphone_over_ear", design: "anc_wireless", impedance_ohm: 32, connector: "bluetooth", wireless: true, anc: true, has_mic: true, low_latency_dongle: false, sound_signature: "bass_boosted", role: "primary", summary: "Budget-friendly ANC wireless over-ears for daily metro commutes" }],
  ["sc-06", "Vela Reference HD 300Ω", 299, ["open-back", "audiophile", "300ohm", "6.35mm"], "Flagship 300Ω open-back audiophile headphones with airy midrange and 6.35mm cable. Requires a dedicated desktop DAC/amp or interface.", { product_type: "headphone_over_ear", design: "open_back", impedance_ohm: 300, connector: "6.35mm", wireless: false, anc: false, has_mic: false, low_latency_dongle: false, sound_signature: "neutral", role: "primary", summary: "300Ω flagship open-back headphones for dedicated desktop amps" }],
  ["sc-07", "Vela Planar Studio 150Ω", 349, ["open-back", "planar", "150ohm", "balanced"], "Planar magnetic open-back headphones (150Ω) for ultra-fast bass transient detail. Includes balanced 4.4mm and 6.35mm cables.", { product_type: "headphone_over_ear", design: "open_back", impedance_ohm: 150, connector: "balanced_4.4mm", wireless: false, anc: false, has_mic: false, low_latency_dongle: false, sound_signature: "neutral", role: "primary", summary: "150Ω planar open-backs for mastering detail with balanced amp" }],
  ["sc-08", "Mira Closed Bass 32Ω", 89, ["closed-back", "budget", "wired", "32ohm"], "Punchy closed-back headphones (32Ω) that isolate well on buses and run loudly from any phone. Foldable design.", { product_type: "headphone_over_ear", design: "closed_back", impedance_ohm: 32, connector: "3.5mm", wireless: false, anc: false, has_mic: false, low_latency_dongle: false, sound_signature: "v_shaped", role: "primary", summary: "Foldable 32Ω closed-back headphones for everyday travel and fun bass" }],
  ["sc-09", "Pulso Low-Lag Gaming 2.4GHz", 129, ["gaming", "wireless", "2.4ghz", "mic", "low-latency"], "Closed-back wireless gaming headset with 2.4GHz USB-C low-latency dongle (<18ms), flip-to-mute boom mic, and Bluetooth dual mode.", { product_type: "headphone_over_ear", design: "closed_back", impedance_ohm: 32, connector: "2.4ghz_dongle", wireless: true, anc: false, has_mic: true, low_latency_dongle: true, sound_signature: "v_shaped", role: "primary", summary: "Low-latency 2.4GHz gaming headset with boom mic for PC and console" }],
  ["sc-10", "Pulso Wired Esports 32Ω", 79, ["gaming", "wired", "mic", "3.5mm"], "Zero-latency wired closed-back gaming headset (32Ω) with detachable cardioid boom mic and breathable fabric pads.", { product_type: "headphone_over_ear", design: "closed_back", impedance_ohm: 32, connector: "3.5mm", wireless: false, anc: false, has_mic: true, low_latency_dongle: false, sound_signature: "neutral", role: "primary", summary: "Wired 32Ω gaming headset with clear mic and zero lag" }],
  ["sc-11", "Brisa On-Ear Classic 32Ω", 65, ["on-ear", "retro", "lightweight", "wired"], "Featherweight 125g retro on-ear headphones with warm midrange and inline mic. Great for walking and podcasts.", { product_type: "headphone_on_ear", design: "closed_back", impedance_ohm: 32, connector: "3.5mm", wireless: false, anc: false, has_mic: true, low_latency_dongle: false, sound_signature: "warm", role: "primary", summary: "Lightweight retro on-ear headphones for podcasts and casual walks" }],
  ["sc-12", "Alba In-Ear Monitor IEM-1", 49, ["iem", "wired", "budget", "isolation"], "Single dynamic-driver wired IEM with snug ear-hook fit, passive -26dB isolation, and detachable 3.5mm cable. Warm balanced sound.", { product_type: "iem", design: "in_ear", impedance_ohm: 24, connector: "3.5mm", wireless: false, anc: false, has_mic: false, low_latency_dongle: false, sound_signature: "warm", role: "primary", summary: "Affordable isolating wired IEMs for commuting or stage monitoring" }],
  ["sc-13", "Alba In-Ear Monitor Pro Dual", 109, ["iem", "wired", "stage", "detail"], "Dual-driver hybrid IEM tuned for crisp vocal clarity and tight sub-bass. Includes 3.5mm cable and silicone/foam tips.", { product_type: "iem", design: "in_ear", impedance_ohm: 28, connector: "3.5mm", wireless: false, anc: false, has_mic: false, low_latency_dongle: false, sound_signature: "neutral", role: "primary", summary: "Hybrid dual-driver IEMs for detailed monitoring and travel" }],
  ["sc-14", "Alba USB-C Commute IEM", 39, ["iem", "usb-c", "mic", "calls"], "USB-C wired earbuds with inline mic and controls for phones/laptops without a headphone jack.", { product_type: "iem", design: "in_ear", impedance_ohm: 16, connector: "usb_c", wireless: false, anc: false, has_mic: true, low_latency_dongle: false, sound_signature: "warm", role: "primary", summary: "USB-C wired earphones with mic for calls and jackless phones" }],
  ["sc-15", "Klang Pocket USB-C DAC/Amp", 69, ["dac", "amp", "portable", "usb-c"], "Compact USB-C dongle DAC/amp delivering 280mW at 32Ω (drives up to 300Ω headphones cleanly from phone or laptop). 3.5mm output.", { product_type: "dac_amp", design: "solid_state", connector: "usb_c", wireless: false, anc: false, has_mic: false, max_output_mw: 280, role: "addon", summary: "Portable USB-C DAC/amp that drives 150–300Ω headphones from laptops/phones" }],
  ["sc-16", "Klang Desk DAC/Amp D1", 129, ["dac", "amp", "desktop", "usb-c", "6.35mm"], "Desktop USB-C DAC/amp with 3.5mm + 6.35mm outputs, physical volume knob, and 650mW output (easily powers 250–300Ω studio cans).", { product_type: "dac_amp", design: "solid_state", connector: "usb_c", wireless: false, anc: false, has_mic: false, max_output_mw: 650, role: "primary", summary: "Desktop DAC/amp with 6.35mm jack for high-impedance studio headphones" }],
  ["sc-17", "Klang Balanced Amp Pro", 199, ["dac", "amp", "balanced", "4.4mm"], "Desktop balanced DAC/amp with 4.4mm Pentaconn + 6.35mm outputs and 1200mW power for planar and 300Ω headphones.", { product_type: "dac_amp", design: "solid_state", connector: "balanced_4.4mm", wireless: false, anc: false, has_mic: false, max_output_mw: 1200, role: "primary", summary: "Balanced 4.4mm desktop amp for planar magnetic and flagship headphones" }],
  ["sc-18", "Voz USB-C Podcast Mic", 79, ["mic", "usb-c", "podcast", "calls"], "Plug-and-play cardioid USB-C microphone with mute button, gain knob and zero-latency 3.5mm headphone monitor jack. Works directly with laptops.", { product_type: "microphone", design: "dynamic", connector: "usb_c", wireless: false, anc: false, has_mic: true, role: "primary", summary: "Plug-and-play USB-C dynamic mic for podcasts, calls and streaming" }],
  ["sc-19", "Voz Condenser USB Mini", 59, ["mic", "usb-c", "streaming", "budget"], "Compact USB-C condenser mic ideal for quiet home offices and video calls. Includes desk tripod.", { product_type: "microphone", design: "condenser", connector: "usb_c", wireless: false, anc: false, has_mic: true, role: "primary", summary: "Compact USB-C condenser mic for quiet desk calls and voiceovers" }],
  ["sc-20", "Voz Studio XLR Dynamic", 119, ["mic", "xlr", "broadcast", "studio"], "Broadcast-grade XLR dynamic microphone with strong room-noise rejection. Requires an XLR audio interface or preamp (not direct USB).", { product_type: "microphone", design: "dynamic", connector: "xlr", wireless: false, anc: false, has_mic: true, role: "primary", summary: "Broadcast XLR dynamic mic (requires audio interface/preamp)" }],
  ["sc-21", "Voz Studio XLR Condenser", 149, ["mic", "xlr", "vocals", "condenser"], "Large-diaphragm XLR condenser mic for treated studios and vocal recording. Requires 48V phantom power from an audio interface.", { product_type: "microphone", design: "condenser", connector: "xlr", wireless: false, anc: false, has_mic: true, role: "primary", summary: "Studio XLR condenser mic needing a 48V audio interface" }],
  ["sc-22", "Norte ANC Earbuds Pocket", 99, ["tws", "anc", "bluetooth", "commute"], "Compact true-wireless ANC earbuds with transparency mode, IPX4 splash resistance and 26h case battery.", { product_type: "iem", design: "anc_wireless", impedance_ohm: 16, connector: "bluetooth", wireless: true, anc: true, has_mic: true, low_latency_dongle: false, sound_signature: "warm", role: "primary", summary: "Compact ANC true-wireless earbuds for commuting and gym" }],
  ["sc-23", "Norte Sport TWS", 79, ["tws", "bluetooth", "sport", "ipx7"], "Secure wing-tip Bluetooth earbuds (IPX7 waterproof) for running. No ANC for outdoor traffic awareness.", { product_type: "iem", design: "in_ear", impedance_ohm: 16, connector: "bluetooth", wireless: true, anc: false, has_mic: true, low_latency_dongle: false, sound_signature: "bass_boosted", role: "primary", summary: "Waterproof secure-fit wireless earbuds for running" }],
  ["sc-24", "6.35mm to 3.5mm Gold Adapter", 9, ["adapter", "cable", "6.35mm", "3.5mm"], "Gold-plated TRS adapter to connect 6.35mm studio headphones to a 3.5mm jack.", { product_type: "accessory", design: "accessory", connector: "3.5mm", role: "addon", summary: "Gold TRS adapter for 6.35mm plugs into 3.5mm jacks" }],
  ["sc-25", "Replacement Velour Earpads (Solano)", 24, ["earpads", "replacement", "comfort"], "Soft breathable velour replacement earpads for Solano Studio Open/Closed series.", { product_type: "earpads", design: "accessory", role: "accessory", summary: "Breathable velour replacement earpads for Solano headphones" }],
  ["sc-26", "Coiled 3m Studio Cable (3.5mm)", 19, ["cable", "replacement", "wired"], "Durable coiled 3m replacement cable with locking 3.5mm plug and 6.35mm adapter.", { product_type: "cable", design: "accessory", connector: "3.5mm", role: "accessory", summary: "Coiled 3m replacement cable for studio headphones" }],
  ["sc-27", "Balanced 4.4mm Cable (1.5m)", 35, ["cable", "balanced", "4.4mm"], "Braided 1.5m balanced 4.4mm upgrade cable for Vela Planar and compatible amps.", { product_type: "cable", design: "accessory", connector: "balanced_4.4mm", role: "accessory", summary: "Balanced 4.4mm braided cable for desktop amps" }],
  ["sc-28", "Hard EVA Headphone Case", 29, ["case", "travel", "protection"], "Crush-resistant zippered travel case fitting most over-ear headphones.", { product_type: "accessory", design: "accessory", role: "accessory", summary: "Hard travel case for over-ear headphones" }],
  ["sc-29", "Foam Boom Pop Filter", 14, ["mic", "pop-filter", "accessory"], "Dual-layer acoustic pop filter that reduces plosives on USB and XLR mics.", { product_type: "accessory", design: "accessory", role: "addon", summary: "Pop filter to clean up P/B plosives on microphones" }],
  ["sc-30", "Desktop Boom Arm Pro", 45, ["mic", "arm", "desk"], "Steel articulated mic boom arm with clamp mount and cable channels (supports up to 1.2 kg).", { product_type: "accessory", design: "accessory", role: "addon", summary: "Articulated steel mic boom arm for cleaner desk recordings" }],
  ["sc-31", "Audio Interface Duo 2x2 USB-C", 139, ["interface", "xlr", "48v", "usb-c"], "2-in/2-out USB-C audio interface with 48V phantom power for XLR mics and a clean headphone amp (drives up to 250Ω).", { product_type: "dac_amp", design: "solid_state", connector: "xlr", wireless: false, anc: false, has_mic: false, max_output_mw: 350, role: "primary", summary: "USB-C 2x2 audio interface powering XLR mics and 250Ω headphones" }],
  ["sc-32", "Solano Studio Open 250Ω — B-Stock", 129, ["open-back", "studio", "b-stock"], "Refurbished B-stock 250Ω open-back headphones with full 2-year warranty.", { product_type: "headphone_over_ear", design: "open_back", impedance_ohm: 250, connector: "3.5mm", wireless: false, anc: false, has_mic: false, low_latency_dongle: false, sound_signature: "neutral", role: "primary", summary: "Refurbished 250Ω open-back studio cans at a lower price" }],
  ["sc-33", "USB-C Splitter (Charge + 3.5mm)", 18, ["adapter", "usb-c", "phone"], "Pass-through USB-C adapter to charge your phone while listening on 3.5mm wired headphones.", { product_type: "accessory", design: "accessory", connector: "usb_c", role: "addon", summary: "USB-C adapter for simultaneous charging and wired listening" }],
  ["sc-34", "Memory Foam Earpad Upgrade", 22, ["earpads", "isolation", "closed-back"], "Plush memory-foam pads that boost passive isolation on closed-back headphones.", { product_type: "earpads", design: "accessory", role: "accessory", summary: "Memory-foam pads for extra isolation and comfort" }],
  ["sc-35", "Acoustic Isolation Desk Pad", 32, ["desk", "studio", "accessory"], "Dense foam monitor pad reducing desk vibration for clearer audio.", { product_type: "accessory", design: "accessory", role: "accessory", summary: "Desk pad reducing vibration under studio gear" }],
];

const scOffers = scItems.map(([id, title, price, tags, desc]) => makeOffer(id, title, price, "EUR", tags, desc, [], true, "SoundCraft"));
const scSpecs = Object.fromEntries(scItems.map(([id, , , , , sp]) => [id, { pack_qty: 1, prep_days: 0, export_flags: [], ...sp }]));
const scPolicies = [
  { id: "sc-p001", topic: "Envío / Shipping – UE gratis desde 100€", text: "Free standard EU shipping on orders of €100 or more (2–4 business days in Spain, 3–6 days across EU). Orders under €100 have a €6.90 flat shipping fee. Prices include IVA/VAT.", source: "policy" },
  { id: "sc-p002", topic: "Devoluciones / Returns – 14–30 días", text: "EU statutory withdrawal gives 14 days, and SoundCraft extends returns to 30 days in original packaging. For hygiene reasons, opened IEM ear tips must be unused or swapped for sealed spares; defective items are always covered.", source: "policy" },
  { id: "sc-p003", topic: "Garantía / Warranty – 2 años", text: "All SoundCraft headphones, mics and DAC/amps include a 2-year EU legal warranty covering manufacturing defects (including B-Stock). Contact support@soundcraft.example with your order number and issue details.", source: "policy" },
  { id: "sc-p004", topic: "Envío internacional / International lithium note", text: "We ship across the EU (Spain, Germany, France, Italy, Portugal, Netherlands). Note: Bluetooth headphones with lithium batteries ship by EU ground courier; express air outside EU is restricted for standalone batteries.", source: "policy" },
  { id: "sc-p005", topic: "Impedancia / Power guide", text: "Phones and basic laptops cleanly power headphones up to 80Ω. For 150Ω, 250Ω or 300Ω models, pair with a USB DAC/amp (Klang Pocket or Desk D1) or an audio interface.", source: "faq" },
  { id: "sc-p006", topic: "Micrófonos / USB vs XLR", text: "USB-C mics plug directly into laptops/phones. XLR mics require an audio interface (like Audio Interface Duo 2x2) and condenser XLR mics need 48V phantom power.", source: "faq" },
];
wj(join(OUT, "soundcraft_eu", "manifest.json"), {
  slug: "soundcraft_eu", name: "SoundCraft EU", domain: "soundcraft.example", locale: "es-ES", currency: "EUR", currency_symbol: "€",
  tagline: "Studio headphones, ANC travel gear, USB/XLR mics & DAC/amps shipped across Europe",
  brand_voice: "Helpful, crisp audio specialist; explains tradeoffs plainly without audiophile jargon.",
  skills: ["audio_gear"], mode_weights: { taste: 0.25, tradeoff: 0.45, compatibility: 0.3 },
  fulfillment: { ship_from_country: "ES", domestic: { standard_days: 3, express_days: 1, express_fee: 9.9, shipping_fee: 6.9, free_shipping_over: 100 }, cod: { enabled: false }, international: { allowed: true, countries: ["DE", "FR", "IT", "PT", "NL", "BE", "AT"], blocked_flags: ["lithium_battery"], days: 5, note: "EU ground shipping only for battery-containing wireless gear." }, postal_table: null, same_day: null },
  data: { offers: "research/commerce-data/stores/soundcraft_eu/offers.json", specs: "research/commerce-data/stores/soundcraft_eu/specs.json", policies: "research/commerce-data/stores/soundcraft_eu/policy_chunks.json" },
  adapter: null,
});
wj(join(OUT, "soundcraft_eu", "offers.json"), scOffers);
wj(join(OUT, "soundcraft_eu", "specs.json"), scSpecs);
wj(join(OUT, "soundcraft_eu", "policy_chunks.json"), scPolicies);

// 3) Synthetic training store: trailform_us (outdoor_apparel, en-US, $)
const tfItems = [
  ["tf-01", "Cascade 3L Rain Shell (28k mm)", 249, ["rain-shell", "waterproof", "28k", "hiking", "minimalist"], "3-layer breathable waterproof shell rated 28,000mm hydrostatic head. Taped seams, pit zips, helmet-compatible hood. 12 oz, regular fit for layering.", { product_type: "rain_shell", waterproof_mm: 28000, temp_rating_f: 48, weight_oz: 12, layer: "outer", style: "technical", breathable: true, packable: true, fit: "regular", role: "primary", summary: "Heavy-rain 28,000mm breathable 3L shell built for stormy hikes" }],
  ["tf-02", "Drizzle Packable Shell (15k mm)", 139, ["rain-shell", "packable", "city", "minimalist"], "Clean minimalist waterproof rain jacket (15,000mm) that packs into its chest pocket. 8.5 oz, great for city commutes and day hikes.", { product_type: "rain_shell", waterproof_mm: 15000, temp_rating_f: 52, weight_oz: 8.5, layer: "outer", style: "minimalist", breathable: true, packable: true, fit: "regular", role: "primary", summary: "Ultralight 15k mm packable rain shell with clean city styling" }],
  ["tf-03", "Mist Wind & Shower Anorak (3k mm)", 89, ["windbreaker", "light-rain", "bright", "running"], "Lightweight water-resistant windbreaker (3,000mm DWR only — handles light drizzle, NOT sustained heavy rain). 5.2 oz, trim fit.", { product_type: "rain_shell", waterproof_mm: 3000, temp_rating_f: 55, weight_oz: 5.2, layer: "outer", style: "bright", breathable: true, packable: true, fit: "trim", role: "primary", summary: "Featherweight windbreaker for light drizzle and breezy runs" }],
  ["tf-04", "Metro Trench Rain Coat (12k mm)", 179, ["rain-shell", "city", "minimalist", "commute"], "Thigh-length matte waterproof commuter coat (12,000mm) that dresses up cleanly over office wear. Relaxed fit.", { product_type: "rain_shell", waterproof_mm: 12000, temp_rating_f: 45, weight_oz: 16, layer: "outer", style: "minimalist", breathable: true, packable: false, fit: "relaxed", role: "primary", summary: "City-ready waterproof trench coat (12k mm) for office commutes" }],
  ["tf-05", "Alpine Ridge Down Parka (10°F)", 299, ["down", "winter", "insulated", "cold"], "800-fill RDS down parka rated to 10°F. DWR shell (not fully waterproof in heavy rain — layer a shell in sleet/rain). 19 oz.", { product_type: "insulated_jacket", waterproof_mm: 2000, temp_rating_f: 10, weight_oz: 19, layer: "outer", style: "technical", breathable: false, packable: true, fit: "relaxed", role: "primary", summary: "Warm 800-fill down parka rated to 10°F for dry cold winters" }],
  ["tf-06", "WetCloud Synthetic Jacket (25°F)", 199, ["synthetic", "insulated", "wet-weather", "hiking"], "Recycled synthetic insulation stays warm even when damp, rated to 25°F. 5,000mm weather-resistant face fabric. 13.5 oz.", { product_type: "insulated_jacket", waterproof_mm: 5000, temp_rating_f: 25, weight_oz: 13.5, layer: "outer", style: "earth_tone", breathable: true, packable: true, fit: "regular", role: "primary", summary: "Damp-friendly synthetic insulated jacket rated to 25°F" }],
  ["tf-07", "City Puffer Light (38°F)", 149, ["insulated", "city", "minimalist", "lightweight"], "Sleek matte-finish puffer rated to 38°F for brisk autumn errands and mild winter commutes. Not waterproof.", { product_type: "insulated_jacket", waterproof_mm: 500, temp_rating_f: 38, weight_oz: 11, layer: "outer", style: "minimalist", breathable: false, packable: true, fit: "trim", role: "primary", summary: "Sleek lightweight puffer (38°F) for crisp dry city days" }],
  ["tf-08", "GridFleece Midlayer Pullover", 79, ["fleece", "midlayer", "breathable", "hiking"], "Breathable grid-fleece half-zip adding ~15°F of warmth under a shell or parka. 8.8 oz, trim layering fit.", { product_type: "fleece_midlayer", waterproof_mm: 0, temp_rating_f: 45, weight_oz: 8.8, layer: "mid", style: "earth_tone", breathable: true, packable: false, fit: "trim", role: "addon", summary: "Breathable grid fleece adding ~15°F under shells" }],
  ["tf-09", "CloudPile Classic Fleece Jacket", 95, ["fleece", "casual", "warm", "classic"], "Plush high-pile full-zip fleece jacket for camp nights and casual everyday warmth. Relaxed fit.", { product_type: "fleece_midlayer", waterproof_mm: 0, temp_rating_f: 40, weight_oz: 14, layer: "mid", style: "classic", breathable: true, packable: false, fit: "relaxed", role: "primary", summary: "Cozy plush fleece for camp evenings and layering" }],
  ["tf-10", "Merino 200 Base Layer Crew", 68, ["merino", "base-layer", "odor-resistant", "hiking"], "100% 200gsm merino wool crew neck — regulates warmth, resists odor for multi-day hikes, dries fast. Trim fit.", { product_type: "base_layer", waterproof_mm: 0, weight_oz: 6.5, layer: "base", style: "minimalist", breathable: true, packable: true, fit: "trim", role: "addon", summary: "200gsm merino wool base layer for moisture control and warmth" }],
  ["tf-11", "Merino 260 Thermal Tights", 72, ["merino", "base-layer", "winter", "cold"], "Heavyweight 260gsm merino wool bottom layer for sub-freezing commutes and winter hikes.", { product_type: "base_layer", waterproof_mm: 0, weight_oz: 7.2, layer: "base", style: "minimalist", breathable: true, packable: true, fit: "trim", role: "addon", summary: "Heavyweight 260gsm merino tights for cold winter days" }],
  ["tf-12", "Synthetic Active Base Tee", 34, ["base-layer", "running", "budget"], "Fast-wicking recycled polyester long-sleeve base for high-output trail running.", { product_type: "base_layer", waterproof_mm: 0, weight_oz: 4.5, layer: "base", style: "technical", breathable: true, packable: true, fit: "trim", role: "addon", summary: "Quick-dry wicking base layer for high-output hikes/runs" }],
  ["tf-13", "Summit Waterproof Boot (GTX)", 179, ["boots", "waterproof", "hiking", "ankle-support"], "Mid-cut waterproof leather/mesh hiking boot with Vibram lug sole and ankle support. 20,000mm membrane. Check US/UK/EU sizing chart.", { product_type: "hiking_boot", waterproof_mm: 20000, weight_oz: 28, layer: "footwear", style: "earth_tone", breathable: true, packable: false, fit: "regular", role: "primary", summary: "Supportive waterproof mid-cut hiking boot for muddy trails" }],
  ["tf-14", "TrailStride Mesh Runner", 125, ["shoes", "trail-running", "breathable", "lightweight"], "Fast breathable non-waterproof trail runner for dry summer paths and travel walking.", { product_type: "trail_shoe", waterproof_mm: 0, weight_oz: 18, layer: "footwear", style: "bright", breathable: true, packable: false, fit: "trim", role: "primary", summary: "Breathable lightweight trail shoe for dry warm terrain" }],
  ["tf-15", "RainBoot Chelsea City (25k mm)", 109, ["boots", "city", "rain", "minimalist"], "Sleek ankle waterproof Chelsea boot for wet city sidewalks.", { product_type: "hiking_boot", waterproof_mm: 25000, weight_oz: 24, layer: "footwear", style: "minimalist", breathable: false, packable: false, fit: "regular", role: "primary", summary: "Minimalist waterproof Chelsea boot for rainy city walks" }],
  ["tf-16", "DayTrek 22L Pack", 99, ["backpack", "day-hike", "22l"], "Lightweight 22L daypack with rain cover pocket and hydration sleeve.", { product_type: "backpack", waterproof_mm: 3000, weight_oz: 21, layer: "pack", style: "earth_tone", role: "primary", summary: "22L daypack sized for layers, snacks and water" }],
  ["tf-17", "RidgeLine 45L Backpacking Pack", 189, ["backpack", "backpacking", "45l"], "Adjustable-torso 45L pack with ventilated frame and built-in 10k mm rain cover.", { product_type: "backpack", waterproof_mm: 10000, weight_oz: 46, layer: "pack", style: "technical", role: "primary", summary: "45L multi-day backpacking pack with included rain cover" }],
  ["tf-18", "Merino Beanie Hat", 28, ["hat", "merino", "warm", "winter"], "Soft itch-free merino wool cuff beanie. Packs flat in any pocket.", { product_type: "accessory", layer: "accessory", style: "earth_tone", role: "addon", summary: "Warm merino beanie for chilly mornings" }],
  ["tf-19", "Thermal Waterproof Gloves", 48, ["gloves", "waterproof", "winter"], "Insulated windproof/waterproof gloves with touchscreen fingertips (down to 20°F).", { product_type: "accessory", waterproof_mm: 10000, temp_rating_f: 20, layer: "accessory", style: "technical", role: "addon", summary: "Waterproof insulated touchscreen gloves for cold rain/snow" }],
  ["tf-20", "Merino Hiking Socks (2-Pack)", 32, ["socks", "merino", "hiking", "pack"], "Cushioned merino crew socks (pack of 2 pairs) preventing blisters on long hikes.", { product_type: "accessory", pack_qty: 2, layer: "accessory", style: "earth_tone", role: "addon", summary: "2-pack cushioned merino hiking socks" }],
  ["tf-21", "Pack Rain Cover (30-50L)", 22, ["rain-cover", "backpack", "waterproof"], "Elasticated 15,000mm waterproof pack cover fitting 30–50L backpacks.", { product_type: "accessory", waterproof_mm: 15000, layer: "accessory", style: "bright", role: "addon", summary: "Waterproof 15k mm cover keeping backpacks dry in downpours" }],
  ["tf-22", "DWR Wash-In Reproofer", 18, ["care", "waterproof", "maintenance"], "Restores water-beading DWR finish on technical rain shells and jackets.", { product_type: "accessory", layer: "accessory", style: "technical", role: "accessory", summary: "Wash-in care treatment restoring rain-shell water beading" }],
  ["tf-23", "Compact Travel Umbrella", 34, ["umbrella", "city", "rain"], "Wind-vented compact umbrella for city showers.", { product_type: "accessory", waterproof_mm: 20000, layer: "accessory", style: "minimalist", role: "addon", summary: "Wind-resistant compact umbrella for city commutes" }],
  ["tf-24", "Softshell Stretch Jacket (1k mm)", 129, ["softshell", "hiking", "breathable", "windproof"], "Super stretchy wind-blocking softshell for dry alpine hikes (1,000mm — NOT for heavy rain). Rated ~40°F with fleece underneath.", { product_type: "insulated_jacket", waterproof_mm: 1000, temp_rating_f: 42, weight_oz: 14, layer: "outer", style: "technical", breathable: true, packable: false, fit: "regular", role: "primary", summary: "Stretchy breathable windproof softshell for dry hikes" }],
  ["tf-25", "Down Vest Core (42°F)", 109, ["vest", "down", "layering", "minimalist"], "Packable 750-fill down vest to warm your core under a rain shell.", { product_type: "fleece_midlayer", waterproof_mm: 500, temp_rating_f: 42, weight_oz: 7, layer: "mid", style: "minimalist", breathable: false, packable: true, fit: "trim", role: "addon", summary: "Packable core-warming down vest for easy layering" }],
  ["tf-26", "SunHoodie UPF 50", 58, ["base-layer", "summer", "hiking", "breathable"], "Ultra-breathable UPF 50 sun hoodie for bright high-elevation summer trails.", { product_type: "base_layer", waterproof_mm: 0, weight_oz: 5.5, layer: "base", style: "bright", breathable: true, packable: true, fit: "relaxed", role: "primary", summary: "Breathable UPF 50 sun hoodie for warm exposed trails" }],
  ["tf-27", "Micro-Grip Trail Gaiters", 26, ["gaiters", "hiking", "accessory"], "Debris and mud ankle gaiters for dusty or wet trail shoes.", { product_type: "accessory", layer: "accessory", style: "technical", role: "accessory", summary: "Low-cut gaiters keeping mud and pebbles out of shoes" }],
  ["tf-28", "Ultralight Rain Pants (15k mm)", 95, ["rain-pants", "waterproof", "hiking"], "Side-zip waterproof overpants (15,000mm) you can pull on over boots in a storm. 6.8 oz.", { product_type: "rain_shell", waterproof_mm: 15000, temp_rating_f: 50, weight_oz: 6.8, layer: "outer", style: "technical", breathable: true, packable: true, fit: "relaxed", role: "addon", summary: "Packable 15k mm waterproof overpants with boot zippers" }],
  ["tf-29", "Canvas Weekender Duffel 35L", 115, ["bag", "travel", "classic"], "Waxed canvas 35L travel duffel (light water resistance only).", { product_type: "backpack", waterproof_mm: 1500, weight_oz: 34, layer: "pack", style: "classic", role: "primary", summary: "Waxed canvas 35L weekend duffel with classic heritage look" }],
  ["tf-30", "Alpine Shell Bright Signal (28k)", 259, ["rain-shell", "28k", "bright", "visibility"], "High-visibility rescue-orange 28,000mm 3L storm shell for ridge hikes and heavy downpours.", { product_type: "rain_shell", waterproof_mm: 28000, temp_rating_f: 48, weight_oz: 12.2, layer: "outer", style: "bright", breathable: true, packable: true, fit: "regular", role: "primary", summary: "High-visibility 28k mm storm shell for severe rain" }],
];

const tfOffers = tfItems.map(([id, title, price, tags, desc]) => makeOffer(id, title, price, "USD", tags, desc, [{ name: "Size", values: ["S", "M", "L", "XL"] }], true, "TrailForm"));
const tfSpecs = Object.fromEntries(tfItems.map(([id, , , , , sp]) => [id, { pack_qty: sp.pack_qty || 1, prep_days: 0, export_flags: [], ...sp }]));
const tfPolicies = [
  { id: "tf-p001", topic: "Shipping – Free over $100", text: "Free US ground shipping on orders of $100 or more (3–5 business days in contiguous US). Under $100 is $7.95 flat. Expedited 2-day air is $19.", source: "policy" },
  { id: "tf-p002", topic: "Returns – 60-day trial", text: "Free returns and size exchanges within 60 days of delivery on unworn items with tags attached. Final-sale clearance items cannot be returned.", source: "policy" },
  { id: "tf-p003", topic: "Sizing – US/UK/EU conversion", text: "Apparel follows standard US sizing; pick Regular or Relaxed if layering over thick fleece. Footwear converts roughly: EU = US Men's + 33, UK = US Men's - 1.", source: "faq" },
  { id: "tf-p004", topic: "Waterproof ratings guide", text: "DWR / <5,000mm resists light drizzle only. 10,000–15,000mm handles steady rain and city commutes. 28,000mm 3-layer shells are built for sustained heavy mountain storms.", source: "faq" },
  { id: "tf-p005", topic: "Warranty – Repair guarantee", text: "Manufacturing seam/zipper defects are covered for 3 years; we offer paid patch/zipper repairs after that to keep gear on the trail longer.", source: "policy" },
];
wj(join(OUT, "trailform_us", "manifest.json"), {
  slug: "trailform_us", name: "TrailForm", domain: "trailform.example", locale: "en-US", currency: "USD", currency_symbol: "$",
  tagline: "Weather-tested rain shells, layering systems, boots and packs",
  brand_voice: "Practical, outdoors-savvy stylist who balances real weather protection with clean design.",
  skills: ["outdoor_apparel"], mode_weights: { taste: 0.4, tradeoff: 0.35, compatibility: 0.25 },
  fulfillment: { ship_from_country: "US", domestic: { standard_days: 4, express_days: 2, express_fee: 19, shipping_fee: 7.95, free_shipping_over: 100 }, cod: { enabled: false }, international: null, postal_table: null, same_day: null },
  data: { offers: "research/commerce-data/stores/trailform_us/offers.json", specs: "research/commerce-data/stores/trailform_us/specs.json", policies: "research/commerce-data/stores/trailform_us/policy_chunks.json" },
  adapter: null,
});
wj(join(OUT, "trailform_us", "offers.json"), tfOffers);
wj(join(OUT, "trailform_us", "specs.json"), tfSpecs);
wj(join(OUT, "trailform_us", "policy_chunks.json"), tfPolicies);

// 4) HELD-OUT vertical store: rigforge_us (pc_build, en-US, $) — NEVER USED IN TRAINING!
const rfItems = [
  ["rf-cpu-1", "Ryzen 5 7600 (AM5, 65W)", 199, ["cpu", "am5", "gaming", "budget"], "6-core AM5 gaming CPU, 65W TDP, includes basic low-profile cooler. Needs AM5 motherboard + DDR5 RAM.", { product_type: "cpu", socket: "AM5", tdp_w: 65, role: "primary", summary: "Value AM5 6-core gaming CPU (65W TDP)" }],
  ["rf-cpu-2", "Ryzen 7 7800X3D (AM5, 120W)", 369, ["cpu", "am5", "gaming", "high-end"], "8-core AM5 3D V-Cache flagship gaming CPU, 120W TDP. Needs dedicated cooler + DDR5.", { product_type: "cpu", socket: "AM5", tdp_w: 120, role: "primary", summary: "Top AM5 gaming CPU with 3D V-Cache (120W TDP)" }],
  ["rf-cpu-3", "Ryzen 9 7900 (AM5, 65W)", 389, ["cpu", "am5", "workstation", "quiet"], "12-core AM5 workstation CPU, efficient 65W TDP for quiet rendering/compiling.", { product_type: "cpu", socket: "AM5", tdp_w: 65, role: "primary", summary: "Quiet 12-core AM5 workstation CPU (65W TDP)" }],
  ["rf-cpu-4", "Core i5-13400F (LGA1700, 65W)", 159, ["cpu", "lga1700", "budget", "gaming"], "10-core LGA1700 budget gaming CPU (no integrated GPU). Needs LGA1700 board.", { product_type: "cpu", socket: "LGA1700", tdp_w: 65, role: "primary", summary: "Affordable LGA1700 10-core gaming CPU (65W)" }],
  ["rf-cpu-5", "Core i7-14700K (LGA1700, 125W)", 359, ["cpu", "lga1700", "workstation", "creator"], "20-core LGA1700 hybrid CPU for heavy video editing & gaming. Runs warm — pair with strong cooler.", { product_type: "cpu", socket: "LGA1700", tdp_w: 125, role: "primary", summary: "20-core LGA1700 creator/gaming CPU (125W TDP)" }],
  ["rf-mb-1", "B650M Pro mATX (AM5, DDR5)", 129, ["motherboard", "am5", "matx", "ddr5"], "Compact mATX AM5 motherboard supporting DDR5 RAM and dual M.2 NVMe slots.", { product_type: "motherboard", socket: "AM5", ram_type: "DDR5", form_factor: "mATX", role: "primary", summary: "Compact mATX AM5 board for DDR5 builds" }],
  ["rf-mb-2", "B650 Tomahawk ATX (AM5, DDR5)", 189, ["motherboard", "am5", "atx", "ddr5"], "Full-size ATX AM5 motherboard with robust VRMs, Wi-Fi 6E and DDR5 support.", { product_type: "motherboard", socket: "AM5", ram_type: "DDR5", form_factor: "ATX", role: "primary", summary: "Full ATX AM5 board with Wi-Fi 6E and DDR5" }],
  ["rf-mb-3", "B760M DS3H mATX (LGA1700, DDR4)", 99, ["motherboard", "lga1700", "matx", "ddr4"], "Budget mATX LGA1700 motherboard using affordable DDR4 RAM.", { product_type: "motherboard", socket: "LGA1700", ram_type: "DDR4", form_factor: "mATX", role: "primary", summary: "Budget mATX LGA1700 board (DDR4 only)" }],
  ["rf-mb-4", "Z790 Edge ATX (LGA1700, DDR5)", 229, ["motherboard", "lga1700", "atx", "ddr5"], "Full-size ATX LGA1700 board supporting DDR5 and overclocking.", { product_type: "motherboard", socket: "LGA1700", ram_type: "DDR5", form_factor: "ATX", role: "primary", summary: "Full ATX LGA1700 enthusiast board (DDR5)" }],
  ["rf-ram-1", "32GB DDR5-6000 CL30 (2x16GB)", 99, ["ram", "ddr5", "32gb"], "Sweet-spot 32GB DDR5 dual-channel kit for AM5 and DDR5 LGA1700 boards.", { product_type: "ram", ram_type: "DDR5", capacity_gb: 32, role: "addon", summary: "32GB DDR5-6000 fast dual-channel memory kit" }],
  ["rf-ram-2", "16GB DDR5-5200 (2x8GB)", 59, ["ram", "ddr5", "16gb", "budget"], "Entry 16GB DDR5 memory kit for tight budgets.", { product_type: "ram", ram_type: "DDR5", capacity_gb: 16, role: "addon", summary: "Budget 16GB DDR5 memory kit" }],
  ["rf-ram-3", "32GB DDR4-3200 CL16 (2x16GB)", 59, ["ram", "ddr4", "32gb", "budget"], "Reliable 32GB DDR4 kit (incompatible with DDR5 boards).", { product_type: "ram", ram_type: "DDR4", capacity_gb: 32, role: "addon", summary: "Value 32GB DDR4-3200 memory kit (DDR4 only)" }],
  ["rf-ram-4", "64GB DDR5-5600 (2x32GB)", 189, ["ram", "ddr5", "64gb", "workstation"], "High-capacity 64GB DDR5 kit for VMs, Blender and 4K editing.", { product_type: "ram", ram_type: "DDR5", capacity_gb: 64, role: "addon", summary: "64GB DDR5 workstation memory kit" }],
  ["rf-gpu-1", "RX 7600 Dual 8GB (240mm, 165W)", 259, ["gpu", "1080p", "compact", "240mm"], "Compact 240mm 1080p gaming GPU (165W TDP) fitting easily inside tight mATX cases.", { product_type: "gpu", length_mm: 240, tdp_w: 165, role: "primary", summary: "Compact 240mm 1080p gaming GPU (165W)" }],
  ["rf-gpu-2", "RTX 4060 Ventus 8GB (199mm, 115W)", 299, ["gpu", "1080p", "compact", "quiet", "199mm"], "Ultra-compact 199mm GPU drawing only 115W — great for quiet or small mATX upgrades.", { product_type: "gpu", length_mm: 199, tdp_w: 115, role: "primary", summary: "Ultra-compact quiet 199mm RTX 4060 (115W)" }],
  ["rf-gpu-3", "RTX 4070 Super Dual 12GB (267mm, 220W)", 589, ["gpu", "1440p", "compact", "267mm"], "Compact dual-fan 267mm 1440p powerhouse (220W TDP). Fits cases with >=280mm clearance.", { product_type: "gpu", length_mm: 267, tdp_w: 220, role: "primary", summary: "267mm dual-fan 1440p GPU fitting 280mm compact cases" }],
  ["rf-gpu-4", "RX 7800 XT Triple 16GB (320mm, 263W)", 479, ["gpu", "1440p", "long", "320mm"], "High-value 1440p/16GB GPU — long triple-fan 320mm shroud, 263W TDP. Won't fit 280mm cases!", { product_type: "gpu", length_mm: 320, tdp_w: 263, role: "primary", summary: "Long 320mm 16GB 1440p GPU (needs large case)" }],
  ["rf-gpu-5", "RTX 4080 Super Gaming 16GB (337mm, 320W)", 999, ["gpu", "4k", "workstation", "337mm"], "Flagship 4K/AI GPU, 337mm triple-slot, 320W TDP. Needs large ATX case + 850W PSU.", { product_type: "gpu", length_mm: 337, tdp_w: 320, role: "primary", summary: "Flagship 337mm 4K/AI GPU (320W, needs big case)" }],
  ["rf-psu-1", "Bronze 550W PSU (Non-Modular)", 49, ["psu", "550w", "budget"], "Basic 550W 80+ Bronze power supply suited only for low-power builds (<=165W GPU).", { product_type: "psu", wattage_w: 550, role: "addon", summary: "Entry 550W Bronze PSU for budget builds" }],
  ["rf-psu-2", "Gold 650W Modular PSU", 79, ["psu", "650w", "modular"], "Quiet 650W 80+ Gold fully modular power supply.", { product_type: "psu", wattage_w: 650, role: "addon", summary: "Quiet 650W 80+ Gold modular PSU" }],
  ["rf-psu-3", "Gold 750W ATX 3.0 Modular PSU", 99, ["psu", "750w", "quiet", "atx3"], "Reliable 750W 80+ Gold ATX 3.0 PSU with zero-RPM quiet fan mode.", { product_type: "psu", wattage_w: 750, role: "addon", summary: "Quiet 750W 80+ Gold ATX 3.0 PSU" }],
  ["rf-psu-4", "Gold 850W ATX 3.0 Modular PSU", 129, ["psu", "850w", "high-wattage"], "High-headroom 850W 80+ Gold PSU built for 260–320W flagship GPUs.", { product_type: "psu", wattage_w: 850, role: "addon", summary: "850W 80+ Gold PSU for high-end GPU headroom" }],
  ["rf-case-1", "MiniCube mATX Case (280mm max GPU)", 69, ["case", "matx", "compact", "280mm"], "Compact mesh mATX chassis. Fits mATX motherboards only; max GPU length 280mm.", { product_type: "case", form_factor: "mATX", max_gpu_length_mm: 280, role: "primary", summary: "Compact mATX case (280mm max GPU clearance)" }],
  ["rf-case-2", "AirFlow 4000 ATX Mid-Tower (360mm max GPU)", 95, ["case", "atx", "airflow", "360mm"], "High-airflow ATX/mATX mid-tower fitting triple-fan GPUs up to 360mm.", { product_type: "case", form_factor: "ATX", max_gpu_length_mm: 360, role: "primary", summary: "Spacious ATX mid-tower (360mm max GPU)" }],
  ["rf-case-3", "SilenceBase ATX Case (380mm max GPU)", 119, ["case", "atx", "quiet", "380mm"], "Sound-damped quiet workstation ATX case with room for GPUs up to 380mm.", { product_type: "case", form_factor: "ATX", max_gpu_length_mm: 380, role: "primary", summary: "Sound-damped quiet ATX workstation case (380mm GPU)" }],
  ["rf-cool-1", "TowerAir 120 Single (150W, AM5/LGA1700)", 35, ["cooler", "air", "budget", "am5", "lga1700"], "Quiet 120mm single-tower air cooler rated up to 150W TDP. Fits AM5 & LGA1700.", { product_type: "cooler", tdp_w: 150, role: "addon", summary: "Value quiet 120mm air cooler (150W TDP)" }],
  ["rf-cool-2", "SilentDual 120 Twin Tower (220W)", 59, ["cooler", "air", "quiet", "220w"], "Whisper-quiet dual-tower air cooler rated to 220W TDP — zero pump hum.", { product_type: "cooler", tdp_w: 220, role: "addon", summary: "Whisper-quiet dual-tower air cooler (220W)" }],
  ["rf-cool-3", "HydroCool 240 AIO Liquid (250W)", 99, ["cooler", "aio", "liquid", "250w"], "240mm AIO liquid cooler for heavy sustained loads up to 250W.", { product_type: "cooler", tdp_w: 250, role: "addon", summary: "240mm AIO liquid cooler (250W TDP)" }],
  ["rf-ssd-1", "NVMe 1TB Gen4 SSD", 69, ["ssd", "nvme", "1tb"], "Fast PCIe Gen4 1TB M.2 NVMe boot/game drive (5000 MB/s).", { product_type: "ssd", capacity_gb: 1000, role: "addon", summary: "1TB PCIe Gen4 NVMe SSD" }],
  ["rf-ssd-2", "NVMe 2TB Gen4 Pro SSD", 129, ["ssd", "nvme", "2tb", "workstation"], "2TB high-endurance Gen4 NVMe SSD (7000 MB/s) for games and large video timelines.", { product_type: "ssd", capacity_gb: 2000, role: "addon", summary: "2TB high-speed Gen4 Pro NVMe SSD" }],
];

const rfOffers = rfItems.map(([id, title, price, tags, desc]) => makeOffer(id, title, price, "USD", tags, desc, [], true, "RigForge"));
const rfSpecs = Object.fromEntries(rfItems.map(([id, , , , , sp]) => [id, { pack_qty: 1, prep_days: 0, export_flags: [], ...sp }]));
const rfPolicies = [
  { id: "rf-p001", topic: "Shipping – Free over $150", text: "Free US ground shipping on orders $150+ (3–5 business days). Under $150 is $9.95 flat. Signature required on orders over $500.", source: "policy" },
  { id: "rf-p002", topic: "Returns & DOA – 30 days", text: "Opened components may be returned within 30 days if complete with original box and accessories (no bent CPU pins). Dead-on-arrival (DOA) items get free prepaid return + replacement within 30 days.", source: "policy" },
  { id: "rf-p003", topic: "Warranty – Manufacturer coverage", text: "CPUs, motherboards and GPUs carry 3-year warranty; Gold PSUs carry 7–10 years; RAM carries limited lifetime warranty.", source: "policy" },
  { id: "rf-p004", topic: "Compatibility check reminder", text: "Always match CPU socket (AM5 vs LGA1700), RAM generation (DDR4 vs DDR5), case GPU clearance (mm) and PSU wattage headroom before ordering.", source: "faq" },
];
wj(join(OUT, "rigforge_us", "manifest.json"), {
  slug: "rigforge_us", name: "RigForge PC", domain: "rigforge.example", locale: "en-US", currency: "USD", currency_symbol: "$",
  tagline: "PC components, GPUs, PSUs and compact cases with verified compatibility",
  brand_voice: "Precise, helpful PC builder advisor; checks every socket, clearance and watt before recommending.",
  skills: ["pc_build"], mode_weights: { taste: 0.1, tradeoff: 0.3, compatibility: 0.6 },
  fulfillment: { ship_from_country: "US", domestic: { standard_days: 4, express_days: 2, express_fee: 24, shipping_fee: 9.95, free_shipping_over: 150 }, cod: { enabled: false }, international: null, postal_table: null, same_day: null },
  data: { offers: "research/commerce-data/stores/rigforge_us/offers.json", specs: "research/commerce-data/stores/rigforge_us/specs.json", policies: "research/commerce-data/stores/rigforge_us/policy_chunks.json" },
  adapter: null,
});
wj(join(OUT, "rigforge_us", "offers.json"), rfOffers);
wj(join(OUT, "rigforge_us", "specs.json"), rfSpecs);
wj(join(OUT, "rigforge_us", "policy_chunks.json"), rfPolicies);

console.log(`Created synthetic stores: soundcraft_eu (${scOffers.length}), trailform_us (${tfOffers.length}), rigforge_us (${rfOffers.length} HELD-OUT)`);

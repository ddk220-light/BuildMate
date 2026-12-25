import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..");
const OUT_ROOT = join(ROOT, "research", "studio-data");
const UCP_PROFILE = "https://zocivoci-gift-advisor.vercel.app/.well-known/ucp";
const UA = "BuildMate-ModelStudioIngest/1.0 (+https://github.com/ddk220-light/BuildMate)";
const DELAY_MS = 350;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const STORE_CONFIGS = [
  {
    slug: "zocivoci",
    name: "Zoci Voci",
    domain: "zocivoci.com",
    vertical: "gifts",
    currency: "INR",
    currencySymbol: "₹",
    accent: "#C97A2B",
    tagline: "Personalized photo lamps, caricatures, nameplates & wall collages",
    adapterName: "zocivoci-v1",
    policyQuestions: [
      "How do customers upload photos or custom text, and how long does shipping take across India?",
      "What is your return, refund, or replacement policy for damaged personalized gifts?",
      "Do RGB lamps include a remote, and what are the Warm Light, RGB, and Bluetooth speaker options?",
    ],
  },
  {
    slug: "lemonade",
    name: "Lemonade India",
    domain: "lemonadeindia.com",
    vertical: "gifts",
    currency: "INR",
    currencySymbol: "₹",
    accent: "#2D7A62",
    tagline: "Bespoke stationery, paper embossers, monogrammed drinkware & luxury hampers",
    adapterName: "lemonade-v1",
    policyQuestions: [
      "What are the character limits, customization steps, and design proof edits for personalised embossers and stamps?",
      "How long does dispatch and delivery take across India, and what are shipping fees?",
      "What is your return or exchange policy for personalised and monogrammed orders?",
    ],
  },
  {
    slug: "confetti",
    name: "Confetti Gifts",
    domain: "confettigifts.in",
    vertical: "gifts",
    currency: "INR",
    currencySymbol: "₹",
    accent: "#B8475F",
    tagline: "Curated theme-based gift boxes, hampers & personalized keepsakes",
    adapterName: "confetti-v1",
    policyQuestions: [
      "Can customers customize items inside a gift box or add a personal message card?",
      "Which cities get 24-hour or express delivery, and what are standard India shipping timelines and fees?",
      "What is the return or refund policy on personalized gift boxes and hampers?",
    ],
  },
  {
    slug: "robocraze",
    name: "Robocraze",
    domain: "robocraze.com",
    vertical: "electronics",
    currency: "INR",
    currencySymbol: "₹",
    accent: "#2563A8",
    tagline: "Maker electronics: breadboards, LEDs, resistors, jumper wires & prototyping kits",
    adapterName: "robocraze-v1",
    policyQuestions: [
      "How fast do orders ship across India, and are there free shipping thresholds or COD fees?",
      "What is the warranty, return, or replacement policy for electronic components like LEDs, breadboards, and modules?",
      "Do you offer GST invoices or bulk discounts for students and colleges?",
    ],
  },
  {
    slug: "pimoroni",
    name: "Pimoroni",
    domain: "shop.pimoroni.com",
    vertical: "electronics",
    currency: "GBP",
    currencySymbol: "£",
    accent: "#D94F70",
    tagline: "UK maker store: breadboards, LED packs, Raspberry Pi Pico & prototyping essentials",
    adapterName: "pimoroni-v1",
    policyQuestions: [
      "What are UK and international shipping options, timelines, and dispatch cutoffs?",
      "What is the return and faulty-item policy for electronic components like LEDs and breadboards?",
      "Do LED packs or breadboards come with resistors, jumper wires, or documentation?",
    ],
  },
];

function stripHtml(html) {
  if (!html) return "";
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|div|h[1-6]|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#8377;/g, "₹")
    .replace(/&pound;/g, "£")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function fetchJson(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": UA, Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchText(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml" },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function callUcpTool(domain, toolName, args, timeoutMs = 16000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`https://${domain}/api/ucp/mcp`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "User-Agent": UA,
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: {
          name: toolName,
          arguments: {
            meta: { "ucp-agent": { profile: UCP_PROFILE } },
            ...args,
          },
        },
      }),
    });
    if (!res.ok) return null;
    const text = await res.text();
    let rpc = null;
    try {
      rpc = JSON.parse(text);
    } catch {
      const dataLine = text.split(/\r?\n/).find((l) => l.startsWith("data:"));
      if (dataLine) rpc = JSON.parse(dataLine.slice(5).trim());
    }
    return (
      rpc?.result?.structuredContent ||
      (rpc?.result?.content?.[0]?.text ? JSON.parse(rpc.result.content[0].text) : null)
    );
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchAllProducts(domain, maxPages = 6) {
  const all = [];
  for (let page = 1; page <= maxPages; page++) {
    const data = await fetchJson(`https://${domain}/products.json?limit=250&page=${page}`);
    const batch = data.products || [];
    all.push(...batch);
    if (batch.length < 250) break;
    await sleep(DELAY_MS);
  }
  return all;
}

async function fetchAllCollections(domain, maxPages = 6) {
  const all = [];
  for (let page = 1; page <= maxPages; page++) {
    const data = await fetchJson(`https://${domain}/collections.json?limit=250&page=${page}`);
    const batch = data.collections || [];
    all.push(...batch);
    if (batch.length < 250) break;
    await sleep(DELAY_MS);
  }
  return all;
}

async function fetchCollectionProducts(domain, handle, maxPages = 2) {
  const all = [];
  for (let page = 1; page <= maxPages; page++) {
    try {
      const data = await fetchJson(`https://${domain}/collections/${handle}/products.json?limit=250&page=${page}`);
      const batch = data.products || [];
      all.push(...batch);
      if (batch.length < 250) break;
      await sleep(DELAY_MS);
    } catch {
      break;
    }
  }
  return all;
}

function isNoiseProduct(p) {
  const t = String(p.title || "").toLowerCase();
  if (/\b(test\s*order|partial\s*payment|do\s*not\s*buy|shipping\s*fee|extra\s*charge|dummy\s*product|test\s*product|tip\s*for)\b/.test(t)) {
    return true;
  }
  const prices = (p.variants || []).map((v) => Number(v.price)).filter((n) => Number.isFinite(n));
  if (prices.length === 0 || Math.max(...prices) <= 0) return true;
  if (Math.min(...prices) <= 0 && !prices.some((n) => n > 0)) return true;
  return false;
}

function extractGiftEnriched(title, text, tags, options, slug) {
  const combined = `${title}\n${text}\n${tags.join(" ")}`;
  const lower = combined.toLowerCase();
  const photoMatches = [...combined.matchAll(/(\d{1,2})\s*(?:photos?|pictures?|images?|pics?)/gi)].map((m) => Number(m[1]));
  const requiresPhoto = /\b(photo|picture|image|collage|upload|send your photo|caricature|portrait)\b/i.test(combined);
  const requiresText = /\b(name|caption|message|quote|engrav|monogram|initial|date|custom text|personalised|personalized|seal|logo|emboss|stamp|text)\b/i.test(combined);
  const charLimitMatch = combined.match(/(?:up to|max(?:imum)?|limit(?:\s*of)?)\s*(\d{1,3})\s*characters?/i);
  const leadTimeMatch = combined.match(/(\d+\s*(?:-|to)\s*\d+|\d+)\s*(?:working\s*|business\s*|hours?|hrs?|days?)\b/i);
  const sizeMatch = combined.match(/\b(\d+(?:\.\d+)?\s*(?:x|×)\s*\d+(?:\.\d+)?\s*(?:inch|inches|in|cm|mm)|\d+(?:\.\d+)?\s*(?:inch|inches|cm|mm))\b/i);

  const occasions = [];
  for (const occ of ["anniversary", "birthday", "wedding", "valentine", "couple", "family", "mother", "father", "friend", "housewarming", "corporate", "diwali", "rakhi", "christmas", "farewell", "engagement", "baby", "sister", "brother", "husband", "wife", "boyfriend", "girlfriend", "boss", "colleague", "teacher"]) {
    if (lower.includes(occ)) occasions.push(occ);
  }

  let productKind = "other";
  if (slug === "confetti") {
    if (/hamper|gift\s*box|box|combo|kit|crate|bouquet/i.test(title)) productKind = "gift_box";
    else if (/scrapbook|album|card|letter|frame/i.test(title)) productKind = "scrapbook_card";
    else if (/mug|bottle|tumbler|flask|sipper/i.test(title)) productKind = "drinkware";
    else if (/lamp|light|candle|led|neon/i.test(title)) productKind = "lamp";
    else if (/wallet|passport|keychain|cushion|pillow|notebook|diary|chocolate/i.test(title)) productKind = "keepsake_accessory";
    else productKind = "gift_box";
  } else if (slug === "lemonade") {
    if (/embosser/i.test(title)) productKind = "embosser";
    else if (/stamp|seal|wax/i.test(title)) productKind = "stamp_seal";
    else if (/mug|glass|tumbler|bottle|coaster|drink|cup|bar|chopstick/i.test(title)) productKind = "drinkware_tableware";
    else if (/notebook|diary|journal|stationery|pen|paper|card|envelope|bookmark/i.test(title)) productKind = "stationery";
    else if (/bag|tote|pouch|organizer|tray|caddy|holder|box|hamper|keychain/i.test(title)) productKind = "organizer_accessory";
    else if (/acrylic|plaque|frame|lamp|sign|name/i.test(title)) productKind = "acrylic_decor";
  } else {
    if (/lamp|light|led|neon|nightlight/i.test(title)) productKind = "lamp";
    else if (/frame|collage|canvas|wall/i.test(title)) productKind = "frame_wall_decor";
    else if (/name\s*plate|nameplate/i.test(title)) productKind = "nameplate";
    else if (/caricature|bobblehead/i.test(title)) productKind = "caricature";
    else if (/diary|notebook|journal|planner/i.test(title)) productKind = "stationery";
    else if (/clock|watch/i.test(title)) productKind = "clock";
    else if (/keychain|mug|bottle|cushion|pillow|hamper|box|travel|purse|wallet/i.test(title)) productKind = "keepsake_accessory";
  }

  const customParts = [];
  if (requiresPhoto) {
    customParts.push(photoMatches.length ? `${photoMatches[0]} photo(s)` : "clear photo");
  }
  if (requiresText) {
    customParts.push(charLimitMatch ? `custom text (up to ${charLimitMatch[1]} chars)` : "custom name/text/date");
  }
  if (customParts.length === 0) customParts.push("standard variant choice on product page");

  const variantParts = options
    .filter((o) => o.name !== "Title")
    .map((o) => `${o.name}: ${o.values.slice(0, 4).join(" / ")}`);

  return {
    product_kind: productKind,
    requires_photo: requiresPhoto,
    photo_count_hints: [...new Set(photoMatches)].slice(0, 4),
    requires_text_or_engraving: requiresText,
    char_limit_hint: charLimitMatch ? Number(charLimitMatch[1]) : null,
    dimensions_hint: sizeMatch ? sizeMatch[0] : null,
    lead_time_hint: leadTimeMatch ? leadTimeMatch[0] : null,
    occasions,
    customization_summary: customParts.join(" + "),
    variant_summary: variantParts.join("; ") || "Standard single option",
  };
}

function extractElectronicsEnriched(title, text, tags, options) {
  const combined = `${title}\n${text}\n${tags.join(" ")}`;
  const lower = combined.toLowerCase();

  let componentClass = "other";
  if (/breadboard/i.test(title)) componentClass = "breadboard";
  else if (/ws2812|neopixel|dotstar|sk6812|apa102|rgb\s*led|led\s*strip|led\s*matrix|led\b|7[\s-]*segment/i.test(title)) componentClass = "led";
  else if (/resistor|potentiometer|trimpot/i.test(title)) componentClass = "resistor";
  else if (/jumper|dupont|hook[\s-]*up\s*wire|breadboard\s*wire|alligator/i.test(title)) componentClass = "jumper_wire";
  else if (/proto|perf\s*board|veroboard|stripboard/i.test(title)) componentClass = "prototyping_board";
  else if (/power\s*supply|mb102/i.test(title)) componentClass = "power_module";
  else if (/kit|starter|assortment|pack/i.test(title)) componentClass = "kit_assortment";

  const tiePointsMatch = combined.match(/\b(170|270|300|400|830|840|1660|3220)\s*(?:tie[- ]?points?|points?|holes?)\b/i);
  const voltages = [...new Set([...combined.matchAll(/\b(1\.8|2\.0|2\.2|3\.0|3\.2|3\.3|5|9|12|24)\s*v(?:dc|olts?)?\b/gi)].map((m) => `${m[1]}V`))].slice(0, 6);
  const ledDiameterMatch = combined.match(/\b(3|5|8|10)\s*mm\b/i);
  const resistorOhms = [...new Set([...combined.matchAll(/\b(\d+(?:\.\d+)?)\s*(k|m)?\s*(?:ohm|ohms|Ω)\b/gi)].map((m) => `${m[1]}${(m[2] || "").toUpperCase()}Ω`))].slice(0, 6);
  const wattageMatch = combined.match(/\b(1\/4|0\.25|1\/2|0\.5|1|2|5)\s*w(?:att)?\b/i);
  const jumperGender = [];
  if (/male\s*(?:to|-)\s*male|m\s*-\s*m\b|m2m|pin[\s-]*to[\s-]*pin/i.test(combined)) jumperGender.push("M-M");
  if (/male\s*(?:to|-)\s*female|m\s*-\s*f\b|m2f|pin[\s-]*to[\s-]*socket/i.test(combined)) jumperGender.push("M-F");
  if (/female\s*(?:to|-)\s*female|f\s*-\s*f\b|f2f|socket[\s-]*to[\s-]*socket/i.test(combined)) jumperGender.push("F-F");
  const isAddressable = /ws2812|neopixel|sk6812|apa102|dotstar/i.test(combined);
  const isPack = /\b(pack of|set of|kit|assortment|combo|pcs|pieces|box)\b/i.test(lower);

  const specParts = [];
  if (tiePointsMatch) specParts.push(`${tiePointsMatch[1]} tie-points`);
  if (componentClass === "led" && ledDiameterMatch) specParts.push(`${ledDiameterMatch[1]}mm LED`);
  if (isAddressable) specParts.push("addressable RGB LED");
  if (resistorOhms.length) specParts.push(`values: ${resistorOhms.join(", ")}`);
  if (wattageMatch) specParts.push(`${wattageMatch[0]} rated`);
  if (jumperGender.length) specParts.push(`connectors: ${jumperGender.join(", ")}`);
  if (voltages.length) specParts.push(`voltages: ${voltages.join(", ")}`);

  let compatNote = "Verify voltage/current limits on the product datasheet before wiring.";
  if (componentClass === "led" && isAddressable) {
    compatNote = "Addressable LEDs typically need 5V power, a data pin (e.g. GPIO), and a 330–470Ω data-line resistor + bulk capacitor for strips.";
  } else if (componentClass === "led") {
    compatNote = "Standard LEDs require a series current-limiting resistor (e.g. ~220Ω–330Ω on 5V, ~100Ω–150Ω on 3.3V depending on LED Vf and target mA).";
  } else if (componentClass === "breadboard") {
    compatNote = "Standard 2.54mm (0.1in) pitch solderless breadboard; compatible with DIP ICs, through-hole LEDs/resistors, and M-M jumper wires.";
  } else if (componentClass === "jumper_wire") {
    compatNote = "Use M-M for breadboard-to-breadboard/Arduino headers, M-F for breadboard-to-Raspberry Pi/Pico male pins, F-F for header-to-header.";
  } else if (componentClass === "resistor") {
    compatNote = "Check resistance value (Ω) and power rating (typically 1/4W for breadboard LED circuits).";
  }

  const variantParts = options
    .filter((o) => o.name !== "Title")
    .map((o) => `${o.name}: ${o.values.slice(0, 4).join(" / ")}`);

  return {
    product_kind: componentClass,
    component_class: componentClass,
    is_addressable_led: isAddressable,
    tie_points: tiePointsMatch ? Number(tiePointsMatch[1]) : null,
    led_diameter_mm: componentClass === "led" && ledDiameterMatch ? Number(ledDiameterMatch[1]) : null,
    voltages_mentioned: voltages,
    resistor_values_mentioned: resistorOhms,
    wattage_hint: wattageMatch ? wattageMatch[0] : null,
    jumper_gender: jumperGender,
    is_pack_or_kit: isPack,
    spec_summary: specParts.join(" · ") || "See product description for electrical specs",
    compatibility_notes: compatNote,
    variant_summary: variantParts.join("; ") || "Standard single SKU",
  };
}

function normalizeOffer(p, cfg, matchedCollections = []) {
  const variants = Array.isArray(p.variants) ? p.variants : [];
  const positivePrices = variants.map((v) => Number(v.price)).filter((n) => Number.isFinite(n) && n > 0);
  const priceMin = positivePrices.length ? Math.min(...positivePrices) : 0;
  const priceMax = positivePrices.length ? Math.max(...positivePrices) : 0;
  const available = variants.some((v) => v.available === true && Number(v.price) > 0);
  const tags = Array.isArray(p.tags)
    ? p.tags.slice(0, 12)
    : typeof p.tags === "string"
      ? p.tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 12)
      : [];
  const options = (p.options || []).map((o) => ({ name: o.name, values: (o.values || []).slice(0, 12) }));
  const descText = stripHtml(p.body_html || "");
  const enriched =
    cfg.vertical === "gifts"
      ? extractGiftEnriched(p.title || "", descText, tags, options, cfg.slug)
      : extractElectronicsEnriched(p.title || "", descText, tags, options);

  return {
    retailer: cfg.slug,
    vertical: cfg.vertical,
    product_id: String(p.id),
    handle: p.handle,
    title: p.title,
    url: `https://${cfg.domain}/products/${p.handle}`,
    vendor: p.vendor || cfg.name,
    currency: cfg.currency,
    price_min: priceMin,
    price_max: priceMax,
    available,
    variant_count: variants.length,
    options,
    collections: matchedCollections.slice(0, 6),
    tags,
    image_url: p.images?.[0]?.src || null,
    description_text: descText.slice(0, 750),
    enriched,
  };
}

function getDomainBaselineCards(cfg) {
  if (cfg.vertical === "electronics") {
    return [
      {
        id: `${cfg.slug}-ohms-law`,
        topic: "LED Resistor Sizing (Ohm's Law)",
        source: "domain_guide",
        source_url: `https://${cfg.domain}`,
        content:
          "Never connect a bare 3mm/5mm/10mm LED directly to 3.3V or 5V without a series current-limiting resistor. Formula: R = (V_supply − V_f) / I. Typical forward voltages (V_f): Red/Yellow ~1.8–2.1V, Green/Blue/White ~3.0–3.2V. For a safe ~10–15 mA target: on 5V use 220Ω–330Ω (red/yellow/green/blue); on 3.3V use 100Ω–150Ω for red/yellow or 47Ω–100Ω for blue/white.",
      },
      {
        id: `${cfg.slug}-breadboard-guide`,
        topic: "Breadboard Sizes & Power Rails",
        source: "domain_guide",
        source_url: `https://${cfg.domain}`,
        content:
          "Mini breadboards (170 tie-points) fit tiny sensor tests with no power rails. Half-size (400 tie-points) are ideal for Raspberry Pi Pico, ESP32, or Arduino Nano + LED circuits and include split +/- power rails. Full-size (830–840 tie-points) suit multi-IC or bigger prototyping projects; note some full-size boards split power rails in the middle (jump them with M-M wires for continuous rails).",
      },
      {
        id: `${cfg.slug}-jumper-guide`,
        topic: "Jumper Wire Pin Gender Compatibility",
        source: "domain_guide",
        source_url: `https://${cfg.domain}`,
        content:
          "Match jumper genders to your hardware: Male-to-Male (M-M) connects breadboard tie-points and Arduino Uno female headers. Male-to-Female (M-F) bridges a solderless breadboard to male GPIO header pins on Raspberry Pi, Pico with headers, or sensor breakouts. Female-to-Female (F-F) connects two male header boards directly without a breadboard.",
      },
      {
        id: `${cfg.slug}-addressable-vs-standard`,
        topic: "Standard LEDs vs Addressable RGB (WS2812B / NeoPixel)",
        source: "domain_guide",
        source_url: `https://${cfg.domain}`,
        content:
          "Standard single-color LEDs are passive 2-pin diodes needing one GPIO/power feed + series resistor each. Addressable RGB LEDs (WS2812B / NeoPixel / APA102) contain built-in controller ICs so dozens of LEDs run from a single data pin — typically requiring 5V power (and a 330–470Ω series resistor on the data line).",
      },
    ];
  }
  if (cfg.slug === "zocivoci") {
    return [
      {
        id: "zocivoci-lighting-options",
        topic: "Lamp lighting & Bluetooth speaker options",
        source: "crawled_catalog",
        source_url: "https://zocivoci.com",
        content:
          "Many Zoci Voci photo & acrylic lamps offer three base/feature tiers: (1) Warm Light (soft golden glow), (2) RGB Smooth (No Remote — automatically cycles colors, does NOT include a remote unless explicitly stated), and (3) Warm Light + BT Speaker (built-in Bluetooth speaker in the wooden base).",
      },
      {
        id: "zocivoci-print-methods",
        topic: "Engraving vs Colorful HD UV Print",
        source: "crawled_catalog",
        source_url: "https://zocivoci.com",
        content:
          'Selected acrylic photo lamps offer two print methods: "Black & White - Engraving" (classic laser-etched monochrome glow) and "Colorful HD UV Print" (vibrant full-color photo reproduction on acrylic).',
      },
      {
        id: "zocivoci-caricature-lights",
        topic: "Caricature light add-on",
        source: "crawled_catalog",
        source_url: "https://zocivoci.com",
        content:
          'Custom wooden caricatures are crafted from clear front-facing face photos and typically offer "Without Lights / Caricature Only" or "Add light to the caricature" for a glowing base.',
      },
    ];
  }
  if (cfg.slug === "lemonade") {
    return [
      {
        id: "lemonade-embosser-rules",
        topic: "Paper Embosser & Stamp Customization Rules",
        source: "shopify_ucp_ask",
        source_url: "https://lemonadeindia.com",
        content:
          "Standard Lemonade India paper embossers are typically 38 mm / 100 GSM format, supporting uppercase personalisation up to 15 characters on standard templates and up to 3 design edits. Logo/common seals may require an authority letter, and overly intricate micro-lines may not emboss crisply.",
      },
      {
        id: "lemonade-care-guide",
        topic: "Personalized Drinkware & Stationery Notes",
        source: "crawled_catalog",
        source_url: "https://lemonadeindia.com",
        content:
          "Lemonade India specializes in monogrammed/personalized lifestyle essentials, acrylic organizers, stationery, food/ice stamps, paper embossers, and bespoke corporate/personal hampers. Always double-check spelling and uppercase/monogram text before placing custom orders.",
      },
    ];
  }
  return [
    {
      id: "confetti-hampers-guide",
      topic: "Gift Box Curation & Personal Notes",
      source: "crawled_catalog",
      source_url: "https://confettigifts.in",
      content:
        "Confetti Gifts specializes in curated occasion-ready gift boxes and hampers for birthdays, anniversaries, weddings, corporate gifting, and festivals. Many boxes include themed assortments plus optional personalized items (metal wallet cards, engraved mugs, Polaroid photos, or handwritten/printed message cards).",
    },
    {
      id: "confetti-express-delivery",
      topic: "24-Hour Express City Delivery vs Pan-India Shipping",
      source: "crawled_catalog",
      source_url: "https://confettigifts.in",
      content:
        "Confetti Gifts maintains dedicated 24-hour delivery collections for select Indian metro cities (such as Bangalore and Delhi — check the specific product collection/pincode availability), alongside standard pan-India courier shipping for non-express hampers.",
    },
  ];
}

async function crawlStorePoliciesAndAsk(cfg) {
  const cards = [...getDomainBaselineCards(cfg)];

  // 1. Fetch public Shopify policy HTML pages
  const policyPaths = [
    { path: "/policies/shipping-policy", topic: "Shipping & Delivery Policy" },
    { path: "/policies/refund-policy", topic: "Returns, Refunds & Cancellation Policy" },
  ];
  for (const pp of policyPaths) {
    const html = await fetchText(`https://${cfg.domain}${pp.path}`);
    if (html) {
      const mainMatch = html.match(/<div[^>]*class="[^"]*shopify-policy__body[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/i);
      const rawText = stripHtml(mainMatch ? mainMatch[1] : html);
      if (rawText.length > 80 && rawText.length < 25000) {
        cards.push({
          id: `${cfg.slug}-policy-${pp.path.split("/").pop()}`,
          topic: pp.topic,
          source: "policy_crawl",
          source_url: `https://${cfg.domain}${pp.path}`,
          content: rawText.replace(/\s+/g, " ").slice(0, 700),
        });
      }
    }
    await sleep(DELAY_MS);
  }

  // 2. Ask Shopify UCP ask_business (fast, store-grounded policy answers)
  for (let i = 0; i < cfg.policyQuestions.length; i++) {
    const q = cfg.policyQuestions[i];
    const resp = await callUcpTool(cfg.domain, "ask_business", { ask: { query: q } }, 12000);
    const ans = resp?.answer?.plain?.trim();
    if (ans && ans.length > 35 && !/can't be answered right now/i.test(ans)) {
      cards.push({
        id: `${cfg.slug}-ucp-faq-${i + 1}`,
        topic: q,
        source: "shopify_ucp_ask",
        source_url: resp?.links?.[0]?.url || `https://${cfg.domain}`,
        content: ans.slice(0, 700),
      });
    }
    await sleep(DELAY_MS);
  }

  return cards;
}

async function ingestStore(cfg) {
  console.log(`\n=== Ingesting ${cfg.name} (${cfg.domain}) ===`);
  const storeDir = join(OUT_ROOT, cfg.slug);
  mkdirSync(storeDir, { recursive: true });

  let offers = [];
  let rawCount = 0;

  if (cfg.slug === "zocivoci") {
    const rawPath = join(ROOT, "research", "catalog-snapshots", "2026-12-22", "zocivoci", "raw-products.json");
    const rawProducts = JSON.parse(readFileSync(rawPath, "utf-8"));
    rawCount = rawProducts.length;
    offers = rawProducts.filter((p) => !isNoiseProduct(p)).map((p) => normalizeOffer(p, cfg));
  } else if (cfg.slug === "lemonade") {
    const rawProducts = await fetchAllProducts(cfg.domain, 4);
    rawCount = rawProducts.length;
    offers = rawProducts.filter((p) => !isNoiseProduct(p)).map((p) => normalizeOffer(p, cfg));
  } else if (cfg.slug === "confetti") {
    const rawProducts = await fetchAllProducts(cfg.domain, 5);
    rawCount = rawProducts.length;
    offers = rawProducts.filter((p) => !isNoiseProduct(p)).map((p) => normalizeOffer(p, cfg));
  } else if (cfg.slug === "robocraze") {
    const collections = await fetchAllCollections(cfg.domain, 4);
    const targetRe = /(breadboard|led|resistor|jumper|wire|prototyp|7-segment|dot-matrix|starter)/i;
    const matched = collections
      .filter((c) => targetRe.test(`${c.title} ${c.handle}`) && (c.products_count || 0) > 0 && (c.products_count || 0) <= 600)
      .sort((a, b) => (a.products_count || 0) - (b.products_count || 0))
      .slice(0, 18);

    const byId = new Map();
    const colMap = new Map();
    for (const c of matched) {
      const prods = await fetchCollectionProducts(cfg.domain, c.handle, 2);
      for (const p of prods) {
        const id = String(p.id);
        if (!byId.has(id)) {
          byId.set(id, p);
          colMap.set(id, []);
        }
        colMap.get(id).push(c.handle);
      }
    }
    rawCount = byId.size;
    const elecRe = /\b(breadboard|led|ws2812|neopixel|resistor|potentiometer|jumper|dupont|hook[\s-]*up\s*wire|mb102|alligator|proto|perfboard|7[\s-]*segment|starter\s*kit)\b/i;
    offers = [...byId.values()]
      .filter((p) => !isNoiseProduct(p) && elecRe.test(`${p.title} ${(p.tags || []).join(" ")}`))
      .map((p) => normalizeOffer(p, cfg, colMap.get(String(p.id)) || []));
  } else if (cfg.slug === "pimoroni") {
    const collections = await fetchAllCollections(cfg.domain, 6);
    const targetRe = /(breadboard|led|resistor|jumper|wire|prototyp|neopixel|plasma|components|beginner|starter|kit|pico)/i;
    const matched = collections
      .filter((c) => targetRe.test(`${c.title} ${c.handle}`) && (c.products_count || 0) > 0 && (c.products_count || 0) <= 350)
      .sort((a, b) => (a.products_count || 0) - (b.products_count || 0))
      .slice(0, 22);

    const byId = new Map();
    const colMap = new Map();
    for (const c of matched) {
      const prods = await fetchCollectionProducts(cfg.domain, c.handle, 1);
      for (const p of prods) {
        const id = String(p.id);
        if (!byId.has(id)) {
          byId.set(id, p);
          colMap.set(id, []);
        }
        colMap.get(id).push(c.handle);
      }
    }

    // Also supplement via live Shopify UCP search_catalog for exact breadboard/LED/resistor/jumper items
    for (const term of ["breadboard", "5mm LED", "3mm LED", "resistor", "jumper wires"]) {
      const ucpRes = await callUcpTool(cfg.domain, "search_catalog", {
        catalog: { query: term, filters: { available: true }, pagination: { limit: 15 } },
      });
      for (const prod of ucpRes?.products || []) {
        const numId = String(prod.id || "").split("/").pop();
        if (!numId || byId.has(numId)) continue;
        const firstVar = prod.variants?.[0];
        const minAmt = prod.price_range?.min?.amount ?? firstVar?.price?.amount ?? 0;
        if (minAmt <= 0) continue;
        byId.set(numId, {
          id: numId,
          handle: prod.handle || numId,
          title: prod.title,
          vendor: "Pimoroni",
          tags: prod.tags || [],
          body_html: prod.description?.html || "",
          images: (prod.media || []).map((m) => ({ src: m.url })),
          options: (prod.options || []).map((o) => ({ name: o.name, values: (o.values || []).map((v) => v.label) })),
          variants: (prod.variants || []).map((v) => ({
            id: String(v.id || "").split("/").pop(),
            title: v.title,
            price: ((v.price?.amount ?? minAmt) / 100).toFixed(2),
            available: Boolean(v.availability?.available),
          })),
        });
        colMap.set(numId, [`ucp:${term}`]);
      }
      await sleep(DELAY_MS);
    }

    rawCount = byId.size;
    const elecRe = /\b(breadboard|led|ws2812|neopixel|dotstar|plasma|resistor|potentiometer|jumper|dupont|hook[\s-]*up|wire|proto|pico|starter|alligator)\b/i;
    offers = [...byId.values()]
      .filter((p) => !isNoiseProduct(p) && elecRe.test(`${p.title} ${(p.tags || []).join(" ")}`))
      .map((p) => normalizeOffer(p, cfg, colMap.get(String(p.id)) || []));
  }

  // Deduplicate & cap overly huge catalogs cleanly? Keep all for gift stores <= 900, sort in-stock first
  offers.sort((a, b) => Number(b.available) - Number(a.available) || a.price_min - b.price_min);

  const knowledgeDocs = await crawlStorePoliciesAndAsk(cfg);

  const inStockCount = offers.filter((o) => o.available).length;
  const kindCounts = {};
  for (const o of offers) {
    kindCounts[o.enriched.product_kind] = (kindCounts[o.enriched.product_kind] || 0) + 1;
  }

  const prices = offers.map((o) => o.price_min).filter((n) => n > 0);
  const storeMeta = {
    slug: cfg.slug,
    name: cfg.name,
    domain: cfg.domain,
    vertical: cfg.vertical,
    currency: cfg.currency,
    currency_symbol: cfg.currencySymbol,
    accent: cfg.accent,
    tagline: cfg.tagline,
    adapter_name: cfg.adapterName,
    base_model: "Qwen/Qwen3-4B-Instruct-2507",
    connector: "Shopify UCP MCP + /products.json",
    ingested_at: new Date().toISOString(),
    raw_products_fetched: rawCount,
    clean_offers_count: offers.length,
    in_stock_count: inStockCount,
    knowledge_docs_count: knowledgeDocs.length,
    price_range: { min: prices.length ? Math.min(...prices) : 0, max: prices.length ? Math.max(...prices) : 0 },
    by_product_kind: kindCounts,
  };

  writeFileSync(join(storeDir, "offers.json"), JSON.stringify(offers, null, 2), "utf-8");
  writeFileSync(join(storeDir, "knowledge_docs.json"), JSON.stringify(knowledgeDocs, null, 2), "utf-8");
  writeFileSync(join(storeDir, "store_meta.json"), JSON.stringify(storeMeta, null, 2), "utf-8");

  console.log(
    `  Done: ${offers.length} clean offers (${inStockCount} in stock) | ${knowledgeDocs.length} knowledge docs | ${cfg.currencySymbol}${storeMeta.price_range.min}–${cfg.currencySymbol}${storeMeta.price_range.max}`
  );
  console.log(`  Kinds: ${JSON.stringify(kindCounts)}`);
  return storeMeta;
}

async function main() {
  mkdirSync(OUT_ROOT, { recursive: true });
  const summary = [];
  for (const cfg of STORE_CONFIGS) {
    try {
      const meta = await ingestStore(cfg);
      summary.push(meta);
    } catch (err) {
      console.error(`FAILED ${cfg.slug}:`, err);
      process.exitCode = 1;
    }
  }
  writeFileSync(join(OUT_ROOT, "stores_index.json"), JSON.stringify({ ingestedAt: new Date().toISOString(), stores: summary }, null, 2));
  console.log("\nAll 5 stores ingested to research/studio-data/");
}

main();

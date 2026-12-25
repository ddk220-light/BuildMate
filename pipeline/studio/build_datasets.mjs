import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSystemPrompt, createRetriever, formatContextBlock } from "./shared_retriever.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..");
const DATA_ROOT = join(ROOT, "research", "studio-data");
const TRAIN_ROOT = join(ROOT, "train", "studio");

const STORE_SLUGS = ["zocivoci", "lemonade", "confetti", "robocraze", "pimoroni"];

// Deterministic PRNG for reproducible splits
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rng) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

function fmtPrice(sym, min, max) {
  return min === max ? `${sym}${min}` : `${sym}${min}–${sym}${max}`;
}

function makeNote(offer, storeMeta) {
  const enr = offer.enriched || {};
  if (storeMeta.vertical === "electronics") {
    return enr.spec_summary && enr.spec_summary !== "See product description for electrical specs"
      ? `${enr.spec_summary}. ${enr.compatibility_notes}`
      : enr.compatibility_notes || "Check datasheet specs before wiring.";
  }
  return enr.customization_summary
    ? `Provide: ${enr.customization_summary}`
    : "Select personalization details on the product page.";
}

function makeVariantTip(offer, storeMeta) {
  const opts = (offer.options || []).filter((o) => o.name !== "Title");
  if (!opts.length) return null;
  const o = opts[0];
  const joined = (o.values || []).slice(0, 4).join(" / ");
  if (storeMeta.slug === "zocivoci" && /rgb/i.test(joined) && /no remote/i.test(joined)) {
    return `${o.name}: ${joined} (RGB Smooth cycles automatically with no remote)`;
  }
  if (storeMeta.slug === "zocivoci" && /engrav/i.test(joined) && /uv/i.test(joined)) {
    return `Print method: classic Black & White Engraving or vibrant Colorful HD UV Print`;
  }
  if (storeMeta.slug === "zocivoci" && /add light/i.test(`${o.name} ${joined}`)) {
    return `Optional glowing base: choose Without Lights or Add light to the caricature`;
  }
  return `${o.name}: ${joined}`;
}

function buildScenarioPools(storeMeta) {
  const sym = storeMeta.currency_symbol;
  if (storeMeta.slug === "zocivoci") {
    return {
      recSpecs: {
        recipients: ["wife", "husband", "girlfriend", "boyfriend", "mom", "dad", "sister", "brother", "best friend", "parents", "colleague", "boss", "son", "daughter", "newlywed couple", "grandparents", "doctor friend", "teacher", "female friend", "friend"],
        occasions: ["anniversary", "birthday", "wedding", "Valentine's Day", "housewarming", "Diwali", "Rakhi", "first anniversary", "Mother's Day", "Father's Day", "farewell", "engagement", "Christmas", "25th anniversary"],
        items: ["personalized photo lamp", "photo LED lamp", "wooden caricature", "caricature with light", "acrylic nameplate", "wooden nameplate", "family photo collage frame", "personalized wall clock", "photo diary", "Bluetooth speaker photo lamp", "RGB photo lamp", "warm light photo lamp", "engraved acrylic lamp", "HD UV print photo lamp", "Buddha LED lamp", "Lakshmi Ganesh LED lamp", "rotating photo lamp", "couple photo frame", "travel gift set", "personalized gift"],
        budgets: [800, 900, 1000, 1200, 1500, 1800, 2000, 2500, 3500],
        openers: ["I need a", "Looking for a", "Suggest a", "Can you recommend a", "Want to gift a", "Help me pick a", "Show me a", "Any good", "Best", "I'm shopping for a"],
      },
      clarifyPrompts: [
        "I need a gift", "Can you help me choose a gift?", "Hi, suggest something nice", "Looking for a customized lamp",
        "Help me buy a gift for my partner", "I want a personalized birthday gift", "Show me your best sellers",
        "Need a corporate gift", "I want something with photos", "Gift for an anniversary", "Do you have nameplates?",
        "Looking for a caricature", "Need something special for my family", "What should I gift for a wedding?",
        "Hey there", "I want a gift for a friend", "Suggest a romantic gift", "Need a gift for my spouse",
        "Looking for home decor gifts", "I need a surprise gift", "Show me lamps", "Something cute for a birthday",
        "Help me pick a gift for Mom", "Help me pick a gift for Dad", "I want a unique personalized gift",
        "What do you recommend for couples?", "Need something festive", "Looking for a desk gift",
        "Show me photo gifts", "Can you suggest a keepsake?", "I need a last-minute gift idea", "Gift ideas please",
        "What's popular right now?", "Help me find a gift for my sibling", "Need a thoughtful present",
        "Want to order something custom", "Looking for custom lighting", "Show me wedding options",
        "What can I personalize?", "Recommend a nice gift", "Surprise for my partner", "Gift for a milestone",
        "I'm confused what to buy", "Any cool gifts?", "Need a gift box or lamp", "Help me decide",
        "Suggest something memorable", "Custom gift options please", "Shopping for someone special",
        "Looking for a keepsake gift", "Need a warm present", "Ideas for a celebration", "Got any gift ideas?",
        "Want a gift for my bestie", "What's a good family gift?", "Personalized gift help", "Recommend a lamp style",
        "Help with a couple gift", "Need gift inspiration", "Suggest a gift from Zoci Voci",
      ],
      clarifyChips: ["Partner / Anniversary under ₹1,500", "Birthday lamp under ₹1,000", "Caricature with light", "Housewarming nameplate"],
      policyItems: [
        { q: "Does the RGB lamp come with a remote?", a: "Most Zoci Voci RGB lamps are labeled 'RGB Smooth - (No Remote)' — they cycle colors automatically without a remote unless a specific listing says Remote." },
        { q: "What is the difference between Black & White Engraving and Colorful HD UV Print?", a: "Black & White Engraving uses classic laser-etched lines for a soft monochrome glow, while Colorful HD UV Print prints your full-color photo vividly on acrylic." },
        { q: "How do I send or upload photos for customization?", a: "Upload clear, well-lit photos and enter custom names/dates directly on the product page (or via the post-order customization link/WhatsApp instructions on the page)." },
        { q: "Can I return a personalized gift if I change my mind?", a: "Because items are custom-made with your personal photos/names, returns or exchanges are only accepted for damaged or defective deliveries — not change-of-mind." },
        { q: "How many days does delivery take in India?", a: "Enter your delivery pincode on any Zoci Voci product page to see the exact estimated arrival date; allow a few business days for custom crafting + shipping." },
        { q: "Can I add lights to a custom caricature?", a: "Yes! Many Zoci Voci wooden caricatures include an 'Add light to the caricature?' variant alongside the standard non-lit standee." },
        { q: "What lighting base options do photo lamps offer?", a: "Common options are Warm Light (golden glow), RGB Smooth (No Remote), and Warm Light + BT Speaker (built-in Bluetooth audio in the wooden base)." },
        { q: "What kinds of gifts does Zoci Voci sell?", a: "Zoci Voci specializes in personalized Indian gifts from ~₹349–₹9,999: photo LED lamps, custom caricatures, wall photo collages, acrylic/wood nameplates, diaries, clocks, and travel sets." },
        { q: "Do I get a replacement if a lamp arrives broken?", a: "Yes — damaged or defective deliveries are eligible for replacement/return per Zoci Voci's policy." },
        { q: "Does Warm Light + BT Speaker also change RGB colors?", a: "No — Warm Light + BT Speaker gives steady warm light plus Bluetooth audio, while RGB Smooth cycles colors without a speaker or remote." },
      ],
      noMatchItems: [
        { q: "Personalized photo lamp under ₹150", a: "Zoci Voci doesn't have custom photo lamps under ₹150 since each item is made to order with your photo and LED base. Want affordable gifts under ₹700 instead?" },
        { q: "Do you sell breadboards, resistors, and 5mm LEDs for Arduino?", a: "Zoci Voci only sells personalized gifts (lamps, caricatures, nameplates, frames) — not electronic prototyping parts." },
        { q: "Can you deliver a custom caricature in 2 hours today?", a: "Instant 2-hour delivery isn't available because every caricature is custom-crafted from your photo. Check your pincode on the product page for the earliest delivery date." },
        { q: "I need fresh red roses and a chocolate cake tonight", a: "Zoci Voci doesn't sell perishable items like flowers or cakes — we specialize in lasting personalized keepsakes." },
        { q: "Do you sell iPhone cases or PlayStation 5 bundles?", a: "No — Zoci Voci focuses exclusively on customized gifts like photo lamps, caricatures, nameplates, and wall collages." },
        { q: "Custom Bluetooth speaker lamp under ₹200", a: "Bluetooth speaker photo lamps aren't available under ₹200 — they typically start above ₹1,000. Want to browse BT speaker lamps under ₹2,000 or budget gifts under ₹800?" },
        { q: "Do you sell gold rings or printed T-shirts?", a: "Zoci Voci doesn't sell fine jewelry or custom apparel — we focus on personalized lamps, caricatures, frames, nameplates, and stationery." },
        { q: "Custom acrylic nameplate under ₹100", a: "Customized nameplates require custom cutting/printing and start much higher than ₹100. Want to see nameplates under ₹2,000 or gifts under ₹700?" },
      ],
    };
  }

  if (storeMeta.slug === "lemonade") {
    return {
      recSpecs: {
        recipients: ["wife", "husband", "friend", "boss", "colleague", "bride", "book lover", "chef", "baker", "mom", "dad", "sister", "client", "wedding host", "bar enthusiast", "couple", "team", "home host"],
        occasions: ["housewarming", "wedding", "corporate gifting", "birthday", "anniversary", "Diwali", "Christmas", "hostess gift", "farewell", "engagement", "new office"],
        items: ["paper embosser", "custom logo embosser", "library embosser", "ice stamp", "food stamp", "wax seal stamp", "personalised mug", "monogrammed drinkware", "custom chopsticks", "personalised stationery", "acrylic organizer", "desk accessory", "gift hamper", "custom keychain", "luggage tag", "bespoke gift"],
        budgets: [600, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4500],
        openers: ["I need a", "Looking for a", "Suggest a", "Can you recommend a", "Want to buy a", "Help me choose a", "Show me a", "Best", "Any bespoke", "Shopping for a"],
      },
      clarifyPrompts: [
        "I need a personalised gift", "Suggest something bespoke", "Hi, help me pick a gift", "Looking for an embosser",
        "Need a corporate gift", "Want something monogrammed", "Gift for a book lover", "Housewarming gift ideas",
        "Show me your custom stamps", "What do you recommend for weddings?", "Help me buy a desk gift",
        "Looking for personalized drinkware", "Need a thoughtful client gift", "Something unique for my boss",
        "Hey, what does Lemonade India sell?", "Gift for a home host", "Custom stationery ideas", "Need a wedding keepsake",
        "Suggest something classy under a budget", "Looking for a bar accessory", "Want a monogrammed mug",
        "Help me pick a hostess gift", "Show me acrylic gifts", "Need a farewell present", "Personalized gift please",
        "What's popular at Lemonade India?", "Ideas for Diwali gifting", "Help me choose a stamp",
        "Custom seal options?", "Something chic for her", "Something refined for him", "Gift inspiration please",
        "Need a luxury gift", "Want personalised tableware", "Looking for custom accessories", "Help me decide",
        "What can I monogram?", "Show me bestsellers", "Bespoke ideas please", "Need a present for a friend",
      ],
      clarifyChips: ["Paper embosser (~₹2,200)", "Monogrammed drinkware", "Corporate / Boss gift", "Housewarming under ₹1,500"],
      policyItems: [
        { q: "What is the character limit and edit policy for a personalised paper embosser?", a: "Standard Lemonade India paper embossers use the 38 mm / 100 GSM format, support up to 15 uppercase characters on standard templates, and include up to 3 design edits." },
        { q: "Do company logo or common seal embossers require extra documents?", a: "Yes — common/official seals typically require an authority letter, and overly intricate micro-details may not emboss crisply." },
        { q: "How long does dispatch and delivery take across India?", a: "Because Lemonade India crafts bespoke/personalised orders to spec, allow crafting time plus courier transit; exact dispatch/shipping details follow the store shipping policy." },
        { q: "Can I return a monogrammed or personalised item?", a: "Personalised, engraved, and embossed items are custom-made to order, so double-check spelling and uppercase text before checkout; returns generally apply only to damaged/incorrect items." },
        { q: "What kinds of bespoke products does Lemonade India sell?", a: "Lemonade India offers custom paper embossers, food/ice/wax stamps, personalised mugs & chopsticks, acrylic organizers, stationery, keychains, and luxury hampers." },
        { q: "Can intricate logos be embossed on paper?", a: "Very fine lines or dense intricate logos may not reproduce cleanly on a 38 mm embosser — bold, clean vector lines work best." },
      ],
      noMatchItems: [
        { q: "Do you sell breadboards, LEDs, or Arduino resistors?", a: "No — Lemonade India specializes in bespoke personalised stationery, embossers, stamps, drinkware, and lifestyle gifts, not electronics components." },
        { q: "Custom paper embosser under ₹200", a: "Personalised metal paper embossers aren't available under ₹200 since each die is custom-engraved. Want to see affordable personalised accessories under ₹800 or embossers under ₹2,500?" },
        { q: "Fresh flower bouquet and birthday cake", a: "Lemonade India doesn't sell perishable flowers or cakes — we focus on lasting bespoke gifts and custom stationery." },
        { q: "Deliver an engraved stamp in 2 hours", a: "Instant 2-hour delivery isn't available for custom-engraved stamps/embossers since they are made to order." },
        { q: "Do you sell laptops or gaming keyboards?", a: "No — Lemonade India carries bespoke personalised lifestyle items, stamps, embossers, and gift accessories." },
      ],
    };
  }

  if (storeMeta.slug === "confetti") {
    return {
      recSpecs: {
        recipients: ["girlfriend", "boyfriend", "wife", "husband", "best friend", "sister", "brother", "mom", "dad", "colleague", "boss", "newlywed couple", "bride", "groom", "friend", "coworker", "parents", "team"],
        occasions: ["birthday", "anniversary", "wedding", "Valentine's Day", "housewarming", "Diwali", "Rakhi", "Christmas", "farewell", "congratulations", "get well soon", "date night", "corporate gifting", "bachelorette"],
        items: ["personalized gift box", "curated hamper", "love gift box", "birthday hamper", "anniversary box", "open when box", "keepsake box", "self care hamper", "chocolate hamper", "corporate gift box", "coffee lover box", "couple gift box", "personalized wallet card", "custom scrapbook", "wedding hamper", "thank you box", "festive gift hamper"],
        budgets: [800, 1000, 1200, 1500, 1800, 2000, 2500, 3000, 4000],
        openers: ["I need a", "Looking for a", "Suggest a", "Can you recommend a", "Want to send a", "Help me pick a", "Show me a", "Best", "Any cute", "Shopping for a"],
      },
      clarifyPrompts: [
        "I need a gift box", "Suggest a hamper", "Hi, help me pick a birthday hamper", "Looking for an anniversary box",
        "Need a corporate gift box", "Want a romantic surprise box", "Gift hamper for best friend", "Help me choose a box",
        "Show me your best hampers", "24 hour delivery gifts?", "Need a gift for my girlfriend", "Need a gift for my boyfriend",
        "Something thoughtful for Mom", "Something fun for a friend", "Looking for a keepsake box", "Wedding hamper ideas",
        "Hey there, gift help!", "Curated boxes under a budget", "Show me Valentine hampers", "Self-care box ideas",
        "Chocolate gift box?", "Scrapbook or box?", "Need a farewell hamper", "Festive gift box ideas",
        "What's popular at Confetti?", "Gift for a sibling", "Surprise box for spouse", "Help me decide",
        "Long distance gift ideas", "Couple hamper options", "Quick gift idea please", "Need a thank you box",
        "Congratulations gift box", "Get well soon hamper", "Office team gift boxes", "Box with personal note",
        "Custom hamper options", "Show me love boxes", "Best seller boxes", "Gift inspiration please",
      ],
      clarifyChips: ["Birthday hamper under ₹1,500", "Romantic couple box", "24h Bangalore/Delhi delivery", "Corporate gift box"],
      policyItems: [
        { q: "Which cities have 24-hour express gift box delivery?", a: "Confetti Gifts maintains dedicated 24-hour express collections for select metro cities like Bangalore and Delhi (verify item eligibility and pincode on the product page), plus standard pan-India shipping." },
        { q: "Can I add a personal note or customize items in a gift box?", a: "Yes — many Confetti Gifts boxes support personalized elements like names, photos, custom wallet cards, or personal message cards specified on each product page." },
        { q: "What is the return policy on personalized hampers?", a: "Personalized or perishable-containing gift boxes typically aren't returnable for change-of-mind; contact support promptly with photos if any item arrives damaged." },
        { q: "What kinds of hampers does Confetti Gifts offer?", a: "Confetti Gifts curates themed gift boxes for birthdays, anniversaries, weddings, self-care, corporate events, Diwali, Rakhi, plus personalized keepsake boxes and scrapbooks." },
        { q: "Do you ship pan-India?", a: "Yes — Confetti Gifts ships across India, with faster 24-hour dispatch collections available for select metro cities." },
      ],
      noMatchItems: [
        { q: "Gift hamper under ₹150", a: "Confetti Gifts doesn't have curated gift boxes under ₹150 due to box packaging and contents. Want to see our most affordable keepsakes or boxes under ₹1,000?" },
        { q: "Do you sell solderless breadboards, resistors, or LEDs?", a: "No — Confetti Gifts specializes in curated gift boxes and personalized hampers, not electronics components." },
        { q: "Can you sell me a smartphone or laptop?", a: "No — Confetti Gifts sells themed gift boxes, hampers, and personalized keepsakes." },
        { q: "Deliver to every village in India in 1 hour", a: "1-hour pan-India delivery isn't possible. Select items offer 24-hour delivery in cities like Bangalore and Delhi, and standard shipping covers the rest of India." },
        { q: "Custom luxury watch hamper under ₹300", a: "Luxury watch hampers aren't available under ₹300. Want to browse themed gift boxes under ₹1,500 instead?" },
      ],
    };
  }

  if (storeMeta.slug === "robocraze") {
    return {
      recSpecs: {
        recipients: ["Arduino Uno", "ESP32", "Raspberry Pi Pico", "college mini-project", "school science project", "beginner electronics bench", "breadboard LED blinking", "robotics prototype", "IoT sensor test", "hobbyist workbench"],
        occasions: ["beginner prototyping", "weekend build", "lab assignment", "STEM workshop", "sensor hookup", "LED array test", "classroom kit"],
        items: ["400 point breadboard", "840 point breadboard", "solderless breadboard", "5mm LED", "3mm LED", "RGB LED", "through-hole LED", "resistor box", "resistor kit", "1/4W resistor pack", "male to male jumper wires", "male to female jumper wires", "female to female jumper wires", "hookup wire", "prototyping board", "perfboard", "7 segment LED display", "dot matrix LED display", "starter kit"],
        budgets: [60, 100, 150, 200, 300, 500, 800, 1200, 2000],
        openers: ["I need a", "Looking for", "Recommend", "Best", "Suggest", "Want to buy", "Show me", "Need parts for", "Good", "Affordable"],
      },
      clarifyPrompts: [
        "I need parts for an LED project", "Help me pick a breadboard", "Looking for jumper wires", "Need resistors",
        "Beginner electronics shopping list", "Parts for Arduino", "Parts for ESP32", "Parts for Raspberry Pi Pico",
        "Show me LEDs", "Want a starter kit", "What breadboard should I buy?", "Help me build a circuit",
        "Need prototyping supplies", "College project components", "Which wires do I need?", "Show me displays",
        "Basic components for students", "LED blinking parts", "What's a good resistor pack?", "Need breadboard + LEDs",
        "Help with a school science project", "Hardware for IoT lab", "Recommend a prototyping board", "Buying my first kit",
        "Need wires and breadboard", "Show me through-hole parts", "Component advice please", "Parts for blinking 5 LEDs",
        "Best value resistor assortment", "Which jumper gender?", "Solderless or perfboard?", "Maker supplies help",
        "Need LEDs for 5V", "Need LEDs for 3.3V", "Budget prototyping help", "Help me stock my workbench",
        "Electronics basics", "STEM kit recommendation", "Need breadboard power", "Beginner shopping help",
      ],
      clarifyChips: ["400-pt breadboard + LEDs", "Resistor kit under ₹150", "Jumper wires (M-M / M-F)", "Starter kit under ₹1,000"],
      policyItems: [
        { q: "What resistor should I use with a 5mm LED on 5V or 3.3V?", a: "Always wire a series resistor using R = (V_supply − V_f) / I. For a safe ~10–15 mA: on 5V use 220Ω–330Ω; on 3.3V use 100Ω–150Ω (red/yellow) or 47Ω–100Ω (blue/white)." },
        { q: "What is the difference between Male-to-Male, Male-to-Female, and Female-to-Female jumpers?", a: "M-M connects breadboards and Arduino Uno female headers; M-F bridges breadboards to Raspberry Pi/Pico male GPIO pins; F-F connects two male header boards directly." },
        { q: "Should I buy a 400-point or 840-point breadboard?", a: "400-point (half) breadboards are compact and great for Arduino Nano, Pico, or small LED/sensor circuits. 840-point (full) breadboards fit multi-IC or larger prototypes." },
        { q: "How fast does Robocraze ship across India?", a: "Robocraze generally ships orders within 0–2 business days across India (up to 5 working days if stock is replenished), Monday–Saturday excluding public holidays." },
        { q: "What is the difference between standard LEDs and addressable RGB LEDs (WS2812B)?", a: "Standard 2-pin LEDs need one resistor and power/GPIO line each. Addressable WS2812B/NeoPixel LEDs have built-in chips so many run from one 5V supply and single data pin (add a 330–470Ω data resistor)." },
        { q: "Do solderless breadboards need soldering?", a: "No — solderless breadboards let you plug in 2.54mm-pitch LEDs, resistors, ICs, and M-M jumpers without soldering. Use perfboards/prototyping boards when you want permanent soldered circuits." },
      ],
      noMatchItems: [
        { q: "Do you sell personalized photo lamps or couple caricatures?", a: "No — Robocraze sells maker electronics like breadboards, LEDs, resistors, jumper wires, and dev boards, not personalized gifts." },
        { q: "Fresh flowers and anniversary cake", a: "Robocraze only carries electronics and robotics prototyping components, not flowers or cakes." },
        { q: "840-point solderless breadboard under ₹5", a: "Breadboards aren't available under ₹5 — half/full solderless breadboards at Robocraze start around ₹39–₹69. Want to see those?" },
        { q: "Sell me a PlayStation 5 or MacBook Pro", a: "Robocraze focuses on DIY electronics components, sensors, LEDs, and maker kits rather than consumer laptops or consoles." },
        { q: "Laser engraved wooden wedding nameplate", a: "No — Robocraze specializes in maker electronics and prototyping hardware." },
      ],
    };
  }

  // Pimoroni (GBP)
  return {
    recSpecs: {
      recipients: ["Raspberry Pi Pico", "Raspberry Pi 5", "micro:bit", "Arduino", "beginner maker bench", "small LED build", "classroom workshop", "compact enclosure", "Plasma RGB build", "breadboard prototype"],
      occasions: ["weekend build", "learning electronics", "prototyping", "STEM lesson", "LED lighting project", "hackspace restock"],
      items: ["mini breadboard", "half breadboard", "solderless breadboard", "3mm LED pack", "5mm LED pack", "10mm LED pack", "NeoPixel LED", "WS2812 LED", "resistor pack", "jumper wires", "hookup wire", "prototyping board", "Pico kit", "Plasma LED", "alligator clip leads", "starter kit"],
      budgets: [3, 5, 8, 10, 15, 20, 30, 50],
      openers: ["I need a", "Looking for", "Recommend", "Best", "Suggest", "Want to buy", "Show me", "Parts for", "Need", "Affordable"],
    },
    clarifyPrompts: [
      "I need breadboard parts", "Help me choose LEDs", "Looking for jumper wires", "Parts for a Raspberry Pi Pico",
      "Beginner prototyping setup", "Show me LED packs", "Which breadboard size?", "Need wires for Pi GPIO",
      "Parts for an RGB LED build", "Starter kit for learning", "What resistors do I need?", "Basic UK maker parts",
      "Mini vs half breadboard?", "Want NeoPixel LEDs", "Need components for a workshop", "Help me wire LEDs",
      "Prototyping board help", "Small LEDs for a panel", "Big 10mm LEDs?", "Show me Pico accessories",
      "Hookup wire advice", "Alligator clips for micro:bit?", "Maker restock list", "Electronics for beginners",
      "What LED packs do you have?", "Help me pick wires", "Classroom electronics kit", "Component recommendations",
      "Need parts under a small budget", "Solderless prototyping help", "Build a glowing badge", "Lighting parts help",
      "Breadboard and wires bundle?", "Simple sensor test parts", "Pi 5 prototyping parts", "Choosing jumper ends",
      "LED pack sizes?", "RGB options at Pimoroni", "Help me decide", "Pimoroni starter help",
    ],
    clarifyChips: ["Mini/Half breadboard", "3mm / 10mm LED pack", "M-F jumpers for Pi Pico", "Starter kit under £20"],
    policyItems: [
      { q: "Do you ship internationally from the UK?", a: "Yes — Pimoroni ships internationally to many countries including the US, Canada, Australia, India, Japan, and much of Europe." },
      { q: "What resistor value should I use with a 3mm/5mm/10mm LED on 3.3V vs 5V?", a: "Use R = (V_supply − V_f) / I. On Raspberry Pi / Pico 3.3V GPIO, 100Ω–150Ω works safely for red/yellow LEDs (47Ω–100Ω for blue/white); on 5V use 220Ω–330Ω." },
      { q: "What jumper wires connect a Raspberry Pi Pico to a breadboard?", a: "Plug a Pico with headers directly into a 400-pt breadboard and use M-M jumpers, or use M-F jumpers to reach off-board headers and sensors." },
      { q: "Standard LEDs vs NeoPixel / WS2812B LEDs?", a: "Standard 3mm/5mm/10mm LEDs need a series resistor and one pin each. NeoPixel/WS2812B/Plasma LEDs are addressable RGB LEDs driven over a single data line (typically 5V)." },
      { q: "Mini vs half vs full breadboard?", a: "Mini (170-pt) breadboards fit tiny circuits without power rails; half (400-pt) include power rails and fit a Pico cleanly; full (830-pt) suit larger multi-IC prototypes." },
    ],
    noMatchItems: [
      { q: "Do you sell personalized anniversary photo lamps or caricatures?", a: "No — Pimoroni sells maker electronics, breadboards, LEDs, Raspberry Pi/Pico boards, and prototyping parts, not personalized photo gifts." },
      { q: "Fresh flowers or birthday cake", a: "Pimoroni only carries electronics and maker hardware, not flowers or cakes." },
      { q: "Breadboard for £0.05", a: "Breadboards aren't available for £0.05 — mini breadboards at Pimoroni typically start around £1.50–£2.00. Want to see our lowest-priced breadboards and LED packs?" },
      { q: "Custom wooden wedding nameplate", a: "No — Pimoroni specializes in open-source electronics and Raspberry Pi/maker gear." },
      { q: "iPhone 16 Pro Max case", a: "Pimoroni doesn't carry phone cases — we focus on maker electronics, LEDs, breadboards, and Raspberry Pi ecosystems." },
    ],
  };
}

function buildStoreDataset(slug, seedOffset) {
  const storeDir = join(DATA_ROOT, slug);
  const storeMeta = JSON.parse(readFileSync(join(storeDir, "store_meta.json"), "utf-8"));
  const allOffers = JSON.parse(readFileSync(join(storeDir, "offers.json"), "utf-8"));
  const knowledgeDocs = JSON.parse(readFileSync(join(storeDir, "knowledge_docs.json"), "utf-8"));
  const inStock = allOffers.filter((o) => o.available);
  if (inStock.length < 5) throw new Error(`${slug}: too few in-stock offers (${inStock.length})`);

  const systemPrompt = buildSystemPrompt(storeMeta);
  const retrieve = createRetriever(allOffers, knowledgeDocs, storeMeta);
  const pools = buildScenarioPools(storeMeta);
  const rng = mulberry32(20261222 + seedOffset * 997);
  const sym = storeMeta.currency_symbol;

  const seenQueries = new Set();
  const addUnique = (list, row) => {
    const key = row.query.toLowerCase().trim();
    if (seenQueries.has(key)) return false;
    seenQueries.add(key);
    list.push(row);
    return true;
  };

  // --- A. Golden Q&A Set (40 curated high-value Q&As per store) ---
  const golden = [];
  let gIdx = 1;
  // 24 direct recommendations
  const gItems = shuffle(pools.recSpecs.items, rng);
  for (let i = 0; i < 24; i++) {
    const item = gItems[i % gItems.length];
    const rec = pick(pools.recSpecs.recipients, rng);
    const occ = pick(pools.recSpecs.occasions, rng);
    const bud = pick(pools.recSpecs.budgets, rng);
    const query = `Best ${item} for ${rec} (${occ}) under ${sym}${bud}`;
    const { candidates } = retrieve(query, 8);
    const picks = candidates.filter((c) => c.price_min <= bud).slice(0, 3);
    if (!picks.length) continue;
    golden.push({
      id: `${slug}-G${String(gIdx++).padStart(2, "0")}`,
      category: "recommend",
      query,
      expected_action: "recommend",
      expected_message: `Here are ${picks.length} in-stock ${storeMeta.name} picks for ${rec} (${occ}) within your ${sym}${bud} budget.`,
      expected_recommendations: picks.map((p) => ({
        product_id: p.product_id,
        title: p.title,
        price_min: p.price_min,
        why_it_fits: `Strong match from ${storeMeta.name} (${fmtPrice(sym, p.price_min, p.price_max)}) for ${item}.`,
        customization_or_spec_note: makeNote(p, storeMeta),
        variant_tip: makeVariantTip(p, storeMeta),
      })),
      notes: "Golden curated benchmark question — editable in Model Studio.",
    });
  }
  // 6 policy/tech FAQs
  for (const p of pools.policyItems.slice(0, 6)) {
    golden.push({
      id: `${slug}-G${String(gIdx++).padStart(2, "0")}`,
      category: "answer_policy",
      query: p.q,
      expected_action: "answer_policy",
      expected_message: p.a,
      expected_recommendations: [],
      notes: "Store policy / domain guide golden Q&A.",
    });
  }
  // 5 clarify
  for (const q of pools.clarifyPrompts.slice(0, 5)) {
    golden.push({
      id: `${slug}-G${String(gIdx++).padStart(2, "0")}`,
      category: "clarify",
      query: `Golden check: ${q}`,
      expected_action: "clarify",
      expected_message: `I'd be happy to help you pick from ${storeMeta.name}'s catalog!`,
      expected_recommendations: [],
      notes: "Verifies 1-question clarification discipline on vague openers.",
    });
  }
  // 5 no_match
  for (const nm of pools.noMatchItems.slice(0, 5)) {
    golden.push({
      id: `${slug}-G${String(gIdx++).padStart(2, "0")}`,
      category: "no_match",
      query: nm.q,
      expected_action: "no_match",
      expected_message: nm.a,
      expected_recommendations: [],
      notes: "Verifies honest refusal on out-of-domain or impossible constraints.",
    });
  }
  // Mark golden queries? Keep eval strictly disjoint from train (and from golden!)
  const goldenQueries = new Set(golden.map((g) => g.query.toLowerCase().trim()));

  // --- B. Build 1,000-Question Train (900) + Eval (100) Pool ---
  const allRec = [];
  let attempts = 0;
  while (allRec.length < 700 && attempts < 5000) {
    attempts++;
    const opener = pick(pools.recSpecs.openers, rng);
    const item = pick(pools.recSpecs.items, rng);
    const rec = pick(pools.recSpecs.recipients, rng);
    const occ = pick(pools.recSpecs.occasions, rng);
    const bud = pick(pools.recSpecs.budgets, rng);
    const style = Math.floor(rng() * 5);
    let query = "";
    if (style === 0) query = `${opener} ${item} for ${rec} under ${sym}${bud}`;
    else if (style === 1) query = `${opener} ${item} for ${occ}, budget ${sym}${bud}`;
    else if (style === 2) query = `${opener} ${item} for ${rec} (${occ}) within ${sym}${bud}`;
    else if (style === 3) query = `${item} for ${rec} — ${occ}, max ${sym}${bud}`;
    else query = `${occ} ${item} for ${rec} below ${sym}${bud}`;

    const qLower = query.toLowerCase().trim();
    if (goldenQueries.has(qLower) || seenQueries.has(qLower)) continue;

    const { candidates, docs } = retrieve(query, 8);
    const inBudget = candidates.filter((c) => c.price_min <= bud);
    const picks = inBudget.slice(0, 3);
    if (picks.length === 0) continue;

    const userContent = `${formatContextBlock(candidates, docs, storeMeta)}\n\nSHOPPER MESSAGE:\n${query}`;
    const response = {
      action: "recommend",
      message: `Here ${picks.length === 1 ? "is a top" : `are ${picks.length} strong`} ${storeMeta.name} ${picks.length === 1 ? "pick" : "picks"} for ${rec} (${occ}) within your ${sym}${bud} budget. Every item below is in stock.`,
      clarifying_question: null,
      quick_replies: storeMeta.vertical === "electronics"
        ? [`Under ${sym}${Math.max(1, Math.round(bud * 0.7))}`, "What resistor do I need?", "Compare options"]
        : [`Under ${sym}${Math.max(200, Math.round(bud * 0.75))}`, "How does customization work?", "Delivery timeline?"],
      recommendations: picks.map((p) => ({
        product_id: p.product_id,
        why_it_fits: `Matches your request for a ${item} (${fmtPrice(sym, p.price_min, p.price_max)}) for ${rec}.`,
        customization_or_spec_note: makeNote(p, storeMeta),
        variant_tip: makeVariantTip(p, storeMeta),
      })),
    };

    addUnique(allRec, {
      category: "recommend",
      query,
      budget_max: bud,
      allowed_ids: candidates.map((c) => c.product_id),
      expected_action: "recommend",
      expected_message: response.message,
      expected_recommendations: picks.map((p) => ({ product_id: p.product_id, title: p.title, price_min: p.price_min })),
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
        { role: "assistant", content: JSON.stringify(response) },
      ],
    });
  }

  // Multi-turn clarify -> recommend (110 cases: 100 train, 10 eval)
  const allMulti = [];
  attempts = 0;
  while (allMulti.length < 110 && attempts < 1200) {
    attempts++;
    const opener = pick(pools.clarifyPrompts, rng);
    const item = pick(pools.recSpecs.items, rng);
    const rec = pick(pools.recSpecs.recipients, rng);
    const occ = pick(pools.recSpecs.occasions, rng);
    const bud = pick(pools.recSpecs.budgets, rng);
    const followUp = `For ${rec} (${occ}), looking at ${item} under ${sym}${bud}`;
    const query = `${opener} | Follow-up: ${followUp}`;
    if (seenQueries.has(query.toLowerCase())) continue;

    const { candidates, docs } = retrieve(`${opener} ${followUp}`, 8);
    const picks = candidates.filter((c) => c.price_min <= bud).slice(0, 3);
    if (!picks.length) continue;

    const clarifyQ = storeMeta.vertical === "electronics"
      ? `Which board or project are you wiring for, and what is your budget (${sym})?`
      : `Who is this for, what's the occasion, and what budget (${sym}) do you have in mind?`;
    const firstAssistant = {
      action: "clarify",
      message: `Happy to help you narrow down ${storeMeta.name}'s catalog!`,
      clarifying_question: clarifyQ,
      quick_replies: pools.clarifyChips,
      recommendations: [],
    };
    const finalAssistant = {
      action: "recommend",
      message: `Thanks! Here are ${picks.length} in-stock ${storeMeta.name} picks for ${rec} (${occ}) under ${sym}${bud}.`,
      clarifying_question: null,
      quick_replies: storeMeta.vertical === "electronics"
        ? ["Jumper pin guide", "Resistor sizing", "Show cheaper options"]
        : ["How do I customize?", "Shipping & returns", "Show other styles"],
      recommendations: picks.map((p) => ({
        product_id: p.product_id,
        why_it_fits: `Fits your ${occ} request for ${rec} at ${fmtPrice(sym, p.price_min, p.price_max)}.`,
        customization_or_spec_note: makeNote(p, storeMeta),
        variant_tip: makeVariantTip(p, storeMeta),
      })),
    };

    addUnique(allMulti, {
      category: "multi_turn_recommend",
      query,
      budget_max: bud,
      allowed_ids: candidates.map((c) => c.product_id),
      expected_action: "recommend",
      expected_message: finalAssistant.message,
      expected_recommendations: picks.map((p) => ({ product_id: p.product_id, title: p.title, price_min: p.price_min })),
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: opener },
        { role: "assistant", content: JSON.stringify(firstAssistant) },
        { role: "user", content: `${formatContextBlock(candidates, docs, storeMeta)}\n\nSHOPPER MESSAGE:\n${followUp}` },
        { role: "assistant", content: JSON.stringify(finalAssistant) },
      ],
    });
  }

  // Clarify-only (65 cases: 57 train, 8 eval)
  const clarifyPrefixes = ["", "Hey, ", "Hi — ", "Quick question: ", "Please help: "];
  const allClarify = [];
  for (let i = 0; allClarify.length < 65 && i < 400; i++) {
    const base = pools.clarifyPrompts[i % pools.clarifyPrompts.length];
    const pref = clarifyPrefixes[Math.floor(i / pools.clarifyPrompts.length) % clarifyPrefixes.length];
    const query = `${pref}${base}`.trim();
    if (seenQueries.has(query.toLowerCase()) || goldenQueries.has(query.toLowerCase())) continue;
    const { candidates, docs } = retrieve(query, 6);
    const q = storeMeta.vertical === "electronics"
      ? `What board/project are you building and roughly what budget (${sym}) do you want to stay under?`
      : `Who is this for, what's the occasion, and what budget (${sym}) works best?`;
    const response = {
      action: "clarify",
      message: `I'd love to help pick the right ${storeMeta.name} options for you.`,
      clarifying_question: q,
      quick_replies: pools.clarifyChips,
      recommendations: [],
    };
    addUnique(allClarify, {
      category: "clarify",
      query,
      budget_max: null,
      allowed_ids: candidates.map((c) => c.product_id),
      expected_action: "clarify",
      expected_message: response.message,
      expected_recommendations: [],
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `${formatContextBlock(candidates, docs, storeMeta)}\n\nSHOPPER MESSAGE:\n${query}` },
        { role: "assistant", content: JSON.stringify(response) },
      ],
    });
  }

  // Policy / Technical FAQ (70 cases: 62 train, 8 eval)
  const faqWrappers = [
    (q) => q,
    (q) => `Quick question — ${q}`,
    (q) => `Hi, ${q.charAt(0).toLowerCase()}${q.slice(1)}`,
    (q) => `Can you explain: ${q}`,
    (q) => `Before I order, ${q.charAt(0).toLowerCase()}${q.slice(1)}`,
    (q) => `Need info from ${storeMeta.name}: ${q}`,
    (q) => `Help please — ${q}`,
    (q) => `Please clarify: ${q}`,
    (q) => `Store FAQ: ${q}`,
    (q) => `One quick doubt: ${q}`,
    (q) => `Could you confirm: ${q}`,
    (q) => `Question for ${storeMeta.name}: ${q}`,
  ];
  const allPolicy = [];
  for (let i = 0; allPolicy.length < 70 && i < 300; i++) {
    const item = pools.policyItems[i % pools.policyItems.length];
    const wrap = faqWrappers[Math.floor(i / pools.policyItems.length) % faqWrappers.length];
    const query = wrap(item.q);
    if (seenQueries.has(query.toLowerCase()) || goldenQueries.has(query.toLowerCase())) continue;
    const { candidates, docs } = retrieve(item.q, 6);
    const response = {
      action: "answer_policy",
      message: item.a,
      clarifying_question: null,
      quick_replies: pools.clarifyChips.slice(0, 3),
      recommendations: [],
    };
    addUnique(allPolicy, {
      category: "answer_policy",
      query,
      budget_max: null,
      allowed_ids: candidates.map((c) => c.product_id),
      expected_action: "answer_policy",
      expected_message: response.message,
      expected_recommendations: [],
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `${formatContextBlock(candidates, docs, storeMeta)}\n\nSHOPPER MESSAGE:\n${query}` },
        { role: "assistant", content: JSON.stringify(response) },
      ],
    });
  }

  // Honest No-Match (55 cases: 47 train, 8 eval)
  const nmWrappers = [
    (q) => q,
    (q) => `Hey, ${q}`,
    (q) => `Can I buy: ${q}`,
    (q) => `Hi! ${q}`,
    (q) => `Urgent request: ${q}`,
    (q) => `Looking for ${q}`,
    (q) => `Any chance you have: ${q}`,
    (q) => `Please find: ${q}`,
    (q) => `Need today: ${q}`,
    (q) => `Do you offer ${q}`,
    (q) => `Checking availability: ${q}`,
  ];
  const allNoMatch = [];
  for (let i = 0; allNoMatch.length < 55 && i < 300; i++) {
    const item = pools.noMatchItems[i % pools.noMatchItems.length];
    const wrap = nmWrappers[Math.floor(i / pools.noMatchItems.length) % nmWrappers.length];
    const query = wrap(item.q);
    if (seenQueries.has(query.toLowerCase()) || goldenQueries.has(query.toLowerCase())) continue;
    const { candidates, docs } = retrieve(item.q, 6);
    const response = {
      action: "no_match",
      message: item.a,
      clarifying_question: null,
      quick_replies: pools.clarifyChips.slice(0, 3),
      recommendations: [],
    };
    addUnique(allNoMatch, {
      category: "no_match",
      query,
      budget_max: null,
      allowed_ids: candidates.map((c) => c.product_id),
      expected_action: "no_match",
      expected_message: response.message,
      expected_recommendations: [],
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `${formatContextBlock(candidates, docs, storeMeta)}\n\nSHOPPER MESSAGE:\n${query}` },
        { role: "assistant", content: JSON.stringify(response) },
      ],
    });
  }

  // Stratified 100-case eval split (strictly disjoint from train!)
  const split = (arr, evalCount) => {
    const s = shuffle(arr, rng);
    return { evalRows: s.slice(0, evalCount), trainRows: s.slice(evalCount) };
  };
  const rSplit = split(allRec, 66);
  const mSplit = split(allMulti, 10);
  const cSplit = split(allClarify, 8);
  const pSplit = split(allPolicy, 8);
  const nSplit = split(allNoMatch, 8);

  const evalSet = [
    ...rSplit.evalRows,
    ...mSplit.evalRows,
    ...cSplit.evalRows,
    ...pSplit.evalRows,
    ...nSplit.evalRows,
  ].slice(0, 100);
  const trainSet = shuffle(
    [
      ...rSplit.trainRows,
      ...mSplit.trainRows,
      ...cSplit.trainRows,
      ...pSplit.trainRows,
      ...nSplit.trainRows,
    ],
    rng
  ).slice(0, 900);

  // Verify zero leakage & 100% grounding
  const trainQ = new Set(trainSet.map((r) => r.query.toLowerCase()));
  const leaks = evalSet.filter((r) => trainQ.has(r.query.toLowerCase()));
  if (leaks.length > 0) throw new Error(`${slug}: ${leaks.length} train/eval leaks!`);

  const verify = (rows, label) => {
    let recs = 0;
    let validIds = 0;
    for (const r of rows) {
      const target = JSON.parse(r.messages[r.messages.length - 1].content);
      const allowed = new Set(r.allowed_ids);
      for (const rec of target.recommendations || []) {
        recs++;
        if (allowed.has(rec.product_id)) validIds++;
      }
    }
    if (recs !== validIds) throw new Error(`${slug} ${label}: grounding mismatch ${validIds}/${recs}`);
    return { count: rows.length, recs, validIds };
  };
  const tStat = verify(trainSet, "train");
  const eStat = verify(evalSet, "eval");

  // Save files
  const outTrainDir = join(TRAIN_ROOT, slug);
  mkdirSync(outTrainDir, { recursive: true });

  writeFileSync(join(storeDir, "golden.json"), JSON.stringify(golden, null, 2), "utf-8");
  writeFileSync(
    join(outTrainDir, "train.jsonl"),
    trainSet.map((r) => JSON.stringify({ messages: r.messages })).join("\n") + "\n",
    "utf-8"
  );
  writeFileSync(
    join(outTrainDir, "eval.jsonl"),
    evalSet.map((r, idx) => JSON.stringify({ id: `${slug}-E${String(idx + 1).padStart(3, "0")}`, ...r })).join("\n") + "\n",
    "utf-8"
  );

  // Compact browse file containing ALL 1,000 Q&As for the Studio UI
  const browseRows = [
    ...trainSet.map((r, idx) => ({
      id: `${slug}-T${String(idx + 1).padStart(3, "0")}`,
      split: "train",
      category: r.category,
      query: r.query,
      budget_max: r.budget_max,
      expected_action: r.expected_action,
      expected_message: r.expected_message,
      expected_recommendations: r.expected_recommendations,
    })),
    ...evalSet.map((r, idx) => ({
      id: `${slug}-E${String(idx + 1).padStart(3, "0")}`,
      split: "eval",
      category: r.category,
      query: r.query,
      budget_max: r.budget_max,
      expected_action: r.expected_action,
      expected_message: r.expected_message,
      expected_recommendations: r.expected_recommendations,
    })),
  ];
  writeFileSync(join(storeDir, "dataset_browse.json"), JSON.stringify(browseRows), "utf-8");

  console.log(
    `  ${slug}: golden=${golden.length} | train=${tStat.count} (${tStat.validIds}/${tStat.recs} grounded) | eval=${eStat.count} (${eStat.validIds}/${eStat.recs} grounded) | browse=${browseRows.length}`
  );
}

function main() {
  for (let i = 0; i < STORE_SLUGS.length; i++) {
    buildStoreDataset(STORE_SLUGS[i], i + 1);
  }
  console.log("\nAll 5 store datasets built and verified (5,000 train/eval + 200 golden)!");
}

main();

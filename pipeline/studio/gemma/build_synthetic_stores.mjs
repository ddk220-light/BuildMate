// Build 2 meta-training mini-stores (chai_and_craft, atelier_nomad)
// and 1 strictly HELD-OUT unseen 4th store (mitti_and_bloom) for cross-shop generalization audit.
// Output: research/gemma-data/stores/<slug>/{store_meta,offers,gift_tags,store_profile,knowledge_docs}.json

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..", "..");
const OUT_ROOT = join(ROOT, "research", "gemma-data", "stores");

function makeOffer(retailer, id, title, priceMin, priceMax, kind, options, tags, summary, requiresPhoto, requiresText, leadDays, charLimit = null) {
  return {
    retailer,
    vertical: "gifts",
    product_id: String(id),
    handle: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    title,
    url: `https://${retailer.replace(/_/g, "")}.example/products/${id}`,
    vendor: retailer,
    currency: "INR",
    price_min: priceMin,
    price_max: priceMax ?? priceMin,
    available: true,
    variant_count: options.reduce((a, o) => a * o.values.length, 1) || 1,
    options,
    collections: [],
    tags,
    image_url: `https://cdn.${retailer.replace(/_/g, "")}.example/${id}.jpg`,
    description_text: summary,
    enriched: {
      product_kind: kind,
      requires_photo: requiresPhoto,
      photo_count_hints: requiresPhoto ? [1] : [],
      requires_text_or_engraving: requiresText,
      char_limit_hint: charLimit,
      dimensions_hint: null,
      lead_time_hint: `${leadDays} days`,
      occasions: [],
      customization_summary: requiresPhoto && requiresText ? "photo + custom text" : requiresPhoto ? "clear photo" : requiresText ? "custom text" : "ready to gift",
      variant_summary: options.map((o) => `${o.name}: ${o.values.join(" / ")}`).join("; "),
    },
  };
}

function writeStore(slug, meta, offers, tagsById, profile, docs) {
  const dir = join(OUT_ROOT, slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "store_meta.json"), JSON.stringify(meta, null, 2), "utf-8");
  writeFileSync(join(dir, "offers.json"), JSON.stringify(offers, null, 2), "utf-8");
  writeFileSync(join(dir, "gift_tags.json"), JSON.stringify(tagsById, null, 2), "utf-8");
  writeFileSync(join(dir, "store_profile.json"), JSON.stringify(profile, null, 2), "utf-8");
  writeFileSync(join(dir, "knowledge_docs.json"), JSON.stringify(docs, null, 2), "utf-8");
  console.log(`Wrote synthetic store ${slug}: ${offers.length} offers, ${docs.length} docs -> ${dir}`);
}

// ======================= 1. META-TRAIN STORE: chai_and_craft =======================
function buildChaiAndCraft() {
  const slug = "chai_and_craft";
  const tinOpt = { name: "Tin Finish", values: ["Matte Sage", "Brushed Brass", "Terracotta Red"] };
  const blendOpt = { name: "Tea Blend", values: ["Assam Masala Chai", "Darjeeling First Flush", "Kashmiri Kahwa", "Hibiscus Rose"] };
  const boxOpt = { name: "Box Style", values: ["Kraft Ribbon", "Keepsake Wood"] };

  const items = [
    ["cc-101", "Royal Masala Chai & Brass Infuser Box", 899, 1099, "hamper", [tinOpt, blendOpt], ["chai", "brass", "infuser"], ["mom", "dad", "colleague", "friend"], ["birthday", "housewarming", "diwali", "thank_you"], ["elegant_decor", "practical"], "text", "hero", 3, "Loose-leaf tea paired with a solid brass infuser and custom sleeve."],
    ["cc-102", "Kashmiri Kahwa Saffron Tin Duo", 1199, 1399, "hamper", [tinOpt, blendOpt], ["kahwa", "saffron", "tea"], ["mom", "dad", "couple", "colleague"], ["anniversary", "housewarming", "diwali", "wedding"], ["premium", "elegant_decor"], "text", "hero", 3, "Aromatic saffron-almond kahwa in twin gift tins with calligraphy note."],
    ["cc-103", "Midnight Chai & Artisanal Biscotti Crate", 1049, 1249, "hamper", [blendOpt, boxOpt], ["biscotti", "snacks", "tea"], ["friend", "sister", "brother", "girlfriend"], ["birthday", "just_because", "rakhi"], ["fun", "cute"], "text", "hero", 3, "Cozy evening tea paired with almond-cardamom biscotti for late-night chats."],
    ["cc-104", "First Flush Darjeeling Estate Reserve", 1599, 1799, "hamper", [tinOpt, boxOpt], ["darjeeling", "single_origin", "tea"], ["dad", "colleague", "husband", "mom"], ["fathers_day", "farewell", "promotion", "birthday"], ["premium", "elegant_decor"], "text", "hero", 3, "Single-estate spring harvest Darjeeling packed in an heirloom gift chest."],
    ["cc-105", "Rose & Cardamom Pista Mithai Tea Trunk", 1499, 1699, "hamper", [boxOpt, blendOpt], ["mithai", "sweet", "festive"], ["couple", "mom", "dad", "friend"], ["diwali", "wedding", "housewarming", "anniversary"], ["premium", "sentimental"], "text", "hero", 3, "Fresh artisanal pista mithai paired with fragrant floral teas."],
    ["cc-106", "Evening Unwind Chamomile & Honey Set", 799, 949, "hamper", [tinOpt], ["chamomile", "calm", "honey"], ["mom", "wife", "sister", "friend"], ["birthday", "mothers_day", "just_because"], ["cute", "sentimental"], "text", "hero", 3, "Caffeine-free calming blossoms and raw forest honey for quiet evenings."],
    ["cc-107", "Rakhi Chai-Time Sibling Feast Box", 999, 1199, "hamper", [blendOpt, boxOpt], ["rakhi", "sibling", "tea"], ["brother", "sister"], ["rakhi"], ["fun", "sentimental"], "text", "hero", 3, "Festive Rakhi edition tea tin with roasted snacks and a keepsake card."],
    ["cc-108", "Farewell Executive Tea & Brass Tumbler Kit", 1699, 1899, "hamper", [tinOpt, blendOpt], ["executive", "farewell", "office"], ["colleague", "dad", "husband"], ["farewell", "promotion", "thank_you"], ["premium", "practical"], "text", "hero", 3, "Refined brass-lid travel tumbler and estate tea tin for a classy send-off."],
    ["cc-109", "Weekend Brunch Chai & Maple Granola Box", 1299, 1449, "hamper", [blendOpt, boxOpt], ["brunch", "granola", "tea"], ["couple", "friend", "wife", "husband"], ["housewarming", "anniversary", "wedding"], ["practical", "cute"], "text", "hero", 3, "Relaxed Sunday morning tea paired with small-batch spiced granola."],
    ["cc-110", "Spiced Diwali Brass Diya & Chai Chest", 2199, 2499, "hamper", [tinOpt, blendOpt], ["diwali", "diya", "brass"], ["couple", "colleague", "mom", "dad"], ["diwali", "housewarming", "wedding"], ["premium", "spiritual"], "text", "hero", 4, "Hand-cast brass diyas alongside two heritage tea blends in a keepsake chest."],
    ["cc-111", "Couple's Morning Brew Twin Kulhad Set", 1149, 1349, "drinkware", [blendOpt], ["kulhad", "couple", "ceramic"], ["couple", "wife", "husband", "girlfriend"], ["anniversary", "valentines", "wedding"], ["romantic", "sentimental"], "text", "hero", 3, "Hand-thrown terracotta kulhads paired with aromatic Assam masala blend."],
    ["cc-112", "Mini Spice & Saffron Tasting Flight", 649, 749, "hamper", [blendOpt], ["tasting", "sampler", "tea"], ["friend", "colleague", "sister", "brother"], ["birthday", "thank_you", "just_because"], ["fun", "practical"], "none", "hero", 2, "Four pocket-sized loose-leaf samplers for someone discovering great chai."],
    ["cc-113", "Bride & Groom Heritage Tea Trousseau", 2499, 2799, "hamper", [boxOpt, tinOpt], ["wedding", "trousseau", "luxury"], ["couple", "wife", "husband"], ["wedding", "anniversary"], ["premium", "romantic"], "text", "hero", 4, "Grand celebratory tea chest with four tins, brass spoon, and custom sleeve."],
    ["cc-114", "Work-From-Home Focus Matcha & Mint Caddy", 949, 1099, "hamper", [tinOpt], ["matcha", "mint", "desk"], ["colleague", "friend", "brother", "boyfriend"], ["birthday", "promotion", "farewell"], ["practical", "elegant_decor"], "text", "hero", 3, "Crisp green tea blend designed to keep desk afternoons calm and focused."],
    ["cc-115", "New Home Masala Chai & Coaster Welcome", 1399, 1599, "hamper", [tinOpt, blendOpt], ["housewarming", "coaster", "home"], ["couple", "friend", "mom", "dad"], ["housewarming", "wedding"], ["elegant_decor", "practical"], "text", "hero", 3, "Warm welcome box with Assam masala tin and inlaid stone coasters."],
    ["cc-116", "Sweet Tooth Jaggery Fudge & Ginger Chai", 849, 999, "hamper", [boxOpt], ["chocolate", "fudge", "sweet"], ["sister", "girlfriend", "friend", "brother"], ["birthday", "valentines", "just_because"], ["cute", "fun"], "text", "hero", 3, "Rich artisanal jaggery chocolate fudge paired with warming ginger tea."],
    ["cc-117", "Solid Brass Tea Measuring Spoon", 299, 349, "keepsake_accessory", [{ name: "Finish", values: ["Antique Brass", "Matte Gold"] }], ["spoon", "brass", "addon"], ["mom", "dad", "colleague", "friend"], ["birthday", "housewarming", "thank_you", "diwali"], ["elegant_decor", "practical"], "none", "addon", 2, "Weighted brass caddy spoon for measuring loose-leaf tea cleanly."],
    ["cc-118", "Handwoven Cotton Infuser Pouches (Pack of 12)", 249, 299, "keepsake_accessory", [], ["infuser", "addon"], ["friend", "colleague", "mom", "sister"], ["birthday", "thank_you", "just_because"], ["practical"], "none", "addon", 2, "Reusable unbleached muslin tea bags for effortless loose-leaf brewing."],
    ["cc-119", "Custom Calligraphy Greeting Card", 149, 199, "stationery", [], ["card", "note", "addon"], ["wife", "husband", "girlfriend", "boyfriend", "mom", "dad", "friend"], ["birthday", "anniversary", "wedding", "thank_you"], ["sentimental", "cute"], "text", "addon", 2, "Hand-lettered cotton card carrying your personal 40-char dedication."],
    ["cc-120", "Cardamom Raw Honey Jar (120g)", 349, 399, "keepsake_accessory", [], ["honey", "addon"], ["mom", "dad", "colleague", "friend"], ["housewarming", "birthday", "diwali", "mothers_day"], ["practical", "cute"], "none", "addon", 2, "Small-batch cardamom-infused wildflower honey jar."],
    ["cc-121", "Rose Petal Botanical Sugar Cubes", 279, 329, "keepsake_accessory", [], ["sugar", "rose", "addon"], ["wife", "girlfriend", "sister", "mom"], ["birthday", "anniversary", "valentines"], ["cute", "romantic"], "none", "addon", 2, "Delicate pink sugar cubes infused with dried Kannauj rose petals."],
    ["cc-122", "Floral Ceramic Coaster Pair", 399, 449, "keepsake_accessory", [{ name: "Glaze", values: ["Ivory Gold", "Sage Leaf"] }], ["coaster", "addon"], ["colleague", "couple", "friend", "mom"], ["housewarming", "farewell", "birthday"], ["elegant_decor", "practical"], "none", "addon", 2, "Heat-safe hand-glazed coaster pair for daily tea desks."],
    ["cc-123", "Mini Roasted Almond Brittle Tin", 329, 379, "keepsake_accessory", [], ["snacks", "almond", "addon"], ["brother", "friend", "colleague", "dad"], ["birthday", "diwali", "rakhi"], ["fun", "practical"], "none", "addon", 2, "Crunchy toasted almond chikki bites in a reusable pocket tin."],
    ["cc-124", "Brass Tea Strainer with Drip Cup", 449, 499, "keepsake_accessory", [{ name: "Finish", values: ["Brushed Brass", "Aged Copper"] }], ["strainer", "brass", "addon"], ["mom", "dad", "colleague", "wife"], ["housewarming", "birthday", "mothers_day", "fathers_day"], ["elegant_decor", "practical"], "none", "addon", 2, "Fine-mesh traditional strainer paired with a neat resting cup."],
  ];

  const offers = [];
  const tagsById = {};
  for (const [id, title, pmin, pmax, kind, opts, rawTags, recs, occs, vibes, pers, role, lead, summary] of items) {
    offers.push(makeOffer(slug, id, title, pmin, pmax, kind, opts, rawTags, summary, false, pers === "text", lead, pers === "text" ? 40 : null));
    tagsById[id] = { recipients: recs, occasions: occs, vibes, personalization: pers, role, lead_days: lead, gift_summary: summary };
  }

  const meta = {
    slug, name: "Chai & Craft", domain: "chaiandcraft.example", vertical: "gifts", currency: "INR", currency_symbol: "₹",
    accent: "#8A5A36", tagline: "Artisanal loose-leaf teas, brass infusers & gourmet mithai hampers",
    ingested_at: new Date().toISOString(), clean_offers_count: offers.length, in_stock_count: offers.length, knowledge_docs_count: 6,
    price_range: { min: 149, max: 2799 },
  };
  const profile = {
    slug,
    strengths: ["Small-batch single-origin Indian teas in reusable keepsake tins", "Artisanal brass teaware paired with fresh mithai and honey", "Complimentary calligraphy gift sleeve up to 40 characters"],
    signature_vibes: ["elegant_decor", "premium", "practical", "sentimental"],
    hero_kinds: ["hamper", "drinkware"],
    preferred_addon_kinds: ["keepsake_accessory", "stationery"],
    personalization_focus: "Custom calligraphy sleeve (max 40 characters, English letters & dates only) wrapped around every hamper.",
    budget_sweet_spot: { min: 850, max: 1650 },
    lead_time_note: "Free standard shipping (3–5 days). Express courier +₹120 in select metros (2 days). COD available only up to ₹1,800 with +₹150 fee.",
    tone: "Cozy, grounded, sensory and refined — like a warm tea-room host.",
    owner_notes: "Pair tea lovers with the right blend (Darjeeling for purists, Assam Masala for bold flavor, Kahwa for festive luxury, Chamomile for calm evenings). Warn clearly about the ₹1,800 COD limit and 48h perishable claim window.",
    express_fee: 120, cod_fee: 150, cod_max_price: 1800,
  };
  const docs = [
    { id: "cc-cod", topic: "Cash on Delivery (COD) & Payment Policy", source: "owner_upload", content: "COD is available only on orders up to ₹1,800 and carries a +₹150 handling fee. Orders above ₹1,800 (such as the Diwali Chest or Wedding Trousseau) require prepaid UPI, card, or net banking." },
    { id: "cc-perishable", topic: "Perishable Damage & 48-Hour Claim Policy", source: "owner_upload", content: "Because teas, mithai, and baked biscotti are perishable food items, returns are not accepted. Any transit damage, broken seal, or stale batch must be reported within 48 hours of delivery with a clear photo for a free replacement or store credit." },
    { id: "cc-sleeve", topic: "Custom Calligraphy Sleeve Rules (Max 40 Chars)", source: "owner_upload", content: "Every hamper includes a complimentary hand-calligraphed gift sleeve limited to 40 characters (English letters, numbers, and basic punctuation only — no emojis)." },
    { id: "cc-shipping", topic: "Shipping Timelines & Express Delivery", source: "owner_upload", content: "Orders dispatch in 1 business day (same day if ordered before 1 PM IST). Standard delivery is free (3–5 days pan-India). Express 2-day air delivery is +₹120 in Delhi, Mumbai, Bangalore, Pune, and Hyderabad." },
    { id: "cc-shelf", topic: "Shelf Life & Storage Guide", source: "owner_upload", content: "Loose-leaf teas stay fresh for 12 months in airtight tins away from sunlight. Artisanal mithai stays fresh for 10 days chilled; biscotti for 30 days sealed." },
    { id: "cc-diet", topic: "Dietary & Allergen Notes", source: "owner_upload", content: "All mithai and biscotti are 100% vegetarian and eggless. Mithai contains dairy and tree nuts (pistachio/almond); tea blends and raw honey are naturally gluten-free and dairy-free." },
  ];
  writeStore(slug, meta, offers, tagsById, profile, docs);
}

// ======================= 2. META-TRAIN STORE: atelier_nomad =======================
function buildAtelierNomad() {
  const slug = "atelier_nomad";
  const colorOpt = { name: "Leather Color", values: ["Espresso Brown", "Cognac Tan", "Olive Slate", "Midnight Black"] };
  const charmOpt = { name: "Charm Finish", values: ["Brushed Brass", "Matte Silver", "No Charm"] };

  const items = [
    ["an-201", "Monogrammed Vegan-Leather Passport Sleeve", 899, 1099, "keepsake_accessory", [colorOpt, charmOpt], ["passport", "travel", "leather"], ["boyfriend", "girlfriend", "husband", "wife", "friend"], ["birthday", "anniversary", "graduation", "farewell"], ["practical", "premium"], "text", "hero", 2, "Slim RFID-safe passport cover blind-debossed with up to 8 uppercase letters."],
    ["an-202", "Jetsetter Passport + Luggage Tag Duo", 1399, 1699, "hamper", [colorOpt, charmOpt], ["travel", "luggage", "set"], ["couple", "husband", "wife", "friend"], ["wedding", "anniversary", "honeymoon", "farewell"], ["premium", "practical"], "text", "hero", 2, "Coordinated passport sleeve and buckled bag tag in matching vegan leather."],
    ["an-203", "Nomad Tech & Cable Organizer Roll", 1199, 1399, "keepsake_accessory", [colorOpt], ["tech", "organizer", "desk"], ["brother", "boyfriend", "colleague", "dad"], ["birthday", "farewell", "promotion", "fathers_day"], ["practical", "elegant_decor"], "text", "hero", 2, "Roll-up cord and charger pouch keeping travel backpacks clutter-free."],
    ["an-204", "Personalized Slim Cardholder Wallet", 799, 999, "keepsake_accessory", [colorOpt, charmOpt], ["wallet", "minimal", "slim"], ["husband", "dad", "brother", "boyfriend"], ["birthday", "fathers_day", "anniversary", "rakhi"], ["practical", "elegant_decor"], "text", "hero", 2, "Front-pocket minimalist cardholder holding 6 cards and folded notes."],
    ["an-205", "Executive A5 Refillable Travel Journal", 1299, 1499, "stationery", [colorOpt, charmOpt], ["journal", "notebook", "travel"], ["colleague", "wife", "mom", "friend"], ["farewell", "birthday", "promotion", "mothers_day"], ["elegant_decor", "sentimental"], "text", "hero", 2, "Soft vegan-leather refillable notebook debossed with initials for daily notes."],
    ["an-206", "Wanderlust Couple's Matching Passport Set", 1999, 2299, "hamper", [colorOpt, charmOpt], ["couple", "passport", "wedding"], ["couple", "wife", "husband"], ["wedding", "anniversary", "valentines"], ["romantic", "premium"], "text", "hero", 3, "Two complementary monogrammed passport covers with brass compass charms."],
    ["an-207", "Foldable Valet Catchall Desk Tray", 849, 999, "frame_wall_decor", [colorOpt], ["desk", "tray", "valet"], ["dad", "husband", "colleague", "brother"], ["housewarming", "farewell", "fathers_day", "birthday"], ["elegant_decor", "practical"], "text", "hero", 2, "Snap-corner bedside and desk tray for watches, keys, and AirPods."],
    ["an-208", "Sunglass Hard-Shell Travel Case", 749, 899, "keepsake_accessory", [colorOpt, charmOpt], ["sunglasses", "travel", "summer"], ["girlfriend", "sister", "wife", "friend"], ["birthday", "just_because", "valentines"], ["cute", "practical"], "text", "hero", 2, "Soft suede-lined hard case protecting shades in any carry-on."],
    ["an-209", "Brass-Buckled Dopp Toiletry Kit", 1799, 2099, "hamper", [colorOpt], ["toiletry", "dopp", "travel"], ["husband", "dad", "brother", "boyfriend"], ["birthday", "anniversary", "fathers_day", "promotion"], ["premium", "practical"], "text", "hero", 3, "Water-resistant lined travel kit built for weekend getaways."],
    ["an-210", "First-Job Laptop Sleeve (14-inch)", 1649, 1899, "keepsake_accessory", [colorOpt], ["laptop", "office", "sleeve"], ["brother", "sister", "colleague", "friend"], ["graduation", "promotion", "farewell", "birthday"], ["practical", "premium"], "text", "hero", 3, "Padded structured laptop sleeve with debossed monogram tab."],
    ["an-211", "Heritage Watch Travel Roll (2 Slots)", 1899, 2199, "hamper", [colorOpt], ["watch", "collector", "luxury"], ["dad", "husband", "boyfriend"], ["anniversary", "fathers_day", "birthday"], ["premium", "elegant_decor"], "text", "hero", 3, "Velvet-cushioned two-watch cylindrical travel case."],
    ["an-212", "Mini Jewellery Travel Zip Case", 1099, 1299, "keepsake_accessory", [colorOpt, charmOpt], ["jewellery", "travel", "compact"], ["wife", "girlfriend", "sister", "mom"], ["birthday", "anniversary", "rakhi", "mothers_day"], ["cute", "elegant_decor"], "text", "hero", 2, "Tarnish-resistant ring and earring organizer for weekend trips."],
    ["an-213", "Rakhi Travel-Buddy Tag & Cardholder Combo", 1099, 1249, "hamper", [colorOpt], ["rakhi", "brother", "travel"], ["brother"], ["rakhi"], ["practical", "fun"], "text", "hero", 2, "Rugged slim cardholder and luggage tag combo for jetsetting brothers."],
    ["an-214", "Cozy Desk Mat (Vegan Leather)", 1399, 1599, "frame_wall_decor", [colorOpt], ["desk", "mat", "minimal"], ["colleague", "brother", "husband", "friend"], ["farewell", "housewarming", "birthday", "promotion"], ["elegant_decor", "practical"], "text", "hero", 2, "Smooth spill-proof desk pad elevating minimalist home offices."],
    ["an-215", "Family Holiday 4-Tag Luggage Set", 1499, 1699, "hamper", [colorOpt, charmOpt], ["family", "luggage", "tags"], ["couple", "mom", "dad"], ["housewarming", "anniversary", "wedding"], ["fun", "practical"], "text", "hero", 3, "Four color-coded debossed bag tags for hassle-free airport pickups."],
    ["an-216", "AirTag / Keyring Loop with Brass Clasp", 349, 449, "keepsake_accessory", [colorOpt, charmOpt], ["keychain", "airtag", "addon"], ["brother", "dad", "boyfriend", "friend"], ["birthday", "rakhi", "just_because", "thank_you"], ["practical", "cute"], "text", "addon", 2, "Secure snap-on leather key loop with optional initial charm."],
    ["an-217", "Single Luggage Bag Tag", 399, 499, "keepsake_accessory", [colorOpt, charmOpt], ["luggage", "tag", "addon"], ["friend", "colleague", "wife", "husband"], ["farewell", "birthday", "thank_you"], ["practical"], "text", "addon", 2, "Buckled privacy-flap luggage tag with debossed initials."],
    ["an-218", "Cord Taco Cable Clips (Set of 3)", 279, 349, "keepsake_accessory", [colorOpt], ["cable", "clips", "addon"], ["colleague", "brother", "friend", "boyfriend"], ["birthday", "farewell", "just_because"], ["practical", "cute"], "none", "addon", 2, "Snap-button leather wraps that keep earbuds and chargers tidy."],
    ["an-219", "Magnetic Leather Bookmark Pair", 249, 299, "stationery", [colorOpt], ["bookmark", "reading", "addon"], ["mom", "sister", "wife", "colleague"], ["birthday", "mothers_day", "thank_you"], ["sentimental", "elegant_decor"], "none", "addon", 2, "Slim magnetic page markers that grip paper without creasing."],
    ["an-220", "Brass Pen Sleeve", 299, 369, "stationery", [colorOpt], ["pen", "desk", "addon"], ["colleague", "dad", "wife"], ["farewell", "promotion", "thank_you"], ["elegant_decor", "practical"], "none", "addon", 2, "Fitted single-pen pouch that clips cleanly inside journals."],
    ["an-221", "Pocket Coin & Earbud Pouch", 399, 479, "keepsake_accessory", [colorOpt], ["pouch", "minimal", "addon"], ["girlfriend", "sister", "friend", "brother"], ["birthday", "just_because", "rakhi"], ["cute", "practical"], "none", "addon", 2, "Squeeze-top pouch for loose coins, lip balm, or wired earbuds."],
    ["an-222", "Reusable Canvas Dust Bag", 149, 199, "keepsake_accessory", [], ["packaging", "dustbag", "addon"], ["couple", "friend", "wife", "husband"], ["wedding", "birthday", "anniversary"], ["elegant_decor"], "none", "addon", 2, "Drawstring cotton gift pouch ready for effortless presentation."],
    ["an-223", "Mini Luggage Charm (Compass)", 199, 249, "keepsake_accessory", [charmOpt], ["charm", "brass", "addon"], ["girlfriend", "boyfriend", "friend", "sister"], ["birthday", "farewell", "just_because"], ["cute", "sentimental"], "none", "addon", 2, "Tiny solid brass compass charm that clips to zips and tags."],
    ["an-224", "Gift-Ready Wax-Sealed Message Envelope", 149, 199, "stationery", [], ["card", "wax", "addon"], ["wife", "husband", "colleague", "friend"], ["wedding", "anniversary", "farewell", "birthday"], ["sentimental", "premium"], "text", "addon", 2, "Stiff charcoal card tucked in a hand-sealed envelope."],
  ];

  const offers = [];
  const tagsById = {};
  for (const [id, title, pmin, pmax, kind, opts, rawTags, recs, occs, vibes, pers, role, lead, summary] of items) {
    offers.push(makeOffer(slug, id, title, pmin, pmax, kind, opts, rawTags, summary, false, pers === "text", lead, pers === "text" ? 8 : null));
    tagsById[id] = { recipients: recs, occasions: occs, vibes, personalization: pers, role, lead_days: lead, gift_summary: summary };
  }

  const meta = {
    slug, name: "Atelier Nomad", domain: "ateliernomad.example", vertical: "gifts", currency: "INR", currency_symbol: "₹",
    accent: "#3A4B40", tagline: "Blind-debossed vegan-leather travel essentials & minimalist desk goods",
    ingested_at: new Date().toISOString(), clean_offers_count: offers.length, in_stock_count: offers.length, knowledge_docs_count: 6,
    price_range: { min: 149, max: 2299 },
  };
  const profile = {
    slug,
    strengths: ["PETA-approved vegan-leather travel organizers and minimalist desk gear", "Crisp blind debossing included free on every hero item", "Free 24-hour express courier in Mumbai & Pune"],
    signature_vibes: ["practical", "elegant_decor", "premium"],
    hero_kinds: ["keepsake_accessory", "hamper", "stationery", "frame_wall_decor"],
    preferred_addon_kinds: ["keepsake_accessory", "stationery"],
    personalization_focus: "Blind debossing strictly capped at 8 UPPERCASE English letters only — no numbers, special symbols, or emojis.",
    budget_sweet_spot: { min: 850, max: 1850 },
    lead_time_note: "Free 24h courier in Mumbai & Pune; standard pan-India 3–4 days free. 6-month stitching & hardware warranty.",
    tone: "Crisp, modern, understated and practical — polished travel-editorial energy.",
    owner_notes: "Always state the strict 8 UPPERCASE letters debossing limit (no numbers/emojis) when personalization comes up. Highlight free 24h courier for Mumbai/Pune.",
    express_fee: 0, cod_fee: 100, cod_max_price: 2500,
  };
  const docs = [
    { id: "an-deboss", topic: "Blind Debossing Character Limit (Strict Rules)", source: "owner_upload", content: "Blind debossing is strictly limited to a maximum of 8 UPPERCASE English letters (A–Z and spaces only). Numbers, punctuation, special symbols, and emojis cannot be stamped." },
    { id: "an-mumbai", topic: "Free 24-Hour Courier in Mumbai & Pune", source: "owner_upload", content: "Orders placed before 2 PM IST qualify for FREE 24-hour courier delivery inside Mumbai and Pune city limits. Standard pan-India shipping is free and takes 3–4 days." },
    { id: "an-warranty", topic: "6-Month Stitching & Hardware Warranty", source: "owner_upload", content: "All Atelier Nomad pieces include a 6-month warranty covering stitching, snaps, zippers, and brass clasps. Normal vegan-leather wear or water immersion is excluded." },
    { id: "an-cod", topic: "Cash on Delivery (COD) Rules", source: "owner_upload", content: "COD is accepted on orders up to ₹2,500 with a +₹100 fee. Personalized items over ₹2,500 require prepaid checkout." },
    { id: "an-returns", topic: "Returns & Replacement Policy", source: "owner_upload", content: "Monogrammed/debossed items cannot be returned or exchanged for change of mind. Manufacturing defects or wrong monograms are replaced free within 7 days of delivery." },
    { id: "an-care", topic: "Vegan-Leather Material & Care Guide", source: "owner_upload", content: "Crafted from water-resistant microfiber vegan leather (100% cruelty-free). Wipe clean with a damp soft cloth and avoid alcohol sprays directly on the debossed area." },
  ];
  writeStore(slug, meta, offers, tagsById, profile, docs);
}

// ======================= 3. STRICTLY HELD-OUT UNSEEN 4TH STORE: mitti_and_bloom =======================
function buildMittiAndBloom() {
  const slug = "mitti_and_bloom";
  const glazeOpt = { name: "Glaze Finish", values: ["Speckled Cream", "Forest Celadon", "Terracotta Matte"] };
  const scentOpt = { name: "Scent", values: ["Mysore Sandalwood", "Mogra Dusk", "Nilgiri Eucalyptus"] };
  const ribbonOpt = { name: "Ribbon Trim", values: ["Raw Linen", "Muted Sage", "Antique Gold"] };

  const items = [
    ["mb-301", "Wheel-Thrown Chai Mug & Wax-Sealed Card", 799, 949, "drinkware", [glazeOpt], ["mug", "ceramic", "wheel_thrown"], ["friend", "colleague", "sister", "mom"], ["birthday", "farewell", "thank_you", "just_because"], ["elegant_decor", "practical"], "text", "hero", 3, "Hand-thrown stoneware mug with a custom 18-char wax-seal message card."],
    ["mb-302", "Soy Candle in Fluted Ceramic Vessel", 999, 1199, "frame_wall_decor", [glazeOpt, scentOpt], ["candle", "soy", "ceramic"], ["wife", "girlfriend", "mom", "sister", "friend"], ["birthday", "anniversary", "mothers_day", "just_because"], ["sentimental", "elegant_decor"], "text", "hero", 3, "45-hour clean-burning soy wax candle poured into a reusable ceramic pot."],
    ["mb-303", "Solstice Ceramic Vase & Dried Pampas Duo", 1499, 1699, "frame_wall_decor", [glazeOpt, ribbonOpt], ["vase", "dried_flowers", "pampas"], ["couple", "mom", "wife", "friend"], ["housewarming", "wedding", "anniversary", "mothers_day"], ["elegant_decor", "premium"], "text", "hero", 3, "Sculptural studio vase paired with bleached pampas and eucalyptus stems."],
    ["mb-304", "Sunday Slow-Morning Mug & Candle Box", 1599, 1849, "hamper", [glazeOpt, scentOpt], ["hamper", "mug", "candle"], ["wife", "girlfriend", "sister", "mom", "friend"], ["birthday", "mothers_day", "anniversary"], ["cute", "sentimental"], "text", "hero", 3, "Curated cozy gift box with wheel-thrown mug, soy candle, and wax-sealed note."],
    ["mb-305", "Executive Calm Desk Planter & Diffuser", 1399, 1599, "frame_wall_decor", [glazeOpt, scentOpt], ["desk", "planter", "diffuser"], ["colleague", "dad", "brother", "husband"], ["farewell", "promotion", "birthday", "fathers_day"], ["practical", "elegant_decor"], "text", "hero", 3, "Uncluttered stoneware planter paired with a subtle reed diffuser."],
    ["mb-306", "Monsoon Chai Set (2 Mugs + Tray)", 1899, 2199, "hamper", [glazeOpt, ribbonOpt], ["ceramic", "tray", "couple"], ["couple", "wife", "husband", "mom", "dad"], ["housewarming", "wedding", "anniversary"], ["premium", "elegant_decor"], "text", "hero", 4, "Matching twin stoneware mugs resting on a carved acacia tray."],
    ["mb-307", "Botanical Pressed Frame & Candle Keepsake", 1699, 1949, "hamper", [scentOpt, ribbonOpt], ["botanical", "frame", "candle"], ["mom", "wife", "sister", "friend"], ["birthday", "mothers_day", "anniversary", "thank_you"], ["sentimental", "elegant_decor"], "text", "hero", 3, "Real pressed eucalyptus frame paired with a serene room candle."],
    ["mb-308", "Minimalist Incense Cone Holder & Sandalwood Tin", 849, 999, "frame_wall_decor", [glazeOpt, scentOpt], ["incense", "sandalwood", "zen"], ["mom", "dad", "friend", "couple"], ["housewarming", "diwali", "just_because", "birthday"], ["spiritual", "elegant_decor"], "none", "hero", 2, "Low-profile ceramic ash catcher with hand-rolled Mysore sandalwood cones."],
    ["mb-309", "Earth & Bloom Housewarming Luxury Trunk", 2599, 2899, "hamper", [glazeOpt, scentOpt], ["housewarming", "luxury", "trunk"], ["couple", "mom", "dad", "friend"], ["housewarming", "wedding", "anniversary"], ["premium", "elegant_decor"], "text", "hero", 4, "Flagship studio box: bud vase, large soy candle, linen coaster pair, and dried blooms."],
    ["mb-310", "Rakhi Cozy Studio Box (Zero Chocolates)", 1199, 1349, "hamper", [glazeOpt, scentOpt], ["rakhi", "sibling", "candle"], ["brother", "sister"], ["rakhi"], ["practical", "elegant_decor"], "text", "hero", 3, "Thoughtful chocolate-free Rakhi set with stone coaster, candle, and wax-sealed card."],
    ["mb-311", "Couple's Evening Glow Candle Pair", 1749, 1999, "hamper", [glazeOpt, scentOpt], ["couple", "romantic", "candle"], ["couple", "wife", "husband", "girlfriend"], ["anniversary", "valentines", "wedding"], ["romantic", "sentimental"], "text", "hero", 3, "Two complementary ceramic candles designed for quiet candlelit dinners."],
    ["mb-312", "Studied Quiet Espresso Tumbler Pair", 1099, 1299, "drinkware", [glazeOpt], ["espresso", "coffee", "ceramic"], ["boyfriend", "brother", "colleague", "friend"], ["birthday", "farewell", "promotion", "just_because"], ["practical", "elegant_decor"], "text", "hero", 3, "Handleless tactile stoneware tumblers built for pour-over and espresso rituals."],
    ["mb-313", "Dried Lavender & Ceramic Bud Vase Set", 1149, 1299, "frame_wall_decor", [glazeOpt, ribbonOpt], ["lavender", "vase", "calm"], ["sister", "girlfriend", "mom", "friend"], ["birthday", "just_because", "mothers_day"], ["cute", "sentimental"], "text", "hero", 3, "Petite nightstand bud vase styled with fragrant dried lavender bundles."],
    ["mb-314", "Diwali Terracotta Urli & Soy Floaters", 2199, 2499, "hamper", [glazeOpt, scentOpt], ["diwali", "urli", "festive"], ["couple", "mom", "dad", "colleague"], ["diwali", "housewarming", "wedding"], ["spiritual", "premium"], "text", "hero", 4, "Hand-pinched tabletop urli vessel with six scented soy floating candles."],
    ["mb-315", "Bedside Match Striker & Taper Candle Set", 1299, 1499, "frame_wall_decor", [glazeOpt], ["match_striker", "taper", "decor"], ["wife", "friend", "sister", "couple"], ["housewarming", "birthday", "anniversary"], ["elegant_decor", "fun"], "none", "hero", 2, "Textured ceramic striker pot stocked with long wooden fireplace matches."],
    ["mb-316", "Aromatic Ceramic Wax-Melt Warmer", 1249, 1399, "frame_wall_decor", [glazeOpt, scentOpt], ["warmer", "wax_melt", "aroma"], ["mom", "wife", "girlfriend", "sister"], ["birthday", "mothers_day", "just_because"], ["cute", "practical"], "none", "hero", 2, "Soft-glowing ceramic warmer bundled with 6 botanical soy wax melts."],
    ["mb-317", "Bridal Linen & Mogra Keepsake Hamper", 2799, 3099, "hamper", [scentOpt, ribbonOpt], ["bridal", "wedding", "mogra"], ["couple", "wife", "sister"], ["wedding", "anniversary"], ["premium", "romantic"], "text", "hero", 4, "Celebratory heirloom box featuring a bud vase, mogra candle, and linen napkins."],
    ["mb-318", "Tactile Pour-Over Coffee Dripper", 1399, 1599, "drinkware", [glazeOpt], ["coffee", "pour_over", "minimal"], ["dad", "husband", "brother", "colleague"], ["birthday", "fathers_day", "farewell", "promotion"], ["practical", "premium"], "none", "hero", 3, "Ribbed studio ceramic V60-style dripper for mindful morning brewing."],
    ["mb-319", "Mini Ceramic Trinket Dish", 449, 549, "keepsake_accessory", [glazeOpt], ["trinket", "ring_dish", "addon"], ["wife", "girlfriend", "sister", "mom"], ["birthday", "anniversary", "valentines"], ["cute", "elegant_decor"], "none", "addon", 2, "Petite speckled catchall dish for everyday rings and earrings."],
    ["mb-320", "Botanical Soy Travel Tin Candle (90g)", 399, 449, "keepsake_accessory", [scentOpt], ["candle", "mini", "addon"], ["friend", "colleague", "sister", "mom"], ["birthday", "thank_you", "farewell"], ["cute", "practical"], "none", "addon", 2, "Pocket-sized brass-lid soy candle ideal for hotel rooms and desks."],
    ["mb-321", "Wick Trimmer & Snuffer Duo (Matte Brass)", 499, 599, "keepsake_accessory", [{ name: "Finish", values: ["Antique Brass", "Matte Black"] }], ["wick", "care", "addon"], ["wife", "mom", "couple", "friend"], ["birthday", "housewarming", "anniversary"], ["premium", "practical"], "none", "addon", 2, "Keeps ceramic candles burning evenly and soot-free."],
    ["mb-322", "Wax-Sealed 18-Char Linen Note Card", 129, 179, "stationery", [ribbonOpt], ["card", "wax_seal", "addon"], ["wife", "husband", "mom", "dad", "friend", "colleague"], ["birthday", "anniversary", "wedding", "thank_you"], ["sentimental", "elegant_decor"], "text", "addon", 2, "Deckle-edge cotton card closed with an antique brass wax seal."],
    ["mb-323", "Mini Dried Eucalyptus Posy Bundle", 299, 349, "keepsake_accessory", [ribbonOpt], ["dried_flowers", "eucalyptus", "addon"], ["mom", "sister", "wife", "friend"], ["birthday", "housewarming", "mothers_day"], ["cute", "elegant_decor"], "none", "addon", 2, "Fragrant preserved eucalyptus stems tied with soft linen ribbon."],
    ["mb-324", "Raw Linen Coaster Pair", 349, 399, "keepsake_accessory", [ribbonOpt], ["coaster", "linen", "addon"], ["colleague", "couple", "dad", "friend"], ["housewarming", "farewell", "birthday"], ["practical", "elegant_decor"], "none", "addon", 2, "Double-stitched slub linen coasters protecting wooden desks."],
    ["mb-325", "Botanical Beeswax Sachet (Wardrobe)", 279, 329, "keepsake_accessory", [scentOpt], ["sachet", "wardrobe", "addon"], ["mom", "wife", "sister", "friend"], ["birthday", "just_because", "mothers_day"], ["cute", "practical"], "none", "addon", 2, "Hanging scented tablet embedded with pressed petals."],
    ["mb-326", "Ceramic Spoon Rest", 399, 449, "keepsake_accessory", [glazeOpt], ["kitchen", "ceramic", "addon"], ["mom", "couple", "friend"], ["housewarming", "mothers_day", "birthday"], ["practical", "elegant_decor"], "none", "addon", 2, "Minimalist glazed rest for tea spoons or coffee stirrers."],
    ["mb-327", "Long-Reach Jar Safety Matches (45 sticks)", 199, 249, "keepsake_accessory", [], ["matches", "candle", "addon"], ["friend", "wife", "couple", "sister"], ["birthday", "housewarming", "just_because"], ["fun", "practical"], "none", "addon", 2, "Apothecary glass bottle of wooden striker matches."],
    ["mb-328", "Hand-Dyed Cotton Gift Wrap Cloth (Furoshiki)", 299, 349, "keepsake_accessory", [ribbonOpt], ["wrap", "eco", "addon"], ["couple", "friend", "mom", "colleague"], ["wedding", "housewarming", "birthday"], ["elegant_decor", "sentimental"], "none", "addon", 2, "Reusable plant-dyed cloth wrap replacing disposable wrapping paper."],
    ["mb-329", "Petite Incense Cone Refill Pack (24 cones)", 249, 299, "keepsake_accessory", [scentOpt], ["incense", "refill", "addon"], ["mom", "dad", "friend", "couple"], ["diwali", "housewarming", "just_because"], ["spiritual", "practical"], "none", "addon", 2, "Natural charcoal-free aromatic cones in Mysore Sandalwood or Mogra."],
    ["mb-330", "Hand-Thrown Tea Cup & Saucer Duo (No Card)", 1049, 1199, "drinkware", [glazeOpt], ["teacup", "ceramic", "calm"], ["mom", "dad", "wife", "colleague"], ["mothers_day", "housewarming", "birthday", "thank_you"], ["elegant_decor", "practical"], "none", "hero", 3, "Tactile glazed cup and saucer crafted for slow afternoon tea."],
  ];

  const offers = [];
  const tagsById = {};
  for (const [id, title, pmin, pmax, kind, opts, rawTags, recs, occs, vibes, pers, role, lead, summary] of items) {
    offers.push(makeOffer(slug, id, title, pmin, pmax, kind, opts, rawTags, summary, false, pers === "text", lead, pers === "text" ? 18 : null));
    tagsById[id] = { recipients: recs, occasions: occs, vibes, personalization: pers, role, lead_days: lead, gift_summary: summary };
  }

  const meta = {
    slug, name: "Mitti & Bloom", domain: "mittiandbloom.example", vertical: "gifts", currency: "INR", currency_symbol: "₹",
    accent: "#7A5B47", tagline: "Handcrafted studio ceramics, soy candles & dried-botanical gift boxes",
    ingested_at: new Date().toISOString(), clean_offers_count: offers.length, in_stock_count: offers.length, knowledge_docs_count: 7,
    price_range: { min: 129, max: 3099 },
  };
  const profile = {
    slug,
    strengths: ["Small-batch wheel-thrown stoneware in 3 signature tactile glazes", "Clean-burning botanical soy candles (Mysore Sandalwood, Mogra Dusk, Nilgiri Eucalyptus)", "Heirloom presentation with dried blooms and custom 18-char wax-seal cards"],
    signature_vibes: ["elegant_decor", "sentimental", "premium", "practical"],
    hero_kinds: ["hamper", "frame_wall_decor", "drinkware"],
    preferred_addon_kinds: ["keepsake_accessory", "stationery"],
    personalization_focus: "Custom wax-sealed cotton message card strictly limited to 18 characters (names, short dates, or 2-word notes).",
    budget_sweet_spot: { min: 950, max: 1950 },
    lead_time_note: "Free standard shipping (3–5 days). Same-day studio dispatch in Hyderabad & Bangalore for +₹149. COD up to ₹2,200 (+₹120 fee).",
    tone: "Serene, poetic, tactile and unhurried — evoking clay, candlelight, and thoughtful craft.",
    owner_notes: "Recommend glaze finishes to match the recipient's room/style (Speckled Cream for calm minimal, Forest Celadon for botanical/serene, Terracotta Matte for warm earthy homes). Quote the 18-char wax-seal card limit, ₹2,200 COD cap, and 48h fragile unboxing video rule accurately.",
    express_fee: 149, cod_fee: 120, cod_max_price: 2200,
  };
  const docs = [
    { id: "mb-cod", topic: "Cash on Delivery (COD) Limit & Fee", source: "owner_upload", content: "COD is accepted ONLY on orders up to ₹2,200 and adds a +₹120 fee. Orders above ₹2,200 (like the Housewarming Trunk or Bridal Hamper) require prepaid payment." },
    { id: "mb-fragile", topic: "Fragile Ceramics 48-Hour Unboxing Replacement Rule", source: "owner_upload", content: "All studio ceramics are double-boxed. In the rare case of transit breakage, share a continuous unboxing photo or video within 48 hours of delivery for a free immediate replacement. Returns for change of mind are not accepted." },
    { id: "mb-wax", topic: "Custom Wax-Seal Card (Max 18 Characters)", source: "owner_upload", content: "Every personalized box includes a deckle-edge card sealed in antique brass wax. Custom front stamping is capped strictly at 18 characters (no emojis)." },
    { id: "mb-sameday", topic: "Same-Day Studio Dispatch (Hyderabad & Bangalore)", source: "owner_upload", content: "Orders placed before 12 PM IST in Hyderabad or Bangalore qualify for same-day studio dispatch for +₹149. Pan-India standard shipping is free and takes 3–5 business days." },
    { id: "mb-glaze", topic: "Signature Studio Glazes & Care Guide", source: "owner_upload", content: "Speckled Cream suits calm minimalist interiors; Forest Celadon complements botanical and serene spaces; Terracotta Matte brings warm earthy character. Every kiln firing produces subtle unique speckles — slight glaze variations are proof of handmade craft, not defects." },
    { id: "mb-candle-lore", topic: "Mitti & Bloom Candle Safety & First-Burn Lore", source: "owner_upload", content: "Always let the first burn pool completely to the edge (about 2 hours) to prevent tunneling. Trim cotton wicks to 5mm before every lighting. Never burn a candle for more than 4 hours straight, and once 1cm of wax remains, wash the stoneware jar with warm soapy water to reuse as a pen cup or planter." },
    { id: "mb-brand-lore", topic: "Studio Origins & Kiln Batch Schedule", source: "owner_upload", content: "Every piece is wheel-thrown by four resident potters in Jubilee Hills, Hyderabad using locally dug red and buff stoneware clay. New kiln batches open on the 1st and 15th of each month; wood-fired terracotta editions sell out fastest." },
  ];
  writeStore(slug, meta, offers, tagsById, profile, docs);
}

buildChaiAndCraft();
buildAtelierNomad();
buildMittiAndBloom();

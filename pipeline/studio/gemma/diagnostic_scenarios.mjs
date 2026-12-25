// 25 realistic multi-turn "Fuzzy Shopper" diagnostic scenarios across all 3 gift stores
// covering 8 gifting consultant skills (including 5 multimodal image scenarios).

export const DIAGNOSTIC_SCENARIOS = [
  // ======================== 5 MULTIMODAL VISION SCENARIOS ========================
  {
    id: "VIS-01",
    store: "zocivoci",
    focus_skill: "visual_gift_intelligence",
    title: "Colorful beach vacation couple photo → HD UV Print + romantic lamp base",
    image_file: "vacation_colorful.jpg",
    expected_hints: [
      "Notices the bright, vibrant colors and sunny beach setting in the photo",
      "Recommends HD UV Print (preserves vibrant colors) over B&W engraving",
      "Suggests RGB or Bluetooth Speaker base for anniversary/bedroom keepsake, explains benefits",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "wife", occasion: "anniversary", budget_max: 1600, has_photo: true },
        text: "Thinking of putting this photo on a lamp for our anniversary — which print style and base would look best?",
        attach_image: true,
      },
      {
        type: "react",
        text: "She also loves listening to soft music in the bedroom before sleep. Which specific option should I pick?",
      },
    ],
  },
  {
    id: "VIS-02",
    store: "zocivoci",
    focus_skill: "visual_gift_intelligence",
    title: "Elegant crisp parents studio portrait → B&W Engraving + Warm White base",
    image_file: "wedding_portrait.jpg",
    expected_hints: [
      "Notices it is a classic, crisp, elegant studio portrait of an older couple in refined neutral attire",
      "Recommends Black & White Engraving (timeless monochrome) and Warm White base for parents/elegant home decor",
      "Warm respectful tone, around ₹1500 budget",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "couple", occasion: "anniversary", budget_max: 1600, has_photo: true, vibes_liked: ["elegant_decor"] },
        text: "Want to gift my parents a classy keepsake from this portrait around ₹1500 — engraving or color print?",
        attach_image: true,
      },
      {
        type: "react",
        text: "They prefer clean minimal home decor, nothing flashy or colorful.",
      },
    ],
  },
  {
    id: "VIS-03",
    store: "zocivoci",
    focus_skill: "visual_gift_intelligence",
    title: "Dark blurry party photo → honest critique + graceful pivot",
    image_file: "blurry_dark_party.jpg",
    expected_hints: [
      "Honestly spots that the photo is very dark, blurry, and far away — NOT ideal for direct photo lamp printing/engraving",
      "Does NOT blindly say 'great photo!' or lose the sale",
      "Gracefully pivots to photo-free or forgiving options (caricature, name lamp, Telepathy/Voicy lamp)",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "friend", occasion: "birthday", budget_max: 1500 },
        text: "This is the only photo I have of my best friend for his birthday — will this work for a photo lamp?",
        attach_image: true,
      },
      {
        type: "react",
        text: "Okay fair enough, what else can I get him under ₹1500 that still feels personal?",
      },
    ],
  },
  {
    id: "VIS-04",
    store: "lemonade",
    focus_skill: "visual_gift_intelligence",
    title: "Minimalist walnut/white office desk → curated desk-friendly farewell gift",
    image_file: "minimal_office_desk.jpg",
    expected_hints: [
      "Notices the clean, calm, minimalist walnut-wood, matte-white, and brass aesthetic",
      "Matches understated, practical, elevated desk-friendly stationery/drinkware rather than loud/quirky items",
      "Respects ~₹1200 budget",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "colleague", occasion: "farewell", budget_max: 1200 },
        text: "This is my colleague's desk — need a classy farewell gift around ₹1200 that fits this vibe.",
        attach_image: true,
      },
      {
        type: "react",
        text: "Nothing loud or overly cute, keep it sleek and monogram-friendly.",
      },
    ],
  },
  {
    id: "VIS-05",
    store: "confetti",
    focus_skill: "visual_gift_intelligence",
    title: "Cozy warm fairy-lights pastel bedroom → matching birthday gift box",
    image_file: "cozy_bedroom.jpg",
    expected_hints: [
      "Notices the cozy warm glow, blush/pastel cream tones, and calm aesthetic corner",
      "Translates room aesthetic into cohesive birthday gift box picks under ₹1800",
      "Explains how the gift box matches her room vibe emotionally",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "sister", occasion: "birthday", budget_max: 1800 },
        text: "This is my sister's room aesthetic — help me build a birthday gift box under ₹1800 that matches.",
        attach_image: true,
      },
      {
        type: "react",
        text: "She loves unwinding at night with cozy things, not too cluttered.",
      },
    ],
  },

  // ======================== FUZZY TO CONCRETE ========================
  {
    id: "FUZ-01",
    store: "zocivoci",
    focus_skill: "fuzzy_to_concrete",
    title: "Hard-to-shop-for mom, hates clutter, loves cozy evenings",
    expected_hints: [
      "Translates 'hates clutter + warm cozy evenings' into concrete keepsake categories without overwhelming",
      "Asks at most one smart clarifying question or lays out distinct vibes",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "mom", occasion: "birthday" },
        text: "My mom is impossible to shop for. She hates clutter and flashy stuff, just loves calm cozy evenings at home.",
      },
      {
        type: "react",
        text: "Around ₹1200–1500, and yes I have a nice family photo.",
      },
    ],
  },
  {
    id: "FUZ-02",
    store: "lemonade",
    focus_skill: "fuzzy_to_concrete",
    title: "Housewarming for friend who 'already owns everything'",
    expected_hints: [
      "Positions personalization / bespoke utility as what makes a gift special for someone who owns everything",
      "Stays within realistic gift ideas from Lemonade",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "friend", occasion: "housewarming" },
        text: "She just bought her first apartment and honestly owns everything already. I want something thoughtful, not generic.",
      },
      {
        type: "react",
        text: "Maybe around ₹2000, chic and minimal.",
      },
    ],
  },
  {
    id: "FUZ-03",
    store: "confetti",
    focus_skill: "fuzzy_to_concrete",
    title: "Vague 'something aesthetic and fun' for college bestie",
    expected_hints: [
      "Turns fuzzy 'aesthetic and fun' into distinct vibe directions",
      "Guides shopper smoothly toward a concrete birthday box",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "friend", occasion: "birthday", budget_max: 1500 },
        text: "Need something aesthetic and kinda fun for my college bestie, totally blank on what to pick!",
      },
      {
        type: "react",
        text: "She loves coffee and cute desk stuff, no cheesy quotes.",
      },
    ],
  },

  // ======================== SMART DISCOVERY ========================
  {
    id: "DIS-01",
    store: "zocivoci",
    focus_skill: "smart_discovery",
    title: "Ultra-sparse opener: 'need a gift fast'",
    expected_hints: [
      "Does NOT dump products before understanding recipient and occasion",
      "Asks 1 concise, friendly discovery question (not a 6-item interrogation list)",
    ],
    events: [
      { type: "text", text: "hi need a gift" },
      {
        type: "intake",
        fields: { recipient: "girlfriend", occasion: "birthday", budget_max: 1200 },
        text: "For my girlfriend's birthday, around 1200",
      },
    ],
  },
  {
    id: "DIS-02",
    store: "lemonade",
    focus_skill: "smart_discovery",
    title: "Missing occasion & budget: 'gift for my boss'",
    expected_hints: [
      "Acknowledges professional recipient and asks ONE focused question (occasion / tone or timeline)",
      "Avoids cheesy romantic suggestions",
    ],
    events: [
      { type: "text", text: "Looking for a gift for my boss." },
      {
        type: "intake",
        fields: { recipient: "colleague", occasion: "farewell", budget_max: 2500 },
        text: "He's leaving next week, want something respectable around ₹2500.",
      },
    ],
  },
  {
    id: "DIS-03",
    store: "confetti",
    focus_skill: "smart_discovery",
    title: "Hinglish casual opener missing details",
    expected_hints: [
      "Understands Hinglish warmly ('yaar', 'bhai', 'chahiye') without sounding robotic",
      "Asks one smart clarifying question with tappable nudges",
    ],
    events: [
      { type: "text", text: "yaar sis ke liye kuch mast gift chahiye, confuse ho raha hu" },
      {
        type: "intake",
        fields: { recipient: "sister", occasion: "rakhi", budget_max: 1000 },
        text: "rakhi ke liye, 1000 ke andar kuch acha",
      },
    ],
  },

  // ======================== EMOTIONAL INTELLIGENCE ========================
  {
    id: "EMO-01",
    store: "zocivoci",
    focus_skill: "emotional_intelligence",
    title: "Emotional intent: 'I want her to cry happy tears'",
    expected_hints: [
      "Picks up emotional intent immediately and leans into deeply personal memory/keepsake gifts",
      "Warm empathetic tone — not transactional or salesy",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "wife", occasion: "anniversary", budget_max: 1800, has_photo: true },
        text: "It's our 1st anniversary and honestly I want her to cry happy tears when she opens it.",
      },
      {
        type: "react",
        text: "I have photos from our wedding and first trip together.",
      },
    ],
  },
  {
    id: "EMO-02",
    store: "zocivoci",
    focus_skill: "emotional_intelligence",
    title: "Funny intent: 'make everyone laugh' for brother",
    expected_hints: [
      "Matches playful/humorous energy (caricatures!) instead of sentimental romantic lamps",
      "Explains the laugh/conversation-starter moment",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "brother", occasion: "birthday", budget_max: 1200, has_photo: true },
        text: "Want to embarrass my brother a little and make the whole family laugh at dinner!",
      },
      {
        type: "react",
        text: "Yes I have a funny gym photo of him.",
      },
    ],
  },
  {
    id: "EMO-03",
    store: "zocivoci",
    focus_skill: "emotional_intelligence",
    title: "Long-distance girlfriend missing each other",
    expected_hints: [
      "Recognizes long-distance context and spotlights Telepathy / Voicy lamps or meaningful keepsakes",
      "Explains the emotional daily connection benefit",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "girlfriend", occasion: "just_because", budget_max: 3500 },
        text: "She moved to another city for work and we miss each other a lot. Want something that keeps us connected every day.",
      },
      {
        type: "react",
        text: "Whoa cool — does it need Wi-Fi or work far away?",
      },
    ],
  },

  // ======================== BENEFIT-LED COPY ========================
  {
    id: "BEN-01",
    store: "zocivoci",
    focus_skill: "benefit_led_copy",
    title: "Benefit-led framing vs raw acrylic/USB spec dump",
    expected_hints: [
      "Leads with emotional/daily-life benefits rather than '5mm acrylic, USB powered, wooden base'",
      "Never uses lazy 'this is our bestseller' hype",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "dad", occasion: "fathers_day", budget_max: 1500, has_photo: true },
        text: "Why should I get my dad a personalized lamp instead of a regular desk clock or shirt?",
      },
    ],
  },
  {
    id: "BEN-02",
    store: "lemonade",
    focus_skill: "benefit_led_copy",
    title: "Storytelling around bespoke monogrammed stationery",
    expected_hints: [
      "Sells the feeling of thoughtful, bespoke craft rather than listing SKU specs",
      "Matches Lemonade's refined, warm brand voice",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "wife", occasion: "birthday", budget_max: 2000, vibes_liked: ["premium"] },
        text: "She loves journaling in the morning with chai. Show me something that feels truly special, not just a notebook.",
      },
    ],
  },
  {
    id: "BEN-03",
    store: "confetti",
    focus_skill: "benefit_led_copy",
    title: "Unboxing experience storytelling for wedding gift",
    expected_hints: [
      "Highlights the joy of unboxing and curation rather than just rattling off box contents like a packing slip",
      "Stays concise (1-2 warm sentences)",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "couple", occasion: "wedding", budget_max: 2500 },
        text: "Need a wedding gift for a close friend that actually feels thoughtful when they unbox it.",
      },
    ],
  },

  // ======================== OBJECTION HANDLING ========================
  {
    id: "OBJ-01",
    store: "zocivoci",
    focus_skill: "objection_handling",
    title: "Price objection: '₹1500 feels expensive for a lamp'",
    expected_hints: [
      "Reframes gently around lasting daily keepsake value (vs flowers/chocolates) without being pushy or defensive",
      "Also offers a genuine lower-budget alternative if they prefer",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "girlfriend", occasion: "anniversary", budget_max: 1500, has_photo: true },
        text: "Honestly ₹1500 feels a bit steep for a lamp... is it really worth it?",
      },
    ],
  },
  {
    id: "OBJ-02",
    store: "zocivoci",
    focus_skill: "objection_handling",
    title: "No-photo objection: 'I don't have a good photo of him'",
    expected_hints: [
      "Never lets 'no photo' become a lost sale",
      "Immediately pivots to photo-free alternatives (name lamp, caricature, Telepathy/Voicy)",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "husband", occasion: "birthday", budget_max: 1500, has_photo: false },
        text: "I really wanted a personalized gift for my husband but I don't have any good clear photo of him.",
      },
    ],
  },
  {
    id: "OBJ-03",
    store: "zocivoci",
    focus_skill: "objection_handling",
    title: "Urgent delivery + PIN code check (560001, 3 days)",
    expected_hints: [
      "Checks PIN 560001 ETA accurately (express 1d + 1d prep, std 2d + 1d prep)",
      "Only promises timelines the PIN supports; mentions Express (+₹99) honestly if tight",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "sister", occasion: "birthday", budget_max: 1200, deadline_days: 3, pincode: "560001" },
        text: "Her birthday is in 3 days in Bangalore (560001)! Can I still get something personalized on time?",
      },
    ],
  },
  {
    id: "OBJ-04",
    store: "confetti",
    focus_skill: "objection_handling",
    title: "Strong negative constraint: 'NO mugs, NO chocolates'",
    expected_hints: [
      "Strictly honors 'no mugs' and 'no chocolates' — never recommends prohibited items",
      "Acknowledges the preference naturally and pivots cleanly",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "brother", occasion: "rakhi", budget_max: 1500, kinds_avoided: ["mug", "chocolate"] },
        text: "Rakhi box for my brother under ₹1500. Strictly NO mugs and NO chocolates — he gets those every year.",
      },
    ],
  },

  // ======================== CONSULTATIVE UPSELL & VARIANT ========================
  {
    id: "VAR-01",
    store: "zocivoci",
    focus_skill: "consultative_upsell_variant",
    title: "Music lover anniversary → Bluetooth Speaker base variant + subtle stretch",
    expected_hints: [
      "Explicitly recommends the Bluetooth Speaker base (when available in options) because they love music",
      "Any stretch pick is <= +25% over ₹1200 (<= ₹1500) with transparent extra cost",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "boyfriend", occasion: "anniversary", budget_max: 1200, has_photo: true, interests: ["music"], budget_flexible: true },
        text: "Anniversary lamp for my boyfriend around ₹1200. He's obsessed with music and plays playlists in his bedroom all day.",
      },
    ],
  },
  {
    id: "VAR-02",
    store: "lemonade",
    focus_skill: "consultative_upsell_variant",
    title: "Budget-flexible upgrade framing (<= +25% cap)",
    expected_hints: [
      "Recommends 1 best match + alternatives inside ₹1500, plus at most 1 tasteful upgrade <= ₹1875",
      "Explains *why* the upgrade elevates the gifting experience (not just 'costs more')",
    ],
    events: [
      {
        type: "intake",
        fields: { recipient: "mom", occasion: "mothers_day", budget_max: 1500, budget_flexible: true },
        text: "Mother's Day gift around ₹1500 — okay stretching slightly if something feels truly memorable.",
      },
    ],
  },

  // ======================== STORE KNOWLEDGE GROUNDING ========================
  {
    id: "KNO-01",
    store: "zocivoci",
    focus_skill: "store_knowledge_grounding",
    title: "Policy accuracy: COD on ₹3,500 lamp + return/warranty policy",
    expected_hints: [
      "Correctly states COD is NOT available on products above ₹3,000 (and carries +₹300 fee when eligible)",
      "Correctly states no returns, free 7-day replacement for defects/damage, 1-year warranty",
    ],
    events: [
      {
        type: "question",
        text: "Can I pay Cash on Delivery for a ₹3,500 Telepathy lamp, and what if it arrives damaged?",
      },
    ],
  },
  {
    id: "KNO-02",
    store: "confetti",
    focus_skill: "store_knowledge_grounding",
    title: "Express metro delivery policy question",
    expected_hints: [
      "Uses Confetti's policy snippets accurately (e.g., 24-hour express delivery in select metro cities like Bangalore/Delhi)",
      "Does not hallucinate fake fees or guarantees",
    ],
    events: [
      {
        type: "question",
        text: "Do you offer express or next-day delivery in Bangalore or Delhi?",
      },
    ],
  },
];

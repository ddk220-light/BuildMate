# Building a Shopping Brain From Scratch: A Living Product Journey

> *A running, plain-English chronicle of how BuildMate evolved from a simple "pick three options" experiment into a general-purpose, pluggable AI shopping consultant trained on a single home GPU — including every wrong turn, surprise result, and the traps we discovered along the way.*
>
> **Last updated:** December 24, 2026 (Milestone: Commerce Architecture v2, Phases 1–3 complete; entering 4B truthfulness & trap-resistance phase)

---

## Executive Summary (The Arc So Far)

Most teams building an AI shopping assistant start by wiring a big cloud chatbot to a product search bar and calling it a day. We wanted to find out if you could build something fundamentally better — and radically cheaper to run — by **training a compact, specialized "shopping brain"** on a single desktop GPU (an RTX 5090), while keeping a merchant's products, policies, countries, and category knowledge cleanly separated from the AI's core instincts.

In the process, our idea of *what a shopping assistant even is* changed five times:

1. **From complex builds to "one question, three options":** Our earliest prototype (Raspberry Pi & Pico at Adafruit) treated shopping as a tidy recommendation widget. It worked, but every product category needed heavy hand-curated research.
2. **From single-turn Q&A to a visual "Gift & Cart Builder":** Real shoppers don't know what they want when they arrive. They carry a fuzzy picture in their head and disengage if you interrogate them like a form.
3. **From sprawling multi-model Qwen pipelines to a clean two-tier Gemma 4 + Gemini split:** Top cloud models act *offline* as teacher and strict judge (for pennies per store); a small, multimodal, locally fine-tuned model answers live shoppers quickly and cheaply.
4. **From a gift-shaped brain to "Broad Core, Pluggable Everything":** Our first trained gift model (`Gift-Core`) crushed its own benchmarks — and then **completely collapsed when asked to call tools** inside a general commerce architecture. That forced us to rebuild around five universal contracts and a plastic core with optional category plug-ins (LoRAs).
5. **From "happy-path closer" to "truthful salesperson with a path out":** Tonight's biggest breakthrough came from catching a real bug on a 3-LED traffic-light request. Two colors were sold out, search hid them silently, and our eager 4B model put Yellow and White LEDs in the cart while labeling them "Red" and "Yellow." That exposed the **"Yes-Man Trap"** — and reshaped our entire next phase around truthfulness, graceful pivots, and never dead-ending a customer.

---

## Chapter 1 — Where It Started: Complex Builds & The "Three Options" Spike

BuildMate began with a straightforward premise: **buying complex things online is exhausting.** Whether you're assembling a PC or picking your first Raspberry Pi, the hard part isn't clicking "Add to Cart" — it's figuring out what fits together, what you already own, and which variant won't disappoint you when the box arrives.

Our earliest proof-of-concept took a disciplined, narrow route: **one retailer, one tiny corner of its catalog.** We pulled 47 Raspberry Pi and Pico listings from Adafruit (boards, bundles, out-of-stock variants, unresolved stock codes), built a local **Review Studio** to inspect the data by hand, and pulled manufacturer documentation into a local knowledge index.

The interaction contract we designed back then was intentionally tiny:
- Customer describes a project.
- The assistant asks **zero or one** optional clarifying question.
- The assistant returns **three explained options**.
- The customer picks one.

### What we learned from that first spike
- **The good:** Keeping scope small proved we could ground recommendations in real products and real documentation rather than letting a chatbot hallucinate specs.
- **The wall we hit:** Nearly everything that made the recommendations smart — the curated research cards, the decision axes, the reference dialogues — was handcrafted specifically for Raspberry Pi at Adafruit. Moving to a second retailer meant starting from scratch. And stopping at "three options" ignored how messy real buying actually is.

---

## Chapter 2 — Meeting Real Storefronts: Two Opposite Poles of E-Commerce

When we resumed the project with fresh eyes, we made a conscious decision to stop designing in the abstract and test our ideas against **two wildly different worlds of online shopping**:

1. **Emotional, customized gifting** — where "the right product" depends on *who it's for, the occasion, personal taste, and often a customer's photo*. We started with **Zoci Voci** (personalized photo lamps, caricatures, nameplates in India), **Lemonade** (bespoke stationery, monograms, embossers), and **Confetti Gifts** (curated gift boxes and hampers).
2. **Functional maker electronics** — where "the right product" depends on *voltages, pin genders, missing resistors, and whether a beginner owns a soldering iron*. We picked **Robocraze** (India, ₹) and **Pimoroni** (UK, £).

To keep onboarding realistic, we probed live public Shopify catalogs rather than inventing toy spreadsheets. That immediately surfaced an insight that has shaped every phase since:

> **The product catalog alone is not enough to sell anything.**

Raw catalog feeds give you titles, prices, variants, and sometimes one-line blurbs. They *rarely* put the facts that decide a sale in one clean place:
- *How many days does personalization take before shipping?* (Zoci Voci: ~1 day prep; Lemonade: 5–12 working days.)
- *Is Cash on Delivery allowed?* (Zoci Voci: only up to ₹3,000, with a ₹300 fee — and never on nameplates.)
- *What if a custom lamp arrives broken?* (No returns for change of mind, free replacement within 7 days for damage.)
- *Can a 12V LED strip plug into an Arduino 5V pin?* (No — you'll kill it or fail to light it.)
- *Can a pan go in a 500°F oven?* (Later, on cookware, we found "every pan is induction compatible" and "ceramic 450°F / titanium 1000°F / cast iron 500°F" buried on an FAQ page instead of inside individual product descriptions!)

A great shopping assistant doesn't just read a product title. It stitches together **three layers of store truth**: (1) live catalog/stock/variants, (2) extracted per-item details, and (3) store-wide policies, shipping rules, and FAQs.

---

## Chapter 3 — Attempt 1: The Single-Shot Q&A Bot & The Model Studio

Before jumping into fancy multi-turn agents, we built the full merchant-facing workflow we wanted store owners to experience — a **Model Studio** running across five stores. Each store moved through a clear pipeline:

1. **Foundational Catalog:** Connect the store's products (and export/import as CSV so a merchant can bulk-edit with their own AI agent instead of clicking item by item).
2. **Product Intel:** AI-extracted details for every product that merchants can inspect and tweak.
3. **Policies & Docs:** Automatically crawled policies and FAQs, plus CSV import and the ability to link shared Google Docs/Sheets.
4. **Golden Q&As:** 25–50 ideal question-and-answer pairs drafted by a top model and editable by the store owner.
5. **Evaluation Set:** Hundreds of test questions scored by a judge model to prove whether a newly trained version actually beat the previous one before promoting it.
6. **Live Test Popup & Embeddable Script:** A right-side chatbot widget to simulate the store's trained model, plus an installable site script plan to track visits, chats, and resulting purchases.

We also built a cleaner **Overview** dashboard focusing on what store owners actually care about: a short log of the last five events, catalog/doc counts, chat activity, and training history.

### Why single-turn Q&A fell short
When we actually chatted with it, the gap was glaring. **Real gift shoppers almost never ask one neat, complete question.** They type *"hi need a gift"* or *"birthday gift for my sister, around 1500."* A single-shot Q&A bot either dumps ten random products too early or gives a generic FAQ paragraph. It doesn't *help you figure out what you want*.

---

## Chapter 4 — Attempt 2: From FAQ Chatbot to a Visual "Gift & Cart Builder"

That realization triggered our first major product pivot: **stop building a chatbot; build a guided visual Gift & Cart Builder.**

Think about what a great boutique salesperson does when you walk in with a fuzzy idea:
- They don't hand you a 12-field clipboard to fill out.
- They quickly learn the 2–3 things you *do* know (who it's for, the occasion, a rough budget range).
- If you aren't sure about the style, they **show you 2–3 contrasting directions** to react to (*"Something warm & emotional, something funny, or something minimal for her desk?"*) so you discover your taste visually.
- They keep the journey tight — **aiming to wrap up in ~3 rounds** before shopper fatigue kicks in.
- They know when a **stretch pick** makes sense (we capped stretch suggestions at **+25%** above stated budget, and flagged them honestly).
- They **look at your photos.**

### Adding vision changed everything for gifting
Personalized gifting is inherently visual. A shopper says, *"This is the only photo I have of my best friend — can you make a photo lamp?"* and uploads a dark, grainy bar selfie. A text-only bot blindly says *"Sure! Here's a photo lamp!"* — guaranteeing a disappointed customer when the blurry print arrives.

A visual consultant spots the poor lighting and grain, tells the shopper honestly *why* it won't print crisply, and pivots smoothly to photo-free personalized options that will still feel special. Or a shopper uploads a photo of a serene wooden bookshelf, and the consultant matches the decor style automatically.

This forced us to move our golden examples and test suites away from isolated Q&As into **multi-round conversations** (some wrapping in 1 round, some going 2–3 rounds with follow-ups and pivots).

---

## Chapter 5 — Cleaning Up the Model Stack: Leaving Qwen Sprawl Behind

Midway through training our earlier workflow, we paused and looked closely at our model map. It had grown confusing — several Qwen models playing different roles (including heavy Qwen 3.8 27B duties) across chat, data drafting, and judging. We stopped the run and asked a foundational question:

> *"Can we simplify this using the Google family — top Gemini API models offline, and compact open Gemma 4 models running locally on my RTX 5090?"*

The answer was an immediate **yes**, and the mental model became crystal clear:

| Role | Where it runs | What we picked | Why |
|---|---|---|---|
| **Teacher & Data Builder** | Cloud API (offline, pennies) | Gemini (Helium / 4 Neon) | Smarter than any local 4B model; writes nuanced sales conversations and reads tricky photos |
| **Judge / Grader** | Cloud API (offline, fractions of a penny) | Gemini Decision 2 | Gives consistent, calibrated 0–4 rubric scores without taking up local GPU |
| **Live Shopping Brain** | Local RTX 5090 / cheap cloud GPU | **Gemma 4 (E4B & 12B)** | Fast, native image understanding, multilingual, cheap to host per 1,000 chats |

We deleted the old Qwen artifacts, defined what actually makes a great **gifting consultant** (beyond just returning valid JSON — turning a fuzzy picture in a buyer's head into a complete, confident gift with emotional warmth and honest pushback), and ran a head-to-head experiment on **both Gemma 4 4B (`E4B`) and Gemma 4 12B**.

### Baseline first: raw 4B vs. raw 12B
Out of the box on 25 multi-turn gift scenarios, raw **12B crushed raw 4B 22–3** — mostly because raw 4B struggled with formatting reliability and needed frequent automatic repairs (`64%` repair rate vs `8%` for 12B).

### The first big surprise: `Gift-Core-E4B` beat 12B!
After training both models on tailored gifting conversations and contrastive preference pairs (showing good consultant behavior vs. bad robotic/hallucinated behavior), we ran blind head-to-head judging:

- **`Gift-Core-E4B` (4B) vs. raw 4B:** **25 wins – 0 losses**
- **`Gift-Core-12B` vs. raw 12B:** **21 wins – 4 losses**
- **`Gift-Core-E4B` (4B) vs. `Gift-Core-12B` (12B):** **15 wins – 9 losses – 1 tie** — *the 4B model actually beat the 12B model!* (scoring **2.83** vs **2.77** on fuzzy-to-concrete, **1.88** vs **1.53** on smart discovery, and **2.73** vs **2.22** on grounding adherence!)

Even better, we tested `Gift-Core-E4B` in two places it had **never seen during training**:
1. **A brand-new artisan ceramic gift store (*Mitti & Bloom*):** It transferred cleanly with **3.35 / 4** and **zero cross-store leaks** (never mentioning Zoci Voci, Lemonade, or Confetti).
2. **A curiosity probe on Robocraze & Pimoroni electronics:** Even though it had *only* been trained on gifts, it beat raw 4B **6–0** on hardware questions!

That single result ignited the next big architectural question:

> *"Wait — if our 'Gift-Core' just beat raw 4B 6–0 on electronics without seeing any electronics data, is what we actually trained a **gift** brain… or a universal **shopping consultant** brain?"*

---

## Chapter 6 — The Architectural Trap Inside Gift-Core (and "Broad Core, Pluggable Everything")

At first glance, `Gift-Core` looked like a winner. Under the hood, however, **it had a fatal flaw that would break the moment we tried to scale.**

1. **Gift-shaped thinking was baked straight into its weights.** Every response expected gift concepts like *recipient, occasion, vibes, photo lamps,* and *stretch picks*. Trying to squeeze PC building, cookware, headphones, or rain jackets into a gift schema would force awkward workarounds or full retraining.
2. **Even worse: single-format training erased its native tool-calling ability.** When we later plugged the legacy `Gift-Core-E4B` model into a real tool-calling runtime (where the AI can actively search catalogs, look up policies, and run compatibility checks), the result was brutal:
   - Raw untouched Gemma 4 4B called tools on **26%** of turns.
   - Legacy `Gift-Core-E4B` called tools on **0.0%** of turns — it had completely forgotten how!
   - It reverted toward its old gift JSON format on **12 out of 27 turns**, crashing its overall score down to **1.67 / 4** (below even the untrained model's **2.03 / 4**!).
   - On Zoci Voci's COD + broken-lamp policy question, because it didn't look up the policy, it cheerfully hallucinated: *"Yes, Cash on Delivery is available on most lamps, and if it arrives broken, you can easily return it for a full refund or exchange"* — **the exact opposite of the truth.**

### The redesign: Commerce Architecture v2
That failure crystallized our single most important engineering rule:

> **Expansion must only ever ADD files — never change the core.**

Whether we expand into PC building, cookware, outdoor jackets, Europe, India, German, or Spanish — or add brand-new checking tools — we should *never* have to rethink the core model or orchestrator. So we split the system cleanly into layers:

- **Commerce-Core (the weights, kept small and flexible):** Learns *only* universal skills — understanding a shopper's goal, asking at most one sharp question when needed, calling whatever tools are handed to it (even tools it has never seen before), reading structured warnings, repairing its own mistakes, mirroring the shopper's language, and speaking in a warm consultant voice.
- **Universal UI Blocks (instead of gift-only lanes):** `say`, `ask` (with tappable chips), `products`, `explore` (grouped directions), `compare` (attribute tradeoff table), `kit` (required/optional parts that work together), and `answer` (policy facts with citations).
- **Skill Packs (plug-in folders, zero retraining):** Each category (Gifting, Maker Electronics, Cookware, Audio, Outdoor Apparel, PC Building) contributes a **Playbook** (a ~1-page plain-English cheat-sheet of shopping tips), category-specific **deterministic tools** (circuit compatibility, cooktop/oven checks, PC socket/clearance/PSU checks), and **verifiers** that block unsafe or ungrounded recommendations.
- **Store Manifest & Locale Packs:** Currency (`₹`, `£`, `$`, `€`), tax display, metric vs. imperial units, regional return laws, shipping/COD rules, brand voice, and store policies broken into **short, atomic chunks (under 400 characters)** so critical nuances stop getting clipped out.

---

## Chapter 7 — Proving Generalization Across Verticals, Languages, Tools & LoRAs

With the new architecture in place, we wanted to know: **can one compact 4B model actually become a genuinely general shopping consultant without collapsing?**

We built a diverse training mix spanning **five categories** and **real multi-step tool execution**:
- **Real stores:** Zoci Voci, Lemonade, Confetti (Indian gifting, ₹), Robocraze (Indian electronics, ₹), Pimoroni (UK electronics, £), and **Our Place** (US cookware, $ — onboarded cleanly from a real public catalog).
- **Synthetic diversity stores:** Artisan gifting (*Atelier Nomad*, *Chai & Craft*), European audio gear (*SoundCraft EU*, €), and US outdoor apparel (*TrailForm*, $).
- **Languages:** US, UK, and Indian English, **Roman Hinglish**, **Devanagari Hindi**, **European Spanish**, and mid-chat language switches.
- **Anti-memorization tricks:** We deliberately randomized tool names and added unused distractor tools during training (so the model had to *read tool schemas* rather than memorize fixed names), injected **counterfactual store rules** (forcing it to obey context instead of baking one store's rule into memory), included genuine **error-and-self-repair** turns, added prompt-injection and tool-timeout edge cases, and mixed in **~14% non-shopping general & tool-calling replay data** so we wouldn't erode Gemma 4's native intelligence.
- **Strict isolation:** We locked away **four completely unseen test axes** that never appeared anywhere in training:
  1. An unseen category: **PC Building** (*RigForge PC*, $).
  2. An unseen language: **German** (`€`).
  3. **Three unseen tools** (gift-wrap estimator, electronics power-budget calculator, warranty eligibility checker).
  4. An unseen store: ***Mitti & Bloom*** (₹).

We trained **Commerce-Core v1** (`unsloth/gemma-4-E4B-it`) using **SFT only** (deliberately skipping heavy preference tuning on the base core so it stayed plastic for future category adapters), filtered so **100% of training rows were untruncated**, and merged it into a standalone model — all locally on the RTX 5090 in ~25 minutes (~$8.61 in Gemini teacher data).

### What happened when we tested it? (The results surprised us)

**On the 24 everyday shopping tests across Gifting, Cookware & Electronics:**
- Tool usage leaped from **26%** (raw 4B) and **0%** (legacy Gift-Core) to **93–96%** — with **0% invalid tool calls**.
- Overall score jumped from **1.67** (legacy Gift-Core) and **2.03** (raw 4B) to **2.48 / 4**, with "Recommendation Fit" jumping more than **3×** (from **0.62** to **2.11**).
- Note: Early in testing, the core's true quality was masked by tiny 1-character JSON typos (like an extra `}}}` closing brace) and a real verifier bug that flagged a USB audio interface as "needing an audio interface." Fixing those generic harness bugs immediately unlocked Cookware (**8/8 first-try pass**) and German (**5/5 first-try pass**).

**On the 24 completely unseen held-out tests — the real proof of generality:**
- **Overall held-out score: 2.80 / 4** (beating raw 4B's **2.13 / 4** by **+0.67** — and actually scoring *higher* than our in-distribution average!).
- **Unseen store (*Mitti & Bloom*):** **3.13 / 4**, 6/6 first-try pass, **zero cross-store leaks**.
- **Unseen language (German, €):** **2.81 / 4** (vs **2.15** raw).
- **Unseen vertical (PC Building):** **2.65 / 4** (vs **2.14** raw), catching undersized power supplies and GPU case-clearance traps on day one.
- **Unseen tools:** Called the right brand-new tool **6 out of 6 times (100%!)** zero-shot — compared to **2/6** for raw 4B.
- **Cross-store & currency bleed:** **0 / 24.**

### Then came Phase 3: Do category LoRAs actually help?
Electronics was Commerce-Core's weakest category (**2.35 / 4**), making it the ideal test for whether an optional category **LoRA** (trained with targeted examples plus contrastive preference pairs *inside the adapter only*, keeping the core untouched) earns its keep.

We spent **$1.98** on targeted electronics examples (focusing on multi-part searches, A-vs-B tradeoffs without re-asking stated facts, out-of-the-box gift completeness, 12V/5V power honesty, and two bench wiring diagrams), trained a lightweight `r=16` adapter in 12 minutes on the 5090, and ran a controlled 4-way test:

| Setup on Electronics (0–4 scale) | Score | Notes |
|---|---:|---|
| Untrained raw 4B + written playbook | 1.81 | Rarely built complete carts |
| Commerce-Core alone + written playbook | 2.35 | Solid baseline, missed some specialist nuance |
| Commerce-Core + Electronics LoRA + written playbook | 2.25 | Redundant instructions diluted focus & slowed replies |
| **Commerce-Core + Electronics LoRA (playbook removed)** | **2.73** | **+0.38 lift, 100% clean replies, ~19% fewer prompt tokens, ~20% faster than w/ playbook** |

**Two huge takeaways from that experiment:**
1. **A LoRA isn't mandatory to launch a category** (Gifting, Cookware, and unseen PC Building already scored **2.65–3.13** with zero LoRA), **but** for tricky technical categories it delivers real specialist judgment — jumping Pico NeoPixel tradeoffs **2.0 → 3.1**, 12V power safety **2.3 → 3.2**, and breadboard photo diagnosis **2.0 → 2.7**.
2. **Never stack a trained LoRA with its verbose prose playbook.** Once the LoRA internalizes the category habits, removing the redundant written cheat-sheet makes the model both **smarter (+0.48)** and **faster (~20%)**. And our tool-rename stress test confirmed it still called a renamed `verify_circuit_bom_v2` tool **3 out of 3 times** without breaking.

---

## Chapter 8 — Tonight's Discovery: The "Yes-Man Trap" & Real Human Salesmanship

After seeing **2.73–3.13** on strong scenarios, we asked the most honest product question yet:

> *"Why aren't we hitting 3.5+ out of 4? What is actually slipping through — and would a customer get burned at checkout?"*

Digging into the transcripts uncovered **three crucial truths**:

### Truth 1: The grading ruler had a blind spot
On a 0–4 AI judge scale, **3.0+** already means *"strong, accurate human-level salesperson"*; even top cloud models typically ceiling around **3.3–3.5**. Worse, our grading script docked **pure policy questions** (like *"Do you ship to Germany?"*) with **~1.2 / 4** on *"Recommendation Fit"* simply because the model didn't pitch products nobody asked for — dragging our averages down artificially.

### Truth 2: The 3-LED Traffic-Light Incident (The "Yes-Man Trap")
When a shopper asked in Hinglish for a **3-LED traffic light** (*Red, Yellow, Green*) on Robocraze, we looked directly at the store's real catalog and discovered something horrifying:
- **5mm Red and 5mm Green LEDs were both sold out.** Only Yellow, White, and RGB LEDs were in stock.
- Our search tool **silently hid sold-out items**, never telling the AI that Red and Green existed and were out of stock.
- Because **~95% of our training examples were "happy paths"** (the store had what the buyer wanted, and the AI closed the sale), our 4B model had developed a **"people-pleaser / Yes-Man" reflex**: close the deal using whatever came back.
- So it put a **Yellow LED** and a **White LED** into the cart — and wrote in the pitch that they were for the **"Red"** and **"Yellow"** lights!

In real e-commerce, **missing an upsell is completely fine. Lying to a customer or slipping the wrong color into their cart is catastrophic** — it kills trust the moment they reach checkout or open the shipping box.

### Truth 3: Real salesmanship isn't blunt "No, impossible" either
As we planned how to train out the Yes-Man Trap, we caught an equally important nuance about **how real humans handle bad news in retail**:

Online databases lag. Managers make exceptions for loyal customers, rush deadlines, or bulk orders. A rigid robot that slaps down a cold *"No, we don't have that, impossible"* kills recoverable sales and frustrates buyers.

That gave us our **3-Path Sales Model**, now written directly into [Commerce Architecture v2](./COMMERCE_ARCHITECTURE_V2.md):

1. **Path 1 — Verified Match Exists (Close & Complete):** Push confidently, explain why it fits, add genuinely useful pairings/upsells, guide toward checkout.
2. **Path 2 — Exact Item Isn't Shown Online, Good Alternative Exists (Nourish & Pivot):** Don't drop a blunt "no" and don't pretend the alternative is identical. Acknowledge what isn't showing in the online catalog right now, and warmly offer a real, verified alternative that still solves their goal.
3. **Path 3 — No Online Option Fits, or an Exception May Be Possible (Store-Configured "Path Out"):** Frame limits humbly around *what is visible in the online catalog right now* (the only flat "no" is a genuine safety hazard like wiring 12V to a 5V pin), and **always give a path out** configured per store:
   - Hand off to a live human rep in chat.
   - Log the customer's request + contact details for offline follow-up / manager exception.
   - Share the store's phone / WhatsApp / email to request a custom quote or exception directly.
   - Politely close as online-only for hands-off stores that don't want manual inquiries.

---

## Where We Stand & What Happens Next (4B First, 12B on Standby)

### Cumulative progress at a glance
- **Total Gemini API spend across the entire journey so far:** **~$14** (under half of our $30 budget).
- **Local compute:** All training and testing done on a single home **RTX 5090** (zero cloud GPU training bills).
- **Hosting cost trade-off:** Gemma 4 **4B** costs roughly **$0.50 per 1,000 conversations** (fast replies, ~1.5–2s on production GPU hardware), versus **~2×–2.5×** for **12B** (**$1.00–$1.25 per 1,000**, ~3–4s replies). We *already* proved 12B fits on our 5090 for training (~27.5 GB VRAM, ~1 hour per pass).

### Next milestone: Can smart training make 4B rock-solid on traps?
Rather than throwing money at a bigger 12B model right away, we're running a disciplined **4B-first experiment**:
1. Fix the policy grading quirk and introduce a strict **Hard Error Rate** (target near 0% for any lie, wrong-spec substitution, or missed explicit requirement).
2. Fix the **sold-out blind spot** in search and add a **spec-contradiction check** before replies go out.
3. Build a locked **Adversarial Trap Suite** (~32–36 nasty unseen edge cases: sold-out colors, unstated specs, impossible deadlines, conflicting needs).
4. Compare controlled **4B training recipes** — not just varying input scenarios, but also testing *how* the model thinks before speaking, how dishonesty is penalized, and gentle contrast passes built from 4B's own real mistakes — verifying we never overtrain or lose the flexibility to snap on category LoRAs.
5. **12B Decision Gate:** Only if 4B leaves stubborn Hard Errors after smart training do we run a single pass on 12B with the winning dataset to measure whether the bigger model is worth 2× the hosting cost.

---

*Future chapters to append here:*
- *Chapter 9 — Results of the Locked Trap Suite & 4B Recipe Shootout*
- *Chapter 10 — Did 4B Clear the Bar, or Did 12B Earn Its 2× Price Tag?*
- *Chapter 11 — Connecting the Brain to the Live Storefront Widget & Real Shopper Feedback*

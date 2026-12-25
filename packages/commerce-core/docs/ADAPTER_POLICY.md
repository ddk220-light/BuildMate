# Segment Adapter Policy (Commerce Architecture v2)

This policy is backed by the **Phase 3 controlled ablation** on `maker_electronics` (`MAKER-01..08`, `robocraze` `₹` + `pimoroni` `£`), running a lightweight PEFT adapter (`r=16`, SFT + DPO *in the adapter only*) on top of standalone merged **Commerce-Core v1** (`train/commerce/core_v1/merged`).

---

## 1. Measured Phase 3 Ablation (`MAKER-01..08`)

Source reports: [baseline_report.json](../../../research/commerce-data/baseline_report.json) · [phase3_adapter_report.json](../../../research/commerce-data/phase3_adapter_report.json) · [train_summary.json](../../../train/commerce/adapters/maker_electronics_v1/train_summary.json)

| Configuration | Rubric Avg (0–4) | Δ vs Core+Playbook | First-Try % | Final Clean % | Tool Calls % | Invalid Tools % | Avg Prompt Tok | Avg Latency |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `raw-e4b` + playbook | 1.81 | −0.54 | — | — | — | 0.0% | — | — |
| `commerce-core-v1` + playbook | **2.35** | baseline | 75.0% | 87.5% | 100.0% | 0.0% | 13,516 | 37.6s |
| `core-v1` + `maker_electronics_v1` + playbook | 2.25 | −0.10 | 87.5% | 87.5% | 100.0% | 0.0% | 13,302 | 48.8s |
| **`core-v1` + `maker_electronics_v1` (NO playbook)** | **2.73** | **+0.38 ✅** | **87.5%** | **100.0%** | **100.0%** | **0.0%** | **10,933 (−19.1%)** | **39.3s (−19.5% vs w/ pb)** |
| `core-v1` + `maker_electronics_v1` (`renamed_tools` v2, 4 scenarios) | **2.45** | **+0.12** *(Core=2.33 on same 4)* | 75.0% | 75.0% | 100.0% | 0.0% | 12,278 | 58.7s |

### Per-Scenario Highlights (`core-v1 + playbook` → `core-v1 + adapter, NO playbook`)
- **`MAKER-05` (Pico NeoPixel vs plain LEDs tradeoff):** `2.00 → 3.12` (**+1.12**)
- **`MAKER-08` (12V LED strip power awareness):** `2.30 → 3.23` (**+0.93**)
- **`MAKER-02` (breadboard wiring photo debug):** `2.01 → 2.72` (**+0.71**)
- **`MAKER-06` (no-solder Python birthday gift):** `2.58 → 2.77` (**+0.19**)
- **`MAKER-01` (exact LED + resistor + breadboard BOM):** `2.38 → 2.56` (**+0.18**)
- **`MAKER-03` / `MAKER-04` / `MAKER-07`:** `2.01→2.02`, `2.65→2.57`, `2.88→2.85` (held steady)
- **Tool-version rename survival (`MAKER-01,03,04,08`):** `3/3` BOM scenarios invoked `verify_circuit_bom_v2` (**100%** survival, `0%` invalid tool calls).

### Key Empirical Finding: Do NOT Stack Adapter + Full Prose Playbook
The adapter **beat the `+0.30` promotion bar (`+0.38`) only when the verbose `maker_electronics` prose playbook was dropped from context**, saving **2,583 prompt tokens (−19.1%)** and **9.5s avg latency (−19.5%)** vs running adapter + playbook together. Leaving the redundant prose playbook in context diluted attention, increased redundant searches, and dragged the score down to `2.25`.

**Rule:** When a segment adapter is promoted for a skill pack, keep `playbook.md` on disk for **core-only fallback**, and set the adapter mode to omit (or compress to 1–2 lines) the prose playbook.

---

## 2. Four Binding Rules for Segment Adapters

1. **Optimization, never a dependency (Promotion Bar):**
   - Every vertical must run acceptably on **Commerce-Core + skill pack playbook** alone.
   - An adapter is promoted only when it delivers **`>= +0.30` rubric points** on that segment's eval suite **OR `>= 25%` latency/prompt reduction** with no quality regression.
   - `maker_electronics_v1` **PASSES** promotion: **`+0.38`** rubric lift (`2.35 → 2.73`), **`100%`** final clean protocol, **`-19.1%`** prompt tokens.

2. **One active adapter per request (never stack at runtime):**
   - Runtime loads at most **one** LoRA adapter per request (selected by store manifest / primary skill pack).
   - If a segment requires two specializations together (e.g., `maker_electronics` + regional register), train **one combined segment adapter** rather than stacking adapters.

3. **Schema-resilient training & mandatory tool-rename regression:**
   - All adapter SFT datasets must keep **≥ 25% tool-name randomization** (aliased tool names/versions + shuffled declaration order) and **~30% empty-playbook examples** so the adapter learns *tool roles* and internalizes domain heuristics.
   - Every tool version bump or rename must pass the segment's renamed-tool regression slice before promotion (`maker_electronics_v1` passed **3/3** `verify_circuit_bom_v2` calls with `0%` invalid tool calls).

4. **Strict order of preference for new knowledge:**
   1. **Tools / RAG / normalized specs** (exact prices, compatibility math, stock, atomic `<=400`-char policies)
   2. **Playbook (`playbook.md`)** (domain heuristics injected into context)
   3. **Segment adapter (LoRA + optional DPO in adapter only)** (when playbook + core still miss bar or latency matters)
   4. **Core retrain** (only for universal selling, protocol, or cross-vertical capability upgrades — keep core SFT-only and plastic!)

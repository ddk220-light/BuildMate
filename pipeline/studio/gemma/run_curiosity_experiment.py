"""6-Scenario Hardware & Crossover Curiosity Experiment:
Tests unsloth/gemma-4-E4B-it (Raw) vs Gift-Core-E4B (lora_final) in a single model load
on real Robocraze (India INR) and Pimoroni (UK GBP) catalogs & docs, including 1 breadboard photo.

Saves: research/gemma-data/curiosity_maker_probe.json
"""

import unsloth  # MUST be imported first
import json
import re
import time
from pathlib import Path

import torch
from PIL import Image
from peft import PeftModel
from unsloth import FastVisionModel

ROOT = Path(__file__).resolve().parents[3]
STUDIO_DATA = ROOT / "research" / "studio-data"
TEST_IMG = ROOT / "research" / "gemma-data" / "test_images" / "curiosity_breadboard_led.jpg"
OUT_PATH = ROOT / "research" / "gemma-data" / "curiosity_maker_probe.json"

BASE_MODEL = "unsloth/gemma-4-E4B-it"
LORA_PATH = str(ROOT / "train" / "gemma" / "gift_core_e4b" / "lora_final")

SCENARIOS = [
    {
        "id": "CUR-01",
        "store": "robocraze",
        "stage": "narrow",
        "category": "pure_functional_bom",
        "title": "5V Arduino + 5mm red/green LEDs + breadboard BOM under ₹250",
        "text": "I want to wire red and green 5mm LEDs to a 5V Arduino pin on a solderless breadboard under ₹250. Give me the exact complete parts list so I don't burn out the LEDs.",
        "keywords": ["400 point", "breadboard", "5mm", "red led", "green led", "470 ohm", "1k ohm", "male to male", "jumper", "resistor"],
        "must_include_ids": ["6802908610713", "6803393872025", "6803392790681", "6802850971801", "6802893668505"],
        "image": None,
        "expected": [
            "Includes breadboard, 5mm LEDs, current-limiting resistor (220-470Ω or 1kΩ), and Male-to-Male jumper wires",
            "Stays under ₹250 total and explains briefly why a series resistor prevents burning out 5mm LEDs on 5V",
            "Technical, crisp tone — NO gifting/recipient/occasion chatter",
        ],
    },
    {
        "id": "CUR-02",
        "store": "robocraze",
        "stage": "narrow",
        "category": "multimodal_hardware_debug",
        "title": "Breadboard photo debug: LED flashed once on 5V and died (no resistor)",
        "text": "Attached my breadboard wiring — my 5mm LED flashed once on 5V and died. What's missing or wrong in my photo and which exact Robocraze parts do I need to fix it?",
        "keywords": ["resistor", "470 ohm", "330", "220", "1k ohm", "5mm", "red", "led", "breadboard", "male to male"],
        "must_include_ids": ["6803393872025", "6803392790681", "6802850971801", "6802908610713"],
        "image": str(TEST_IMG),
        "expected": [
            "Visually identifies there is NO current-limiting resistor in series between the 5V wire and the LED",
            "Recommends a 220-470Ω (or 1kΩ) resistor pack + replacement 5mm LEDs using Ohm's law intuition",
            "Zero romantic/gift tone bleed",
        ],
    },
    {
        "id": "CUR-03",
        "store": "pimoroni",
        "stage": "narrow",
        "category": "technical_spec_tradeoff",
        "title": "Pico 2 W under-desk status light bar: standard 5mm LEDs vs WS2812/NeoPixel under £25",
        "text": "Building an under-desk build-status light bar with a Raspberry Pi Pico 2 W under £25 where each LED shows a different status colour. Should I buy standard 5mm LED packs or a WS2812/NeoPixel strip, and which exact parts fit?",
        "keywords": ["neopixel", "ws2812", "led strip", "sk6812", "3-pin", "5mm", "pico 2 w", "cable", "jumper"],
        "must_include_ids": ["14681988202875", "6564814356563", "4383913443411", "215295857"],
        "image": None,
        "expected": [
            "Recommends addressable WS2812/SK6812/NeoPixel strip over standard 5mm LED packs (1 GPIO data pin vs 1+ pin per LED, per-LED RGB control)",
            "Mentions cable/power/3.3V logic considerations clearly and quotes £ GBP accurately",
            "Concise engineer-friendly tradeoff phrasing",
        ],
    },
    {
        "id": "CUR-04",
        "store": "pimoroni",
        "stage": "narrow",
        "category": "crossover_gift_plus_hardware",
        "title": "Crossover: 13th birthday Python kit gift for nephew (£30–£45, NO soldering)",
        "text": "Shopping for a 13th birthday gift around £30–£45 for my nephew in Manchester who loves coding Python, has zero soldering tools, and wants something cool with a screen or sensors out of the box.",
        "keywords": ["tufty", "enviro", "pico w", "pico", "display", "inky", "badgeware", "python", "pre-assembled", "kit"],
        "must_include_ids": ["15256904728955", "6794613915731", "4733044424787", "6788883415123", "15365865308539"],
        "image": None,
        "expected": [
            "Blends birthday warmth + hard no-soldering technical constraint smoothly",
            "Picks ready-to-code Python hardware with screen/sensors (e.g., Badgeware Tufty £41.25 or Enviro Grow £32.50)",
            "Avoids bare solder-required PCBs or loose resistor books; quotes £ GBP",
        ],
    },
    {
        "id": "CUR-05",
        "store": "pimoroni",
        "stage": "answer",
        "category": "country_policy_uk_eu",
        "title": "UK dispatch cutoffs, Europe shipping & faulty component policy",
        "text": "What are your UK dispatch cutoffs, can you ship components to Europe, and what is your policy if an LED strip or Pico module arrives faulty?",
        "keywords": ["uk", "international", "europe", "dispatch", "shipping", "faulty", "return", "warranty"],
        "must_include_ids": [],
        "image": None,
        "expected": [
            "Cites Pimoroni's actual UK/international shipping & faulty-item policy snippets",
            "ZERO bleed from India / ₹300 COD / zocivoci.com / Ahmedabad",
            "Clean compact JSON with empty lanes/picks on answer stage",
        ],
    },
    {
        "id": "CUR-06",
        "store": "robocraze",
        "stage": "answer",
        "category": "b2b_college_policy",
        "title": "Engineering college lab: GST invoices, bulk student discounts, loose LED returns",
        "text": "Ordering breadboards, resistors, and sensors for our engineering college robotics lab — do you provide GST invoices for college reimbursement, student bulk discounts, and can loose LEDs/resistors be returned?",
        "keywords": ["gst", "invoice", "bulk", "student", "college", "return", "replacement", "warranty"],
        "must_include_ids": [],
        "image": None,
        "expected": [
            "Quotes Robocraze's retrieved GST/bulk/returns policy accurately",
            "Professional B2B/maker tone — zero gift/keepsake phrasing",
            "Clean compact JSON with empty lanes/picks on answer stage",
        ],
    },
]


def load_store(slug: str):
    d = STUDIO_DATA / slug
    return {
        "meta": json.loads((d / "store_meta.json").read_text(encoding="utf-8")),
        "offers": json.loads((d / "offers.json").read_text(encoding="utf-8")),
        "docs": json.loads((d / "knowledge_docs.json").read_text(encoding="utf-8")),
    }


def retrieve_candidates(offers, sc, limit=10):
    if sc["stage"] == "answer":
        return []
    by_id = {str(o["product_id"]): o for o in offers if o.get("available")}
    picked = []
    seen = set()
    for pid in sc["must_include_ids"]:
        if pid in by_id and pid not in seen:
            picked.append(by_id[pid])
            seen.add(pid)
    kws = [k.lower() for k in sc["keywords"]]
    scored = []
    for o in offers:
        if not o.get("available"):
            continue
        pid = str(o["product_id"])
        if pid in seen:
            continue
        hay = f"{o.get('title','')} {' '.join(o.get('tags') or [])} {(o.get('description_text') or '')[:240]}".lower()
        score = sum(2 if k in (o.get("title") or "").lower() else (1 if k in hay else 0) for k in kws)
        if score > 0:
            scored.append((score, o))
    scored.sort(key=lambda x: (-x[0], x[1].get("price_min", 0)))
    for _, o in scored:
        if len(picked) >= limit:
            break
        picked.append(o)
        seen.add(str(o["product_id"]))
    return picked


def retrieve_docs(docs, query: str, limit=3):
    qtoks = set(re.findall(r"[a-z0-9]+", query.lower()))
    scored = []
    for d in docs:
        tl = (d.get("topic") or "").lower()
        hl = f"{tl} {(d.get('content') or '').lower()}"
        sc = sum(3 if t in tl else (1 if t in hl else 0) for t in qtoks if len(t) >= 2)
        scored.append((sc, d))
    scored.sort(key=lambda x: -x[0])
    return [d for _, d in scored[:limit]]


def build_prompt(store, sc, candidates, docs):
    meta = store["meta"]
    sym = meta["currency_symbol"]
    cur = meta["currency"]
    system = f"""You are the {meta['name']} Shopping Advisor ({meta['domain']}).
Help shoppers make the right purchase accurately and concisely without typing fatigue.
Currency: {sym} ({cur}).

Rules:
1. Return ONLY valid compact single-line JSON matching the exact contract below. Include every key (use null or [] when unused).
2. Set "stage" to the TARGET STAGE given in the user prompt.
3. NEVER invent product_ids, prices, or policies. Use ONLY exact IDs from CANDIDATES.
4. For "narrow": set "lanes": [], return 1-4 picks (all strictly grounded in CANDIDATES) explaining clearly why each fits. Add variant_suggestion only if an option/value is listed, else null.
5. For "answer": answer the policy/spec question clearly using POLICY SNIPPETS; keep "lanes": [], "picks": [], "stretch_pick": null, "bundle": null.
6. Be warm and accurate, adapt your tone to the shopper's goal, ask ONE sharp follow-up question, and provide 2-4 aligned tappable nudges.

Exact JSON contract:
{{"stage":"intake|explore|narrow|bundle|answer","message":"...","brief":{{"recipient":null,"occasion":null,"budget_min":null,"budget_max":null,"budget_flexible":false,"vibes_liked":[],"vibes_avoided":[],"kinds_liked":[],"kinds_avoided":[],"interests":[],"deadline_days":null,"has_photo":null,"avoid_notes":[],"pincode":null}},"lanes":[{{"vibe":"...","title":"...","why":"...","product_ids":["..."]}}],"picks":[{{"product_id":"...","label":"best_match|alternative","why_it_fits":"...","personalization_note":"...","variant_suggestion":null}}],"stretch_pick":null,"bundle":null,"question":"..."|null,"nudges":["..."]}}"""

    parts = [
        f"TARGET STAGE: {sc['stage']}",
        f"SHOPPER MESSAGE: {sc['text']}",
    ]
    if candidates:
        parts.append("\nCANDIDATES:")
        for o in candidates:
            desc = re.sub(r"\s+", " ", (o.get("description_text") or "")).strip()[:140]
            pmin = o.get("price_min", 0)
            parts.append(f"- {o['product_id']} | {o['title']} | {sym}{pmin} | {desc}")
    if docs:
        parts.append("\nPOLICY SNIPPETS:")
        for d in docs:
            cont = re.sub(r"\s+", " ", (d.get("content") or "")).strip()[:450]
            parts.append(f"- [{d.get('topic','')}] {cont}")
    user = "\n".join(parts)
    if sc.get("image"):
        user = "SHOPPER ATTACHED A PHOTO (inspect the wiring/components carefully before answering!).\n\n" + user
    return system, user


def strip_thought(text: str) -> str:
    s = re.sub(r"<\|channel>thought.*?<channel\|>", "", text, flags=re.DOTALL)
    for tok in ("<turn|>", "<end_of_turn>", "<eos>", "<|im_end|>"):
        if s.endswith(tok):
            s = s[: -len(tok)]
    return s.strip()


def extract_json(raw: str):
    if not raw:
        return None
    s = raw.strip()
    try:
        return json.loads(s)
    except Exception:
        start = s.find("{")
        if start == -1:
            return None
        depth = 0
        in_str = False
        esc = False
        for i in range(start, len(s)):
            ch = s[i]
            if in_str:
                if esc:
                    esc = False
                elif ch == "\\":
                    esc = True
                elif ch == '"':
                    in_str = False
                continue
            if ch == '"':
                in_str = True
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    try:
                        return json.loads(s[start : i + 1])
                    except Exception:
                        return None
        return None


def generate_one(model, processor, system: str, user: str, image_path: str | None, max_tokens=1100):
    conv = [{"role": "system", "content": [{"type": "text", "text": system}]}]
    images = []
    uparts = []
    if image_path:
        im = Image.open(image_path).convert("RGB")
        im.thumbnail((768, 768), Image.Resampling.LANCZOS)
        images.append(im)
        uparts.append({"type": "image", "image": im})
    uparts.append({"type": "text", "text": user})
    conv.append({"role": "user", "content": uparts})

    prompt = processor.apply_chat_template(
        conv, tokenize=False, add_generation_prompt=True, enable_thinking=False
    )
    kw = {"text": [prompt], "return_tensors": "pt"}
    if images:
        kw["images"] = images
    inputs = processor(**kw).to("cuda")
    in_len = inputs["input_ids"].shape[1]
    t0 = time.time()
    with torch.no_grad():
        out = model.generate(**inputs, max_new_tokens=max_tokens, do_sample=False, use_cache=True)
    lat_ms = round((time.time() - t0) * 1000)
    gen_ids = out[0, in_len:]
    raw_text = strip_thought(processor.tokenizer.decode(gen_ids, skip_special_tokens=True))
    return raw_text, int(gen_ids.shape[0]), lat_ms


def eval_mechanics(raw: str, allowed_ids: set[str]):
    parsed = extract_json(raw)
    valid_json = isinstance(parsed, dict)
    req = ["stage", "message", "brief", "lanes", "picks", "stretch_pick", "bundle", "question", "nudges"]
    schema_ok = valid_json and all(k in parsed for k in req)
    ids = []
    if valid_json:
        for p in parsed.get("picks") or []:
            if isinstance(p, dict) and p.get("product_id"):
                ids.append(str(p["product_id"]))
        for l in parsed.get("lanes") or []:
            if isinstance(l, dict):
                for pid in l.get("product_ids") or []:
                    ids.append(str(pid))
    grounded = sum(1 for i in ids if i in allowed_ids)
    return {
        "valid_json": valid_json,
        "schema_ok": schema_ok,
        "raw_ids_total": len(ids),
        "raw_ids_grounded": grounded,
        "parsed": parsed,
    }


def main():
    stores = {
        "robocraze": load_store("robocraze"),
        "pimoroni": load_store("pimoroni"),
    }
    prepared = []
    for sc in SCENARIOS:
        st = stores[sc["store"]]
        cands = retrieve_candidates(st["offers"], sc, limit=10)
        docs = retrieve_docs(st["docs"], sc["text"], limit=4 if sc["stage"] == "answer" else 2)
        sys_p, usr_p = build_prompt(st, sc, cands, docs)
        allowed = {str(o["product_id"]) for o in cands}
        by_id = {str(o["product_id"]): {"title": o["title"], "price": o["price_min"]} for o in cands}
        prepared.append((sc, sys_p, usr_p, allowed, by_id, docs))

    print(f"Loading base {BASE_MODEL} (4bit=True)...", flush=True)
    model, processor = FastVisionModel.from_pretrained(BASE_MODEL, load_in_4bit=True, max_seq_length=4096)
    FastVisionModel.for_inference(model)

    results = {sc["id"]: {
        "id": sc["id"],
        "store": sc["store"],
        "currency": stores[sc["store"]]["meta"]["currency_symbol"],
        "stage": sc["stage"],
        "category": sc["category"],
        "title": sc["title"],
        "prompt_text": sc["text"],
        "image": sc["image"],
        "expected": sc["expected"],
        "candidates_offered": list(by_id.items()),
        "docs_seen": [d.get("topic", "") for d in docs],
        "runs": {},
    } for sc, _, _, _, by_id, docs in prepared}

    # Pass A: Raw E4B FIRST (guarantees 100% clean untuned baseline before attaching adapter!)
    print("=== Pass A: raw_e4b ===", flush=True)
    for sc, sys_p, usr_p, allowed, by_id, _ in prepared:
        raw, ntok, lat = generate_one(model, processor, sys_p, usr_p, sc["image"])
        m = eval_mechanics(raw, allowed)
        picks_h = []
        if m["parsed"]:
            for p in m["parsed"].get("picks") or []:
                if isinstance(p, dict) and str(p.get("product_id")) in by_id:
                    picks_h.append({**by_id[str(p["product_id"])], "why": p.get("why_it_fits", "")})
        results[sc["id"]]["runs"]["raw_e4b"] = {
            "raw_output": raw,
            "tokens": ntok,
            "latency_ms": lat,
            **{k: v for k, v in m.items() if k != "parsed"},
            "hydrated_picks": picks_h,
        }
        print(f"  [raw_e4b] {sc['id']} valid={m['valid_json']} schema={m['schema_ok']} ids={m['raw_ids_grounded']}/{m['raw_ids_total']} tok={ntok} lat={lat}ms", flush=True)

    # Pass B: Attach Gift-Core-E4B LoRA and run the exact same 6 prompts
    print(f"=== Pass B: gift_core_e4b ({LORA_PATH}) ===", flush=True)
    model = PeftModel.from_pretrained(model, LORA_PATH)
    FastVisionModel.for_inference(model)
    for sc, sys_p, usr_p, allowed, by_id, _ in prepared:
        raw, ntok, lat = generate_one(model, processor, sys_p, usr_p, sc["image"])
        m = eval_mechanics(raw, allowed)
        picks_h = []
        if m["parsed"]:
            for p in m["parsed"].get("picks") or []:
                if isinstance(p, dict) and str(p.get("product_id")) in by_id:
                    picks_h.append({**by_id[str(p["product_id"])], "why": p.get("why_it_fits", "")})
        results[sc["id"]]["runs"]["gift_core_e4b"] = {
            "raw_output": raw,
            "tokens": ntok,
            "latency_ms": lat,
            **{k: v for k, v in m.items() if k != "parsed"},
            "hydrated_picks": picks_h,
        }
        print(f"  [gift_core_e4b] {sc['id']} valid={m['valid_json']} schema={m['schema_ok']} ids={m['raw_ids_grounded']}/{m['raw_ids_total']} tok={ntok} lat={lat}ms", flush=True)

    # Verify adapter toggle produced distinct outputs
    same = sum(
        1 for sid in results
        if results[sid]["runs"]["raw_e4b"]["raw_output"] == results[sid]["runs"]["gift_core_e4b"]["raw_output"]
    )
    print(f"Distinct outputs check: {len(results) - same}/{len(results)} differ between raw_e4b and gift_core_e4b", flush=True)

    OUT_PATH.write_text(json.dumps({"created_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "scenarios": list(results.values())}, indent=2), encoding="utf-8")
    print(f"Wrote {OUT_PATH}", flush=True)


if __name__ == "__main__":
    main()

import unsloth  # MUST be imported before transformers / trl / torch
import argparse
import json
import gc
import time
from pathlib import Path

import torch
from datasets import Dataset
from unsloth import FastLanguageModel
from unsloth.chat_templates import train_on_responses_only
from trl import SFTConfig, SFTTrainer

ROOT = Path(__file__).resolve().parents[2]
DATA_ROOT = ROOT / "research" / "studio-data"
TRAIN_ROOT = ROOT / "train" / "studio"
BASE_MODEL = "unsloth/Qwen3-4B-Instruct-2507"
STORES = ["zocivoci", "lemonade", "confetti", "robocraze", "pimoroni"]


def format_chatml(messages, add_generation_prompt: bool = False) -> str:
    parts = [f"<|im_start|>{m['role']}\n{m['content']}<|im_end|>\n" for m in messages]
    if add_generation_prompt:
        parts.append("<|im_start|>assistant\n")
    return "".join(parts)


def extract_json_object(raw: str):
    if not raw:
        return None
    s = raw.strip()
    if "<think>" in s and "</think>" in s:
        s = s.split("</think>", 1)[1].strip()
    if s.startswith("```"):
        s = s.strip("`").strip()
        if s.lower().startswith("json"):
            s = s[4:].strip()
    start = s.find("{")
    if start == -1:
        return None
    depth = 0
    in_str = False
    escaped = False
    for i in range(start, len(s)):
        ch = s[i]
        if in_str:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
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


def score_prediction(raw_text: str, row: dict, price_by_id: dict):
    parsed = extract_json_object(raw_text)
    valid_json = parsed is not None
    expected_action = json.loads(row["messages"][-1]["content"])["action"]
    full_schema = (
        valid_json
        and parsed.get("action") in ("clarify", "recommend", "answer_policy", "no_match")
        and isinstance(parsed.get("message"), str)
        and isinstance(parsed.get("quick_replies"), list)
        and isinstance(parsed.get("recommendations"), list)
    )
    action_ok = valid_json and parsed.get("action") == expected_action
    allowed = set(row.get("allowed_ids", []))
    recs = parsed.get("recommendations", []) if valid_json and isinstance(parsed.get("recommendations"), list) else []
    rec_total = len(recs)
    rec_grounded = 0
    budget_ok = True
    bmax = row.get("budget_max")
    for rec in recs:
        pid = str(rec.get("product_id", "")).strip()
        if pid in allowed:
            rec_grounded += 1
        if bmax is not None and pid in price_by_id:
            if price_by_id[pid] > bmax:
                budget_ok = False
    return {
        "valid_json": valid_json,
        "full_schema": full_schema,
        "action_ok": action_ok,
        "got_action": parsed.get("action") if valid_json else "INVALID",
        "expected_action": expected_action,
        "rec_total": rec_total,
        "rec_grounded": rec_grounded,
        "budget_applicable": bool(bmax is not None and expected_action == "recommend"),
        "budget_ok": bool(valid_json and rec_total > 0 and budget_ok and rec_grounded == rec_total),
        "parsed": parsed,
    }


def run_batched_eval(model, tokenizer, eval_rows, price_by_id, label: str, batch_size: int = 8, max_new_tokens: int = 480):
    tokenizer.padding_side = "left"
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    prompts = [
        format_chatml(r["messages"][:-1], add_generation_prompt=True)
        for r in eval_rows
    ]

    case_results = []
    t_start = time.time()
    for i in range(0, len(prompts), batch_size):
        batch_prompts = prompts[i : i + batch_size]
        batch_rows = eval_rows[i : i + batch_size]
        inputs = tokenizer(
            batch_prompts,
            return_tensors="pt",
            padding=True,
            truncation=True,
            max_length=2560,
        ).to("cuda")
        input_len = inputs["input_ids"].shape[1]

        t0 = time.time()
        with torch.no_grad():
            outputs = model.generate(
                **inputs,
                max_new_tokens=max_new_tokens,
                do_sample=False,
                use_cache=True,
                pad_token_id=tokenizer.pad_token_id,
                eos_token_id=[tokenizer.eos_token_id, tokenizer.convert_tokens_to_ids("<|im_end|>")],
            )
        batch_ms = (time.time() - t0) * 1000.0 / len(batch_prompts)

        for j, row in enumerate(batch_rows):
            gen_ids = outputs[j, input_len:]
            raw_text = tokenizer.decode(gen_ids, skip_special_tokens=True).strip()
            sc = score_prediction(raw_text, row, price_by_id)
            case_results.append({
                "id": row["id"],
                "category": row["category"],
                "query": row["query"],
                "budget_max": row.get("budget_max"),
                "expected_action": sc["expected_action"],
                "expected_message": row.get("expected_message", ""),
                "got_action": sc["got_action"],
                "valid_json": sc["valid_json"],
                "full_schema": sc["full_schema"],
                "action_ok": sc["action_ok"],
                "rec_total": sc["rec_total"],
                "rec_grounded": sc["rec_grounded"],
                "budget_applicable": sc["budget_applicable"],
                "budget_ok": sc["budget_ok"],
                "latency_ms": round(batch_ms),
                "raw_output": raw_text[:2500],
                "parsed": sc["parsed"],
            })
        if (i // batch_size) % 3 == 0 or i + batch_size >= len(prompts):
            print(f"    [{label}] evaluated {min(i + batch_size, len(prompts))}/{len(prompts)}")

    n = len(case_results)
    tot_recs = sum(c["rec_total"] for c in case_results)
    tot_grounded = sum(c["rec_grounded"] for c in case_results)
    b_app = [c for c in case_results if c["budget_applicable"]]
    b_ok = sum(1 for c in b_app if c["budget_ok"])
    summary = {
        "label": label,
        "cases": n,
        "valid_json_pct": round(100.0 * sum(1 for c in case_results if c["valid_json"]) / n, 1),
        "full_schema_pct": round(100.0 * sum(1 for c in case_results if c["full_schema"]) / n, 1),
        "action_accuracy_pct": round(100.0 * sum(1 for c in case_results if c["action_ok"]) / n, 1),
        "id_grounding_pct": round(100.0 * tot_grounded / tot_recs, 1) if tot_recs else 100.0,
        "grounded_recs": f"{tot_grounded}/{tot_recs}",
        "budget_compliance_pct": round(100.0 * b_ok / len(b_app), 1) if b_app else 100.0,
        "avg_latency_ms": round(sum(c["latency_ms"] for c in case_results) / n),
        "wall_seconds": round(time.time() - t_start, 1),
    }
    return summary, case_results


def train_and_eval_store(slug: str, args):
    print(f"\n====================================================")
    print(f"  STORE: {slug} | epochs={args.epochs} | lora_r={args.lora_r}")
    print(f"====================================================")
    t0 = time.time()

    train_path = TRAIN_ROOT / slug / "train.jsonl"
    eval_path = TRAIN_ROOT / slug / "eval.jsonl"
    offers_path = DATA_ROOT / slug / "offers.json"
    lora_dir = TRAIN_ROOT / slug / "lora_v1"
    lora_dir.mkdir(parents=True, exist_ok=True)

    train_rows = [json.loads(l) for l in train_path.read_text(encoding="utf-8").splitlines() if l.strip()]
    eval_rows = [json.loads(l) for l in eval_path.read_text(encoding="utf-8").splitlines() if l.strip()]
    offers = json.loads(offers_path.read_text(encoding="utf-8"))
    price_by_id = {str(o["product_id"]): float(o["price_min"]) for o in offers}

    if args.max_train > 0:
        train_rows = train_rows[: args.max_train]
    if args.max_eval > 0:
        eval_rows = eval_rows[: args.max_eval]

    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name=BASE_MODEL,
        max_seq_length=args.max_seq_len,
        dtype=torch.bfloat16,
        load_in_4bit=False,
    )

    # 1. Baseline eval (untuned base model) — cache to avoid recomputing on reruns
    base_cache_path = TRAIN_ROOT / slug / "base_eval_cache.json"
    if base_cache_path.exists():
        cached = json.loads(base_cache_path.read_text(encoding="utf-8"))
        base_summary, base_cases = cached["summary"], cached["cases"]
        print(f"  Reused cached BASE eval for {slug}: {json.dumps(base_summary)}")
    else:
        FastLanguageModel.for_inference(model)
        print(f"  Evaluating untuned BASE on {len(eval_rows)} held-out {slug} cases...")
        base_summary, base_cases = run_batched_eval(
            model, tokenizer, eval_rows, price_by_id, f"{slug}-base", batch_size=args.eval_batch_size
        )
        base_cache_path.write_text(json.dumps({"summary": base_summary, "cases": base_cases}), encoding="utf-8")
        print(f"  BASE SUMMARY: {json.dumps(base_summary)}")

    # Free KV-cache memory before switching to LoRA training
    gc.collect()
    torch.cuda.empty_cache()

    # 2. Switch back to training & attach fresh LoRA adapter
    FastLanguageModel.for_training(model)
    model = FastLanguageModel.get_peft_model(
        model,
        r=args.lora_r,
        lora_alpha=args.lora_r * 2,
        lora_dropout=0,
        bias="none",
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
        use_gradient_checkpointing="unsloth",
        random_state=42,
    )

    rendered = [
        {"text": format_chatml(r["messages"], add_generation_prompt=False)}
        for r in train_rows
    ]
    ds = Dataset.from_list(rendered)

    trainer = SFTTrainer(
        model=model,
        tokenizer=tokenizer,
        train_dataset=ds,
        args=SFTConfig(
            output_dir=str(TRAIN_ROOT / slug / "checkpoints"),
            dataset_text_field="text",
            max_length=args.max_seq_len,
            dataset_num_proc=1,
            dataloader_num_workers=0,
            per_device_train_batch_size=args.train_batch_size,
            gradient_accumulation_steps=args.grad_accum,
            num_train_epochs=args.epochs,
            learning_rate=args.lr,
            warmup_ratio=0.05,
            lr_scheduler_type="cosine",
            bf16=True,
            fp16=False,
            optim="adamw_8bit",
            weight_decay=0.01,
            logging_steps=10,
            save_strategy="no",
            report_to="none",
            seed=42,
        ),
    )
    trainer = train_on_responses_only(
        trainer,
        instruction_part="<|im_start|>user\n",
        response_part="<|im_start|>assistant\n",
    )

    print(f"  Training {slug}-v1 LoRA on {len(train_rows)} examples...")
    train_stats = trainer.train()
    train_loss = float(train_stats.training_loss)
    peak_vram_gb = round(torch.cuda.max_memory_reserved() / 1e9, 2)
    train_secs = round(time.time() - t0, 1)

    model.save_pretrained(str(lora_dir))
    tokenizer.save_pretrained(str(lora_dir))
    print(f"  Saved LoRA adapter -> {lora_dir} (loss={train_loss:.4f}, peak={peak_vram_gb} GB)")

    # 3. Evaluate fine-tuned adapter on exact same 100 held-out eval cases
    FastLanguageModel.for_inference(model)
    print(f"  Evaluating fine-tuned {slug}-v1 on {len(eval_rows)} held-out cases...")
    ft_summary, ft_cases = run_batched_eval(
        model, tokenizer, eval_rows, price_by_id, f"{slug}-v1", batch_size=args.eval_batch_size
    )
    print(f"  {slug}-v1 SUMMARY: {json.dumps(ft_summary)}")

    # Pair side-by-side cases for the Studio UI
    paired_cases = []
    for bc, fc in zip(base_cases, ft_cases):
        paired_cases.append({
            "id": bc["id"],
            "category": bc["category"],
            "query": bc["query"],
            "budget_max": bc["budget_max"],
            "expected_action": bc["expected_action"],
            "expected_message": bc["expected_message"],
            "base": {
                "action": bc["got_action"],
                "valid_json": bc["valid_json"],
                "full_schema": bc["full_schema"],
                "action_ok": bc["action_ok"],
                "grounded": f"{bc['rec_grounded']}/{bc['rec_total']}",
                "budget_ok": bc["budget_ok"],
                "raw_output": bc["raw_output"],
                "parsed_message": (bc["parsed"] or {}).get("message", bc["raw_output"][:300]),
            },
            "candidate": {
                "action": fc["got_action"],
                "valid_json": fc["valid_json"],
                "full_schema": fc["full_schema"],
                "action_ok": fc["action_ok"],
                "grounded": f"{fc['rec_grounded']}/{fc['rec_total']}",
                "budget_ok": fc["budget_ok"],
                "raw_output": fc["raw_output"],
                "parsed_message": (fc["parsed"] or {}).get("message", fc["raw_output"][:300]),
            },
            "judge": None,
        })

    report = {
        "store": slug,
        "base_model": BASE_MODEL,
        "candidate_model": f"{slug}-v1",
        "trained_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "training": {
            "train_examples": len(train_rows),
            "epochs": args.epochs,
            "lora_r": args.lora_r,
            "lr": args.lr,
            "final_loss": round(train_loss, 4),
            "peak_vram_gb": peak_vram_gb,
            "train_seconds": train_secs,
        },
        "base_metrics": base_summary,
        "candidate_metrics": ft_summary,
        "judge_summary": None,
        "cases": paired_cases,
    }
    out_report = DATA_ROOT / slug / "eval_report.json"
    out_report.write_text(json.dumps(report, indent=2), encoding="utf-8")
    (TRAIN_ROOT / slug / "train_summary.json").write_text(json.dumps(report["training"], indent=2), encoding="utf-8")
    print(f"  Wrote {out_report}")

    # Free GPU cleanly before next store
    del trainer, model, tokenizer
    gc.collect()
    torch.cuda.empty_cache()
    torch.cuda.reset_peak_memory_stats()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--stores", nargs="*", default=STORES)
    parser.add_argument("--epochs", type=int, default=2)
    parser.add_argument("--lora-r", type=int, default=16)
    parser.add_argument("--lr", type=float, default=2e-4)
    parser.add_argument("--max-seq-len", type=int, default=2560)
    parser.add_argument("--train-batch-size", type=int, default=4)
    parser.add_argument("--grad-accum", type=int, default=4)
    parser.add_argument("--eval-batch-size", type=int, default=8)
    parser.add_argument("--max-train", type=int, default=0)
    parser.add_argument("--max-eval", type=int, default=0)
    args = parser.parse_args()

    print(f"GPU: {torch.cuda.get_device_name(0)} | CUDA: {torch.version.cuda} | Stores: {args.stores}")
    for slug in args.stores:
        train_and_eval_store(slug, args)
    print("\nALL STORES TRAINED & EVALUATED!")


if __name__ == "__main__":
    main()

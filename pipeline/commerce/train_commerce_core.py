"""Train Commerce-Core v1 (SFT-ONLY plastic base) for Gemma 4 E4B on RTX 5090.
- Native Gemma 4 tool calling + multimodal vision support.
- Exact assistant-only label masking:
    * Unmask assistant tokens inside <|turn>model\n ... <turn|>
    * Inside model turn, keep <|tool_response> (ID 50) unmasked as stop target,
      mask tokens (50+1 .. 51 inclusive) so the model NEVER learns to fake tool results,
      then resume unmasking after <tool_response|> (ID 51).
    * Mask pad tokens and image soft tokens.
- NO DPO (keeps core plastic for Phase 3 adapters).
- Logs train/val loss + mean token entropy on val set.
- Merges LoRA into standalone 16-bit weights at <out-dir>/merged (unless --skip-merge).

Usage:
  python pipeline/commerce/train_commerce_core.py \
    --model unsloth/gemma-4-E4B-it \
    --data train/commerce/data/sft_commerce_core.jsonl \
    --out-dir train/commerce/core_v1 \
    --epochs 1.5 --lora-r 32
"""

import unsloth  # MUST be imported first
import argparse
import gc
import json
import math
import os
import random
import time
from pathlib import Path

import torch
import torch.nn.functional as F
from PIL import Image
from transformers import TrainerCallback
from trl import SFTConfig, SFTTrainer
from unsloth import FastVisionModel


def to_openai_tools(decls):
    out = []
    for d in decls or []:
        if "function" in d:
            out.append(d)
        else:
            out.append({
                "type": "function",
                "function": {
                    "name": d.get("name", ""),
                    "description": d.get("description", ""),
                    "parameters": d.get("parameters", {"type": "object", "properties": {}}),
                },
            })
    return out


def to_gemma_conv(row: dict, root: Path):
    conv = []
    images = []
    img_rel = row.get("image_path")
    loaded_img = None
    if img_rel:
        p = Path(img_rel) if os.path.isabs(img_rel) else (root / img_rel)
        if p.exists():
            im = Image.open(p).convert("RGB")
            im.thumbnail((768, 768), Image.Resampling.LANCZOS)
            loaded_img = im
            images.append(im)

    # Attach image to the LAST user turn (the active turn when photo was attached)
    user_indices = [i for i, m in enumerate(row["messages"]) if m.get("role") == "user"]
    img_target_idx = user_indices[-1] if (loaded_img is not None and user_indices) else -1

    for idx, m in enumerate(row["messages"]):
        role = m.get("role")
        content = m.get("content", "")
        if role == "system":
            conv.append({"role": "system", "content": content if isinstance(content, str) else ""})
        elif role == "user":
            txt = content if isinstance(content, str) else " ".join(p.get("text", "") for p in content if p.get("type") == "text")
            if idx == img_target_idx:
                conv.append({"role": "user", "content": [{"type": "image", "image": loaded_img}, {"type": "text", "text": txt}]})
            else:
                conv.append({"role": "user", "content": [{"type": "text", "text": txt}]})
        elif role == "assistant":
            msg = {"role": "assistant", "content": content if isinstance(content, str) else ""}
            tcs = []
            for tc in m.get("tool_calls") or []:
                args = tc.get("arguments", {})
                if isinstance(args, str):
                    try:
                        args = json.loads(args)
                    except Exception:
                        args = {}
                tcs.append({
                    "id": tc.get("id") or "c0",
                    "type": "function",
                    "function": {"name": tc.get("name", ""), "arguments": args},
                })
            if tcs:
                msg["tool_calls"] = tcs
            conv.append(msg)
        elif role == "tool":
            tmsg = {
                "role": "tool",
                "tool_call_id": m.get("tool_call_id") or "c0",
                "content": content if isinstance(content, str) else json.dumps(content),
            }
            if m.get("name"):
                tmsg["name"] = m["name"]
            conv.append(tmsg)
    return conv, images


def find_subseq(haystack, needle, start=0):
    n = len(needle)
    limit = len(haystack) - n
    for i in range(start, limit + 1):
        if haystack[i : i + n] == needle:
            return i
    return -1


def build_labels_for_ids(ids, tok, image_token_ids):
    """Exact Gemma 4 assistant-only label masking with tool_response span masking."""
    turn_open = tok.encode("<|turn>model\n", add_special_tokens=False)
    turn_close = tok.convert_tokens_to_ids("<turn|>")
    tr_open = tok.convert_tokens_to_ids("<|tool_response>")
    tr_close = tok.convert_tokens_to_ids("<tool_response|>")
    pad_id = tok.pad_token_id

    labels = [-100] * len(ids)
    pos = 0
    while True:
        idx = find_subseq(ids, turn_open, pos)
        if idx == -1:
            break
        cur = idx + len(turn_open)
        in_tool_resp = False
        while cur < len(ids):
            t = ids[cur]
            if t == tr_open and not in_tool_resp:
                # Keep <|tool_response> unmasked as the stop target after <tool_call|>
                labels[cur] = t
                in_tool_resp = True
                cur += 1
                continue
            if in_tool_resp:
                if t == tr_close:
                    in_tool_resp = False
                cur += 1
                continue
            if pad_id is not None and t == pad_id:
                cur += 1
                continue
            if t in image_token_ids:
                cur += 1
                continue
            labels[cur] = t
            if t == turn_close:
                cur += 1
                break
            cur += 1
        pos = cur
    return labels


class GemmaToolVisionCollator:
    def __init__(self, processor, root: Path, max_seq_len: int):
        self.processor = processor
        self.tok = processor.tokenizer
        self.root = root
        self.max_seq_len = max_seq_len
        self.image_token_ids = set()
        for tname in ["<|image>", "<image|>", "<|image|>"]:
            tid = self.tok.convert_tokens_to_ids(tname)
            if isinstance(tid, int) and tid >= 0:
                self.image_token_ids.add(tid)
        img_id = getattr(processor, "image_token_id", None)
        if isinstance(img_id, int) and img_id >= 0:
            self.image_token_ids.add(img_id)
        img_id2 = getattr(self.tok, "image_token_id", None)
        if isinstance(img_id2, int) and img_id2 >= 0:
            self.image_token_ids.add(img_id2)

    def encode_one(self, row: dict):
        conv, images = to_gemma_conv(row, self.root)
        tools = to_openai_tools(row.get("tools") or [])
        kwargs = {"tokenize": False, "add_generation_prompt": False, "enable_thinking": False}
        if tools:
            kwargs["tools"] = tools
        rendered = self.processor.apply_chat_template(conv, **kwargs)
        proc_kwargs = {
            "text": [rendered],
            "return_tensors": "pt",
            "add_special_tokens": False,
            "truncation": False,
        }
        if images:
            proc_kwargs["images"] = images
        batch = self.processor(**proc_kwargs)
        ids = batch["input_ids"][0].tolist()
        labels = build_labels_for_ids(ids, self.tok, self.image_token_ids)
        batch["labels"] = torch.tensor([labels], dtype=torch.long)
        return batch, rendered

    def __call__(self, features):
        # per_device_train_batch_size=1 avoids multimodal pixel_values collation mismatch
        assert len(features) == 1, f"Expected batch_size=1, got {len(features)}"
        batch, _ = self.encode_one(features[0])
        return batch


class EmptyCacheCallback(TrainerCallback):
    def on_step_end(self, args, state, control, **kwargs):
        if state.global_step > 0 and state.global_step % 15 == 0:
            gc.collect()
            torch.cuda.empty_cache()


def compute_val_entropy(model, collator, val_rows, limit=40):
    model.eval()
    ent_sum = 0.0
    tok_count = 0
    loss_sum = 0.0
    n_ok = 0
    with torch.no_grad():
        for row in val_rows[:limit]:
            try:
                batch, _ = collator.encode_one(row)
                if (batch["labels"] != -100).sum().item() == 0:
                    continue
                batch = {k: v.to("cuda") for k, v in batch.items()}
                out = model(**batch)
                if out.loss is not None and torch.isfinite(out.loss):
                    loss_sum += float(out.loss.item())
                    n_ok += 1
                if getattr(out, "logits", None) is not None:
                    mask = batch["labels"][0, 1:] != -100
                    if mask.any():
                        sel = out.logits[0, :-1][mask].float()
                        log_p = F.log_softmax(sel, dim=-1)
                        ent = -(log_p.exp() * log_p).sum(dim=-1)
                        ent_sum += float(ent.sum().item())
                        tok_count += int(ent.numel())
            except Exception as e:
                print(f"  val_entropy skip: {type(e).__name__}: {e}", flush=True)
                continue
    return (
        round(loss_sum / max(1, n_ok), 4),
        round(ent_sum / max(1, tok_count), 4),
        n_ok,
    )


def verify_collator(collator, rows):
    print("=== COLLATOR MASKING UNIT TEST ===", flush=True)
    samples = []
    t_row = next((r for r in rows if r.get("tool_calls_count", 0) > 0 and not r.get("image_path")), None)
    v_row = next((r for r in rows if r.get("image_path")), None)
    rep_row = next((r for r in rows if r.get("category") in ("replay", "replay_tool")), None)
    for tag, r in [("tool_text", t_row), ("multimodal", v_row), ("replay", rep_row)]:
        if r is not None:
            samples.append((tag, r))
    if not samples:
        samples = [("first", rows[0])]
    ok = True
    for tag, r in samples:
        batch, rendered = collator.encode_one(r)
        ids = batch["input_ids"][0].tolist()
        labs = batch["labels"][0].tolist()
        unmasked_ids = [t for t in labs if t != -100]
        # Build decoded spans
        spans = []
        cur = []
        for l in labs:
            if l != -100:
                cur.append(l)
            elif cur:
                spans.append(collator.tok.decode(cur, skip_special_tokens=False))
                cur = []
        if cur:
            spans.append(collator.tok.decode(cur, skip_special_tokens=False))
        bad_leak = any("<|tool>declaration:" in s or "<tool_response|>" in s or "<|turn>system" in s or "<|turn>user" in s for s in spans)
        bad_tr_body = any('"ok":true' in s or '"ok": true' in s for s in spans)
        print(f"  [{tag}] seq={len(ids)} unmasked={len(unmasked_ids)} spans={len(spans)} bad_leak={bad_leak} bad_tr_body={bad_tr_body}", flush=True)
        for si, sp in enumerate(spans[:4]):
            print(f"    span[{si}]: {repr(sp[:120])}", flush=True)
        if len(unmasked_ids) == 0 or bad_leak or bad_tr_body:
            ok = False
    if not ok:
        raise RuntimeError("COLLATOR MASKING UNIT TEST FAILED!")
    print("=== COLLATOR UNIT TEST PASSED ===", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default="unsloth/gemma-4-E4B-it")
    ap.add_argument("--data", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--lora-r", type=int, default=32)
    ap.add_argument("--lr", type=float, default=1.2e-4)
    ap.add_argument("--epochs", type=float, default=1.5)
    ap.add_argument("--max-seq-len", type=int, default=6144)
    ap.add_argument("--grad-accum", type=int, default=8)
    ap.add_argument("--max-steps", type=int, default=0)
    ap.add_argument("--verify-only", action="store_true")
    ap.add_argument("--skip-merge", action="store_true")
    ap.add_argument("--seed", type=int, default=42)
    args = ap.parse_args()

    random.seed(args.seed)
    root = Path(__file__).resolve().parents[2]
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    rows = [json.loads(line) for line in Path(args.data).read_text(encoding="utf-8").splitlines() if line.strip()]
    print(f"Loaded {len(rows)} rows from {args.data}", flush=True)

    if args.verify_only:
        from transformers import AutoProcessor
        processor = AutoProcessor.from_pretrained(args.model)
        collator = GemmaToolVisionCollator(processor, root, args.max_seq_len)
        verify_collator(collator, rows)
        return

    print(f"=== Loading {args.model} (4bit=True, max_seq={args.max_seq_len}) ===", flush=True)
    model, processor = FastVisionModel.from_pretrained(args.model, load_in_4bit=True, max_seq_length=args.max_seq_len)
    collator = GemmaToolVisionCollator(processor, root, args.max_seq_len)
    verify_collator(collator, rows)

    # Pre-filter rows that exceed max_seq_len so NO row is ever truncated (preserves image tokens & final JSON)
    kept_rows = []
    skipped_long = 0
    for r in rows:
        conv, imgs = to_gemma_conv(r, root)
        tools = to_openai_tools(r.get("tools") or [])
        kw = {"tokenize": False, "add_generation_prompt": False, "enable_thinking": False}
        if tools:
            kw["tools"] = tools
        txt = processor.apply_chat_template(conv, **kw)
        n_tok = len(processor.tokenizer.encode(txt, add_special_tokens=False)) + (300 if imgs else 0)
        if n_tok <= args.max_seq_len:
            kept_rows.append(r)
        else:
            skipped_long += 1
    print(f"Length filter (<={args.max_seq_len}): kept={len(kept_rows)}/{len(rows)} (dropped {skipped_long} over-length)", flush=True)
    rows = kept_rows

    random.shuffle(rows)
    n_val = max(12, int(len(rows) * 0.05)) if args.max_steps == 0 else 4
    val_rows = rows[:n_val]
    train_rows = rows[n_val:] if args.max_steps == 0 else rows[: max(16, args.max_steps * 2)]

    FastVisionModel.for_training(model)
    model = FastVisionModel.get_peft_model(
        model,
        finetune_vision_layers=False,
        finetune_language_layers=True,
        finetune_attention_modules=True,
        finetune_mlp_modules=True,
        r=args.lora_r,
        lora_alpha=args.lora_r * 2,
        lora_dropout=0,
        bias="none",
        use_gradient_checkpointing="unsloth",
        random_state=args.seed,
    )

    lora_dir = out_dir / "lora_sft"
    ckpt_dir = out_dir / "checkpoints"
    cfg = SFTConfig(
        output_dir=str(ckpt_dir),
        per_device_train_batch_size=1,
        gradient_accumulation_steps=args.grad_accum if args.max_steps == 0 else 2,
        num_train_epochs=args.epochs,
        max_steps=args.max_steps if args.max_steps > 0 else -1,
        learning_rate=args.lr,
        warmup_ratio=0.06,
        lr_scheduler_type="cosine",
        bf16=True,
        fp16=False,
        optim="adamw_8bit",
        weight_decay=0.01,
        logging_steps=10 if args.max_steps == 0 else 1,
        save_strategy="no",
        dataloader_num_workers=0,
        remove_unused_columns=False,
        dataset_text_field="",
        dataset_kwargs={"skip_prepare_dataset": True},
        max_length=args.max_seq_len,
        report_to="none",
        seed=args.seed,
    )

    t0 = time.time()
    trainer = SFTTrainer(
        model=model,
        processing_class=processor,
        data_collator=collator,
        train_dataset=train_rows,
        callbacks=[EmptyCacheCallback()],
        args=cfg,
    )
    stats = trainer.train()
    train_loss = float(stats.training_loss)
    secs = round(time.time() - t0, 1)
    peak_vram = round(torch.cuda.max_memory_reserved() / 1e9, 2)
    print(f"SFT DONE: loss={train_loss:.4f} | secs={secs} | peak_vram={peak_vram} GB", flush=True)
    if not torch.isfinite(torch.tensor(train_loss)) or train_loss <= 0:
        raise RuntimeError(f"Invalid train_loss={train_loss}")

    val_loss, val_ent, val_n = compute_val_entropy(model, collator, val_rows, limit=40 if args.max_steps == 0 else 4)
    print(f"VAL: loss={val_loss} | mean_token_entropy={val_ent} | n={val_n}", flush=True)

    lora_dir.mkdir(parents=True, exist_ok=True)
    model.save_pretrained(str(lora_dir))
    processor.save_pretrained(str(lora_dir))
    print(f"Saved LoRA -> {lora_dir}", flush=True)

    summary = {
        "model": args.model,
        "lora_r": args.lora_r,
        "epochs": args.epochs,
        "lr": args.lr,
        "train_rows": len(train_rows),
        "val_rows": len(val_rows),
        "train_loss": round(train_loss, 4),
        "val_loss": val_loss,
        "val_mean_token_entropy": val_ent,
        "secs": secs,
        "peak_vram_gb": peak_vram,
        "lora_dir": str(lora_dir),
        "merged_dir": None,
        "trained_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }

    if not args.skip_merge:
        merged_dir = out_dir / "merged"
        merged_dir.mkdir(parents=True, exist_ok=True)
        print(f"Merging LoRA into standalone 16-bit weights -> {merged_dir} ...", flush=True)
        tm = time.time()
        model.save_pretrained_merged(str(merged_dir), processor, save_method="merged_16bit")
        summary["merged_dir"] = str(merged_dir)
        summary["merge_secs"] = round(time.time() - tm, 1)
        print(f"MERGED DONE in {summary['merge_secs']}s -> {merged_dir}", flush=True)

    (out_dir / "train_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(f"SAVED FINAL SUMMARY: {json.dumps(summary)}", flush=True)


if __name__ == "__main__":
    main()

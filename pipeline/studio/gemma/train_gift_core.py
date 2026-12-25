"""Train Gift-Core (Stage 1 multimodal SFT + tailored DPO) for Gemma 4 12B or E4B
locally on RTX 5090 using Unsloth 2026.12 + TRL 1.20.

Example:
  python pipeline/studio/gemma/train_gift_core.py \
    --model unsloth/gemma-4-12b-it \
    --sft-files train/gemma/data/sft_shared.jsonl,train/gemma/data/sft_12b_booster.jsonl \
    --dpo-file train/gemma/data/dpo_12b.jsonl \
    --out-dir train/gemma/gift_core_12b \
    --sft-epochs 2 --dpo-epochs 1
"""

import unsloth  # MUST be imported first
import argparse
import gc
import json
import os
import time
from pathlib import Path

import torch
from datasets import Dataset
from PIL import Image
from transformers import TrainerCallback
from trl import DPOConfig, DPOTrainer, SFTConfig, SFTTrainer
from unsloth import FastVisionModel, PatchDPOTrainer
from unsloth.trainer import UnslothVisionDataCollator


class EmptyCacheCallback(TrainerCallback):
    def on_step_end(self, args, state, control, **kwargs):
        if state.global_step > 0 and state.global_step % 15 == 0:
            gc.collect()
            torch.cuda.empty_cache()


def load_jsonl(path_str: str):
    p = Path(path_str)
    return [json.loads(line) for line in p.read_text(encoding="utf-8").splitlines() if line.strip()]


def detect_response_part(processor) -> str:
    dummy = [
        {"role": "system", "content": [{"type": "text", "text": "SYS"}]},
        {"role": "user", "content": [{"type": "text", "text": "PING"}]},
        {"role": "assistant", "content": [{"type": "text", "text": '{"ok":1}'}]},
    ]
    rendered = processor.apply_chat_template(
        dummy, tokenize=False, add_generation_prompt=False, enable_thinking=False
    )
    marker = "<|turn>model\n"
    if marker in rendered:
        end_idx = rendered.find('{"ok":1}')
        if end_idx != -1:
            return rendered[rendered.find(marker) : end_idx]
        return marker
    return marker


def to_vision_messages(row: dict, root: Path):
    """Convert a JSONL row {system, user, assistant, image_path?} into Unsloth vision chat format."""
    msgs = []
    if row.get("system"):
        msgs.append({"role": "system", "content": [{"type": "text", "text": row["system"]}]})
    user_parts = []
    img_rel = row.get("image_path")
    if img_rel:
        img_path = Path(img_rel) if os.path.isabs(img_rel) else (root / img_rel)
        if not img_path.exists():
            raise FileNotFoundError(f"Missing training image: {img_path}")
        im = Image.open(img_path).convert("RGB")
        # Resize to max side 768 to keep VRAM/speed crisp while preserving blur/color cues
        im.thumbnail((768, 768), Image.Resampling.LANCZOS)
        user_parts.append({"type": "image", "image": im})
    user_parts.append({"type": "text", "text": row["user"]})
    msgs.append({"role": "user", "content": user_parts})
    msgs.append({"role": "assistant", "content": [{"type": "text", "text": row["assistant"]}]})
    return {"messages": msgs}


def render_dpo_text(processor, system: str, user: str, has_image: bool = False):
    conv = []
    if system:
        conv.append({"role": "system", "content": [{"type": "text", "text": system}]})
    u_text = (f"[Shopper attached a photo — see visual description in context]\n{user}") if has_image else user
    conv.append({"role": "user", "content": [{"type": "text", "text": u_text}]})
    return processor.apply_chat_template(
        conv, tokenize=False, add_generation_prompt=True, enable_thinking=False
    )


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--model", required=True)
    p.add_argument("--sft-files", required=True, help="Comma-separated JSONL paths")
    p.add_argument("--dpo-file", default="")
    p.add_argument("--out-dir", required=True)
    p.add_argument("--lora-r", type=int, default=32)
    p.add_argument("--lr-sft", type=float, default=1.5e-4)
    p.add_argument("--lr-dpo", type=float, default=5e-6)
    p.add_argument("--sft-epochs", type=float, default=2.0)
    p.add_argument("--dpo-epochs", type=float, default=1.0)
    p.add_argument("--max-seq-len", type=int, default=4096)
    p.add_argument("--max-steps", type=int, default=0, help="If >0, run smoke test capped at N steps for SFT & DPO")
    p.add_argument("--skip-dpo", action="store_true")
    p.add_argument("--seed", type=int, default=42)
    args = p.parse_args()

    root = Path(__file__).resolve().parents[3]
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    sft_dir = out_dir / "lora_sft"
    final_dir = out_dir / "lora_final"
    ckpt_dir = out_dir / "checkpoints"

    print(f"=== Loading {args.model} (4bit=True, max_seq={args.max_seq_len}) ===", flush=True)
    model, processor = FastVisionModel.from_pretrained(
        args.model,
        load_in_4bit=True,
        max_seq_length=args.max_seq_len,
    )
    resp_part = detect_response_part(processor)
    print(f"Detected response_part: {repr(resp_part)}", flush=True)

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

    # ---------------- STAGE 1A: MULTIMODAL SFT ----------------
    sft_rows = []
    for f in [x.strip() for x in args.sft_files.split(",") if x.strip()]:
        loaded = load_jsonl(f)
        print(f"  SFT loaded {len(loaded)} rows from {f}", flush=True)
        sft_rows.extend(loaded)

    if args.max_steps > 0:
        # Keep a mix of text + vision rows for smoke test
        vis_rows = [r for r in sft_rows if r.get("image_path")][:4]
        txt_rows = [r for r in sft_rows if not r.get("image_path")][:8]
        sft_rows = vis_rows + txt_rows

    print(f"Converting {len(sft_rows)} SFT rows ({sum(1 for r in sft_rows if r.get('image_path'))} multimodal)...", flush=True)
    # Build Python list (not HF Dataset arrow) because PIL Image objects stay clean in list/custom indexing
    converted_sft = [to_vision_messages(r, root) for r in sft_rows]

    collator = UnslothVisionDataCollator(
        model,
        processor,
        max_seq_length=args.max_seq_len,
        resize="max",
        train_on_responses_only=True,
        instruction_part="<|turn>user\n",
        response_part=resp_part,
        chat_template_kwargs={"enable_thinking": False},
    )

    sft_cfg = SFTConfig(
        output_dir=str(ckpt_dir / "sft"),
        per_device_train_batch_size=1,
        gradient_accumulation_steps=8 if args.max_steps == 0 else 2,
        num_train_epochs=args.sft_epochs,
        max_steps=args.max_steps if args.max_steps > 0 else -1,
        learning_rate=args.lr_sft,
        warmup_ratio=0.06,
        lr_scheduler_type="cosine",
        bf16=True,
        fp16=False,
        optim="adamw_8bit",
        weight_decay=0.01,
        logging_steps=5 if args.max_steps == 0 else 1,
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
    sft_trainer = SFTTrainer(
        model=model,
        processing_class=processor,
        data_collator=collator,
        train_dataset=converted_sft,
        callbacks=[EmptyCacheCallback()],
        args=sft_cfg,
    )
    sft_stats = sft_trainer.train()
    sft_loss = float(sft_stats.training_loss)
    sft_secs = round(time.time() - t0, 1)
    sft_vram = round(torch.cuda.max_memory_reserved() / 1e9, 2)
    print(f"SFT DONE: loss={sft_loss:.4f} | secs={sft_secs} | peak_vram={sft_vram} GB", flush=True)

    sft_dir.mkdir(parents=True, exist_ok=True)
    model.save_pretrained(str(sft_dir))
    processor.save_pretrained(str(sft_dir))
    print(f"Saved SFT checkpoint -> {sft_dir}", flush=True)

    # Check finite loss
    if not torch.isfinite(torch.tensor(sft_loss)) or sft_loss <= 0.0:
        raise RuntimeError(f"Invalid SFT loss: {sft_loss}")

    del sft_trainer, converted_sft, collator
    gc.collect()
    torch.cuda.empty_cache()

    summary = {
        "model": args.model,
        "lora_r": args.lora_r,
        "sft_rows": len(sft_rows),
        "sft_multimodal": sum(1 for r in sft_rows if r.get("image_path")),
        "sft_loss": round(sft_loss, 4),
        "sft_secs": sft_secs,
        "sft_peak_vram_gb": sft_vram,
        "response_part": resp_part,
    }

    # ---------------- STAGE 1B: TAILORED DPO ----------------
    if not args.skip_dpo and args.dpo_file and Path(args.dpo_file).exists():
        dpo_raw = load_jsonl(args.dpo_file)
        if args.max_steps > 0:
            dpo_raw = dpo_raw[:8]
        # Filter to text-only prompt formatting so TRL 1.20 DPOTrainer stays fast & rock-solid
        eos_turn = "<turn|>\n"
        dpo_items = []
        for r in dpo_raw:
            prompt_str = render_dpo_text(processor, r.get("system", ""), r["user"], has_image=bool(r.get("image_note")))
            chosen = r["chosen"].strip()
            rejected = r["rejected"].strip()
            if not chosen.endswith("<turn|>"):
                chosen = chosen + eos_turn
            if not rejected.endswith("<turn|>"):
                rejected = rejected + eos_turn
            dpo_items.append({"prompt": prompt_str, "chosen": chosen, "rejected": rejected})

        print(f"=== Running DPO on {len(dpo_items)} tailored preference pairs ===", flush=True)
        PatchDPOTrainer()
        dpo_ds = Dataset.from_list(dpo_items)
        # Ensure tokenizer has pad token
        tok = processor.tokenizer
        if tok.pad_token is None:
            tok.pad_token = tok.eos_token

        dpo_cfg = DPOConfig(
            output_dir=str(ckpt_dir / "dpo"),
            beta=0.1,
            max_length=args.max_seq_len,
            per_device_train_batch_size=1,
            gradient_accumulation_steps=8 if args.max_steps == 0 else 2,
            num_train_epochs=args.dpo_epochs,
            max_steps=args.max_steps if args.max_steps > 0 else -1,
            learning_rate=args.lr_dpo,
            warmup_ratio=0.1,
            lr_scheduler_type="cosine",
            bf16=True,
            fp16=False,
            optim="adamw_8bit",
            logging_steps=5 if args.max_steps == 0 else 1,
            save_strategy="no",
            dataset_num_proc=1,
            dataloader_num_workers=0,
            report_to="none",
            seed=args.seed,
        )
        t1 = time.time()
        dpo_trainer = DPOTrainer(
            model=model,
            ref_model=None,
            args=dpo_cfg,
            train_dataset=dpo_ds,
            processing_class=tok,
            callbacks=[EmptyCacheCallback()],
        )
        dpo_stats = dpo_trainer.train()
        dpo_loss = float(dpo_stats.training_loss)
        dpo_secs = round(time.time() - t1, 1)
        dpo_vram = round(torch.cuda.max_memory_reserved() / 1e9, 2)
        print(f"DPO DONE: loss={dpo_loss:.4f} | secs={dpo_secs} | peak_vram={dpo_vram} GB", flush=True)
        if not torch.isfinite(torch.tensor(dpo_loss)):
            raise RuntimeError(f"Invalid DPO loss: {dpo_loss}")

        summary.update({
            "dpo_pairs": len(dpo_items),
            "dpo_loss": round(dpo_loss, 4),
            "dpo_secs": dpo_secs,
            "dpo_peak_vram_gb": dpo_vram,
        })
        del dpo_trainer, dpo_ds
        gc.collect()
        torch.cuda.empty_cache()

    final_dir.mkdir(parents=True, exist_ok=True)
    model.save_pretrained(str(final_dir))
    processor.save_pretrained(str(final_dir))
    summary["trained_at"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    (out_dir / "train_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(f"SAVED FINAL -> {final_dir}\nSUMMARY: {json.dumps(summary)}", flush=True)


if __name__ == "__main__":
    main()

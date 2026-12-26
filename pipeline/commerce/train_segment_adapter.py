"""Train a Phase 3 segment adapter (SFT + DPO in the adapter only!) on top of merged Commerce-Core v1.

Usage:
  python pipeline/commerce/train_segment_adapter.py \
    --base-model train/commerce/core_v1/merged \
    --sft-data train/commerce/data/maker_adapter_sft.jsonl \
    --dpo-data train/commerce/data/maker_adapter_dpo.jsonl \
    --out-dir train/commerce/adapters/maker_electronics_v1 \
    --lora-r 16 --sft-epochs 1.5 --dpo-epochs 1.0
"""

import unsloth  # MUST be imported first
import argparse
import gc
import json
import random
import sys
import time
from pathlib import Path

import torch
from datasets import Dataset
from transformers import TrainerCallback
from trl import DPOConfig, DPOTrainer, SFTConfig, SFTTrainer
from unsloth import FastVisionModel, PatchDPOTrainer

sys.path.insert(0, str(Path(__file__).resolve().parent))
from train_commerce_core import GemmaToolVisionCollator, to_gemma_conv, to_openai_tools


class EmptyCacheCallback(TrainerCallback):
    def on_step_end(self, args, state, control, **kwargs):
        if state.global_step > 0 and state.global_step % 10 == 0:
            gc.collect()
            torch.cuda.empty_cache()


def render_dpo_prompt(processor, root: Path, row: dict) -> str:
    conv, _ = to_gemma_conv({"messages": row["prefix_messages"]}, root)
    tools = to_openai_tools(row.get("tools") or [])
    kw = {"tokenize": False, "add_generation_prompt": False, "enable_thinking": False}
    if tools:
        kw["tools"] = tools
    rendered = processor.apply_chat_template(conv, **kw)
    # If the prefix ends on a tool response (`<tool_response|>`), model generates the final C2 JSON right after it.
    if rendered.endswith("<turn|>\n"):
        rendered = rendered[: -len("<turn|>\n")]
    return rendered


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base-model", default="train/commerce/core_v1/merged")
    ap.add_argument("--sft-data", required=True)
    ap.add_argument("--dpo-data", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--lora-r", type=int, default=16)
    ap.add_argument("--lr-sft", type=float, default=1.0e-4)
    ap.add_argument("--lr-dpo", type=float, default=5.0e-6)
    ap.add_argument("--sft-epochs", type=float, default=1.5)
    ap.add_argument("--dpo-epochs", type=float, default=1.0)
    ap.add_argument("--max-seq-len", type=int, default=8192)
    ap.add_argument("--dpo-max-len", type=int, default=6144)
    ap.add_argument("--max-steps", type=int, default=0)
    ap.add_argument("--skip-sft", action="store_true")
    ap.add_argument("--skip-dpo", action="store_true")
    ap.add_argument("--merge", action="store_true")
    ap.add_argument("--seed", type=int, default=42)
    args = ap.parse_args()

    random.seed(args.seed)
    root = Path(__file__).resolve().parents[2]
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    sft_dir = out_dir / "lora_sft"
    final_dir = out_dir / "lora_final"
    ckpt_dir = out_dir / "checkpoints"

    sft_raw = [] if args.skip_sft else [json.loads(l) for l in Path(args.sft_data).read_text(encoding="utf-8").splitlines() if l.strip()]
    dpo_raw = [json.loads(l) for l in Path(args.dpo_data).read_text(encoding="utf-8").splitlines() if l.strip()]
    print(f"Loaded SFT={len(sft_raw)} (skip={args.skip_sft}) DPO={len(dpo_raw)}", flush=True)

    print(f"=== Loading merged core base: {args.base_model} (4bit=True) ===", flush=True)
    model, processor = FastVisionModel.from_pretrained(args.base_model, load_in_4bit=True, max_seq_length=args.max_seq_len)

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

    summary = {
        "base_model": args.base_model,
        "lora_r": args.lora_r,
        "sft_rows": 0,
        "sft_loss": None,
        "sft_secs": 0,
        "sft_peak_vram_gb": None,
        "dpo_pairs": 0,
        "dpo_loss": None,
        "dpo_secs": 0,
        "merged_dir": None,
    }

    # ---------------- STAGE 1: ADAPTER SFT ----------------
    if not args.skip_sft and sft_raw:
        collator = GemmaToolVisionCollator(processor, root, args.max_seq_len)
        sft_rows = []
        for r in sft_raw:
            conv, imgs = to_gemma_conv(r, root)
            tools = to_openai_tools(r.get("tools") or [])
            kw = {"tokenize": False, "add_generation_prompt": False, "enable_thinking": False}
            if tools:
                kw["tools"] = tools
            n_tok = len(processor.tokenizer.encode(processor.apply_chat_template(conv, **kw), add_special_tokens=False)) + (300 if imgs else 0)
            if n_tok <= args.max_seq_len:
                sft_rows.append(r)
        random.shuffle(sft_rows)
        if args.max_steps > 0:
            sft_rows = sft_rows[: max(8, args.max_steps * 2)]
        print(f"Untruncated SFT rows (<={args.max_seq_len}): {len(sft_rows)}/{len(sft_raw)}", flush=True)

        sft_cfg = SFTConfig(
            output_dir=str(ckpt_dir / "sft"),
            per_device_train_batch_size=1,
            gradient_accumulation_steps=8 if args.max_steps == 0 else 2,
            num_train_epochs=args.sft_epochs,
            max_steps=args.max_steps if args.max_steps > 0 else -1,
            learning_rate=args.lr_sft,
            warmup_ratio=0.08,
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
            train_dataset=sft_rows,
            callbacks=[EmptyCacheCallback()],
            args=sft_cfg,
        )
        sft_stats = sft_trainer.train()
        sft_loss = float(sft_stats.training_loss)
        sft_secs = round(time.time() - t0, 1)
        sft_vram = round(torch.cuda.max_memory_reserved() / 1e9, 2)
        print(f"ADAPTER SFT DONE: loss={sft_loss:.4f} | secs={sft_secs} | peak_vram={sft_vram} GB", flush=True)
        if not torch.isfinite(torch.tensor(sft_loss)) or sft_loss <= 0:
            raise RuntimeError(f"Invalid SFT loss: {sft_loss}")

        sft_dir.mkdir(parents=True, exist_ok=True)
        model.save_pretrained(str(sft_dir))
        processor.save_pretrained(str(sft_dir))
        del sft_trainer, collator
        gc.collect()
        torch.cuda.empty_cache()

        summary.update({
            "sft_rows": len(sft_rows),
            "sft_loss": round(sft_loss, 4),
            "sft_secs": sft_secs,
            "sft_peak_vram_gb": sft_vram,
        })

    # ---------------- STAGE 2: ADAPTER DPO (in adapter only!) ----------------
    if not args.skip_dpo and dpo_raw:
        tok = processor.tokenizer
        if tok.pad_token is None:
            tok.pad_token = tok.eos_token
        dpo_items = []
        eos_turn = "<turn|>\n"
        for r in dpo_raw:
            prompt_str = render_dpo_prompt(processor, root, r)
            chosen = r["chosen"].strip()
            rejected = r["rejected"].strip()
            if not chosen.endswith("<turn|>"):
                chosen += eos_turn
            if not rejected.endswith("<turn|>"):
                rejected += eos_turn
            n_ch = len(tok.encode(prompt_str + chosen, add_special_tokens=False))
            n_rj = len(tok.encode(prompt_str + rejected, add_special_tokens=False))
            if max(n_ch, n_rj) <= args.dpo_max_len:
                dpo_items.append({"prompt": prompt_str, "chosen": chosen, "rejected": rejected})
        random.shuffle(dpo_items)
        if args.max_steps > 0:
            dpo_items = dpo_items[: max(6, args.max_steps * 2)]
        print(f"=== ADAPTER DPO on {len(dpo_items)}/{len(dpo_raw)} pairs (<={args.dpo_max_len} tok) ===", flush=True)
        PatchDPOTrainer()
        dpo_cfg = DPOConfig(
            output_dir=str(ckpt_dir / "dpo"),
            beta=0.1,
            max_length=args.dpo_max_len,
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
            train_dataset=Dataset.from_list(dpo_items),
            processing_class=tok,
            callbacks=[EmptyCacheCallback()],
        )
        dpo_stats = dpo_trainer.train()
        dpo_loss = float(dpo_stats.training_loss)
        dpo_secs = round(time.time() - t1, 1)
        dpo_vram = round(torch.cuda.max_memory_reserved() / 1e9, 2)
        print(f"ADAPTER DPO DONE: loss={dpo_loss:.4f} | secs={dpo_secs} | peak_vram={dpo_vram} GB", flush=True)
        if not torch.isfinite(torch.tensor(dpo_loss)):
            raise RuntimeError(f"Invalid DPO loss: {dpo_loss}")
        summary.update({
            "dpo_pairs": len(dpo_items),
            "dpo_loss": round(dpo_loss, 4),
            "dpo_secs": dpo_secs,
            "dpo_peak_vram_gb": dpo_vram,
        })
        del dpo_trainer
        gc.collect()
        torch.cuda.empty_cache()

    final_dir.mkdir(parents=True, exist_ok=True)
    model.save_pretrained(str(final_dir))
    processor.save_pretrained(str(final_dir))
    if args.merge:
        merged_dir = out_dir / "merged"
        merged_dir.mkdir(parents=True, exist_ok=True)
        print(f"Merging adapter into standalone 16-bit weights -> {merged_dir} ...", flush=True)
        tm = time.time()
        model.save_pretrained_merged(str(merged_dir), processor, save_method="merged_16bit")
        summary["merged_dir"] = str(merged_dir)
        summary["merge_secs"] = round(time.time() - tm, 1)
        print(f"MERGED DONE in {summary['merge_secs']}s -> {merged_dir}", flush=True)
    summary["trained_at"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    (out_dir / "train_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(f"SAVED FINAL ADAPTER -> {final_dir}\nSUMMARY: {json.dumps(summary)}", flush=True)


if __name__ == "__main__":
    main()

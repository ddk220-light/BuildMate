import unsloth  # MUST be imported before transformers / trl / torch
import argparse
import gc
import json
import time
from pathlib import Path

import torch
from datasets import Dataset
from unsloth import FastLanguageModel
from unsloth.chat_templates import train_on_responses_only
from transformers import TrainerCallback
from trl import SFTConfig, SFTTrainer


class EmptyCacheCallback(TrainerCallback):
    def on_step_end(self, args, state, control, **kwargs):
        if state.global_step % 20 == 0:
            gc.collect()
            torch.cuda.empty_cache()

ROOT = Path(__file__).resolve().parents[2]
TRAIN_PATH = ROOT / "train" / "studio" / "gift" / "train.jsonl"
OUT_DIR = ROOT / "train" / "studio" / "gift" / "lora_gift_v1"
BASE_MODEL = "unsloth/Qwen3-4B-Instruct-2507"


def format_chatml(messages, add_generation_prompt: bool = False) -> str:
    parts = [f"<|im_start|>{m['role']}\n{m['content']}<|im_end|>\n" for m in messages]
    if add_generation_prompt:
        parts.append("<|im_start|>assistant\n")
    return "".join(parts)


def extract_json_object(raw: str):
    if not raw:
        return None
    s = raw.strip()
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


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--epochs", type=int, default=1)
    parser.add_argument("--lora-r", type=int, default=32)
    parser.add_argument("--lr", type=float, default=2e-4)
    parser.add_argument("--max-seq-len", type=int, default=3072)
    parser.add_argument("--train-batch-size", type=int, default=2)
    parser.add_argument("--grad-accum", type=int, default=8)
    parser.add_argument("--max-train", type=int, default=0)
    parser.add_argument("--load-in-4bit", action="store_true")
    args = parser.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    rows = [json.loads(l) for l in TRAIN_PATH.read_text(encoding="utf-8").splitlines() if l.strip()]
    if args.max_train > 0:
        rows = rows[: args.max_train]
    print(f"GPU: {torch.cuda.get_device_name(0)} | rows={len(rows)} | r={args.lora_r} | epochs={args.epochs} | max_seq={args.max_seq_len} | 4bit={args.load_in_4bit}")

    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name=BASE_MODEL,
        max_seq_length=args.max_seq_len,
        dtype=torch.bfloat16,
        load_in_4bit=args.load_in_4bit,
    )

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

    # Render clean ChatML WITHOUT Qwen3's <think>\n\n</think>\n\n injection!
    rendered = [{"text": format_chatml(r["messages"], add_generation_prompt=False)} for r in rows]
    ds = Dataset.from_list(rendered)

    trainer = SFTTrainer(
        model=model,
        tokenizer=tokenizer,
        train_dataset=ds,
        callbacks=[EmptyCacheCallback()],
        args=SFTConfig(
            output_dir=str(OUT_DIR.parent / "checkpoints"),
            dataset_text_field="text",
            max_length=args.max_seq_len,
            dataset_num_proc=1,
            dataloader_num_workers=0,
            per_device_train_batch_size=args.train_batch_size,
            gradient_accumulation_steps=args.grad_accum,
            num_train_epochs=args.epochs,
            learning_rate=args.lr,
            warmup_steps=20,
            lr_scheduler_type="cosine",
            bf16=True,
            fp16=False,
            optim="adamw_8bit",
            weight_decay=0.01,
            logging_steps=15,
            save_strategy="steps",
            save_steps=100,
            save_total_limit=2,
            report_to="none",
            seed=42,
        ),
    )
    trainer = train_on_responses_only(
        trainer,
        instruction_part="<|im_start|>user\n",
        response_part="<|im_start|>assistant\n",
    )

    t0 = time.time()
    stats = trainer.train()
    train_loss = float(stats.training_loss)
    peak_vram_gb = round(torch.cuda.max_memory_reserved() / 1e9, 2)
    train_secs = round(time.time() - t0, 1)

    model.save_pretrained(str(OUT_DIR))
    tokenizer.save_pretrained(str(OUT_DIR))
    print(f"Saved gift-skill-v1 LoRA -> {OUT_DIR} | loss={train_loss:.4f} | peak_vram={peak_vram_gb} GB | secs={train_secs}")

    # Quick 20-prompt sanity generation (must have valid JSON & ZERO tool_call tokens)
    gc.collect()
    torch.cuda.empty_cache()
    FastLanguageModel.for_inference(model)
    tokenizer.padding_side = "left"
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    sample_rows = rows[:20]
    prompts = [format_chatml(r["messages"][:-1], add_generation_prompt=True) for r in sample_rows]
    ok_json = 0
    tool_call_hits = 0
    for i in range(0, len(prompts), 5):
        batch = prompts[i : i + 5]
        inp = tokenizer(batch, return_tensors="pt", padding=True, truncation=True, max_length=2560).to("cuda")
        with torch.no_grad():
            out = model.generate(
                **inp,
                max_new_tokens=650,
                do_sample=False,
                use_cache=True,
                pad_token_id=tokenizer.pad_token_id,
                eos_token_id=[tokenizer.eos_token_id, tokenizer.convert_tokens_to_ids("<|im_end|>")],
            )
        in_len = inp["input_ids"].shape[1]
        for j in range(len(batch)):
            txt = tokenizer.decode(out[j, in_len:], skip_special_tokens=True).strip()
            if "tool_call" in txt or "<think>" in txt:
                tool_call_hits += 1
            if extract_json_object(txt) is not None:
                ok_json += 1

    sanity = {
        "train_examples": len(rows),
        "epochs": args.epochs,
        "lora_r": args.lora_r,
        "lr": args.lr,
        "final_loss": round(train_loss, 4),
        "peak_vram_gb": peak_vram_gb,
        "train_seconds": train_secs,
        "sanity_20_valid_json": ok_json,
        "sanity_20_tool_call_or_think": tool_call_hits,
        "trained_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }
    (OUT_DIR.parent / "train_summary.json").write_text(json.dumps(sanity, indent=2), encoding="utf-8")
    print("SANITY SUMMARY:", json.dumps(sanity))


if __name__ == "__main__":
    main()

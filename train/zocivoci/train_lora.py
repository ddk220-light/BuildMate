import unsloth  # MUST be imported before transformers / trl / torch
import argparse
import json
import os
import subprocess
import sys
import time
from pathlib import Path

import torch
from datasets import Dataset
from unsloth import FastLanguageModel
from unsloth.chat_templates import train_on_responses_only
from trl import SFTConfig, SFTTrainer


LLAMA_CPP_DIR = Path(r"D:\AI\unsloth\.studio\llama.cpp")
CONVERT_SCRIPT = LLAMA_CPP_DIR / "convert_hf_to_gguf.py"
QUANTIZE_EXE = LLAMA_CPP_DIR / "build" / "bin" / "Release" / "llama-quantize.exe"

QWEN3_CHATML_MODELFILE = """FROM {gguf_path}
TEMPLATE \"\"\"{{{{- if .System }}}}<|im_start|>system
{{{{ .System }}}}<|im_end|>
{{{{- end }}}}
{{{{- range .Messages }}}}
{{{{- if eq .Role "user" }}}}<|im_start|>user
{{{{ .Content }}}}<|im_end|>
{{{{- else if eq .Role "assistant" }}}}<|im_start|>assistant
{{{{ .Content }}}}<|im_end|>
{{{{- end }}}}
{{{{- end }}}}<|im_start|>assistant
\"\"\"
PARAMETER stop "<|im_start|>"
PARAMETER stop "<|im_end|>"
PARAMETER temperature 0.2
PARAMETER top_p 0.9
PARAMETER num_ctx 8192
"""


def export_to_gguf(hf_dir: Path, out_dir: Path, name_prefix: str, quant: str = "Q4_K_M") -> Path:
    out_dir.mkdir(parents=True, exist_ok=True)
    f16_path = out_dir / f"{name_prefix}-f16.gguf"
    q_path = out_dir / f"{name_prefix}-{quant.lower()}.gguf"

    print(f"\n[GGUF] Converting {hf_dir} -> {f16_path} ...")
    subprocess.run(
        [sys.executable, str(CONVERT_SCRIPT), str(hf_dir), "--outfile", str(f16_path), "--outtype", "f16"],
        check=True,
    )
    print(f"[GGUF] Quantizing {f16_path} -> {q_path} ({quant}) ...")
    subprocess.run(
        [str(QUANTIZE_EXE), str(f16_path), str(q_path), quant],
        check=True,
    )
    # Remove bulky F16 intermediate once quantized GGUF exists
    if q_path.exists() and f16_path.exists():
        f16_path.unlink()
    print(f"[GGUF] Ready: {q_path} ({q_path.stat().st_size / 1e9:.2f} GB)")
    return q_path


def register_ollama(model_name: str, gguf_path: Path, modelfile_path: Path):
    modelfile_path.write_text(
        QWEN3_CHATML_MODELFILE.format(gguf_path=str(gguf_path.resolve())),
        encoding="utf-8",
    )
    print(f"[Ollama] Registering '{model_name}' from {modelfile_path} ...")
    subprocess.run(["ollama", "create", model_name, "-f", str(modelfile_path)], check=True)


def main():
    parser = argparse.ArgumentParser(description="Fine-tune local Zoci Voci Gift Advisor with Unsloth on RTX 5090")
    parser.add_argument("--base-model", default="unsloth/Qwen3-4B-Instruct-2507")
    parser.add_argument("--train-file", default=str(Path(__file__).parent / "data" / "train.jsonl"))
    parser.add_argument("--out-dir", default=str(Path(__file__).parent / "outputs"))
    parser.add_argument("--max-seq-len", type=int, default=3072)
    parser.add_argument("--epochs", type=int, default=3)
    parser.add_argument("--lr", type=float, default=2e-4)
    parser.add_argument("--lora-r", type=int, default=16)
    parser.add_argument("--quant", default="Q4_K_M")
    parser.add_argument("--skip-base-export", action="store_true")
    args = parser.parse_args()

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    t0 = time.time()

    print(f"GPU: {torch.cuda.get_device_name(0)} | CUDA: {torch.version.cuda} | BF16: {torch.cuda.is_bf16_supported()}")
    print(f"Loading base model: {args.base_model} (BF16 LoRA, max_seq_len={args.max_seq_len})...")

    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name=args.base_model,
        max_seq_length=args.max_seq_len,
        dtype=torch.bfloat16,
        load_in_4bit=False,
    )

    # Optionally export untuned base GGUF first for apples-to-apples A/B evaluation
    base_gguf = out_dir / "gguf" / f"zocivoci-base-{args.quant.lower()}.gguf"
    if not args.skip_base_export and not base_gguf.exists():
        base_hf_dir = out_dir / "base_16bit"
        print(f"\n[Base Export] Saving untuned base checkpoint to {base_hf_dir} for A/B eval...")
        model.save_pretrained(str(base_hf_dir))
        tokenizer.save_pretrained(str(base_hf_dir))
        base_gguf = export_to_gguf(base_hf_dir, out_dir / "gguf", "zocivoci-base", args.quant)
        register_ollama("zocivoci-base", base_gguf, out_dir / "Modelfile.base")

    # Apply LoRA adapters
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

    # Load and render chat dataset
    raw_rows = [json.loads(line) for line in Path(args.train_file).read_text(encoding="utf-8").splitlines() if line.strip()]
    print(f"\nLoaded {len(raw_rows)} training dialogues from {args.train_file}")

    def render_example(row):
        text = tokenizer.apply_chat_template(
            row["messages"],
            tokenize=False,
            add_generation_prompt=False,
        )
        return {"text": text}

    ds = Dataset.from_list([render_example(r) for r in raw_rows])

    trainer = SFTTrainer(
        model=model,
        tokenizer=tokenizer,
        train_dataset=ds,
        args=SFTConfig(
            output_dir=str(out_dir / "checkpoints"),
            dataset_text_field="text",
            max_length=args.max_seq_len,
            dataset_num_proc=1,
            dataloader_num_workers=0,
            per_device_train_batch_size=2,
            gradient_accumulation_steps=4,
            num_train_epochs=args.epochs,
            learning_rate=args.lr,
            warmup_ratio=0.06,
            lr_scheduler_type="cosine",
            bf16=True,
            fp16=False,
            optim="adamw_8bit",
            weight_decay=0.01,
            logging_steps=5,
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

    print("\nStarting RTX 5090 BF16 LoRA training (response-only loss)...")
    train_stats = trainer.train()
    train_loss = float(train_stats.training_loss)
    peak_vram_gb = torch.cuda.max_memory_reserved() / 1e9
    print(f"\nTraining complete! Loss={train_loss:.4f} | Peak VRAM={peak_vram_gb:.2f} GB | Elapsed={time.time()-t0:.1f}s")

    # Save LoRA adapter + merged 16-bit checkpoint
    lora_dir = out_dir / "lora"
    merged_dir = out_dir / "merged_16bit"
    model.save_pretrained(str(lora_dir))
    tokenizer.save_pretrained(str(lora_dir))
    print(f"Saved LoRA adapter to {lora_dir}")

    print(f"Merging LoRA into 16-bit checkpoint at {merged_dir} ...")
    model.save_pretrained_merged(str(merged_dir), tokenizer, save_method="merged_16bit")

    # Export GGUF and register in Ollama
    ft_gguf = export_to_gguf(merged_dir, out_dir / "gguf", "zocivoci-advisor", args.quant)
    register_ollama("zocivoci-advisor", ft_gguf, out_dir / "Modelfile.advisor")

    meta = {
        "base_model": args.base_model,
        "train_examples": len(raw_rows),
        "epochs": args.epochs,
        "lora_r": args.lora_r,
        "lr": args.lr,
        "max_seq_len": args.max_seq_len,
        "training_loss": train_loss,
        "peak_vram_gb": round(peak_vram_gb, 2),
        "total_seconds": round(time.time() - t0, 1),
        "lora_dir": str(lora_dir),
        "gguf_path": str(ft_gguf),
        "ollama_model": "zocivoci-advisor",
    }
    (out_dir / "train_summary.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print("\n=== TRAIN SUMMARY ===")
    print(json.dumps(meta, indent=2))


if __name__ == "__main__":
    main()

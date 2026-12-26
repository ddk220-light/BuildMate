"""Ephemeral Modal H100 runner for BuildMate Commerce Core (NEVER modal deploy!).

Strict cost safety:
  - Always runs via `modal run` (ephemeral app — auto-terminates when entrypoint exits).
  - Hard `scaledown_window=30` on all GPU containers.
  - Updates `train/commerce/.modal_heartbeat.json` on every request/step so the
    independent local CPU watchdog kills any stuck/idle app after 5 minutes.
  - In `try...finally`, always sets `heartbeat.active = False` before exiting.

Modes:
  modal run pipeline/commerce/modal_commerce_gpu.py --mode sync-merge
  modal run pipeline/commerce/modal_commerce_gpu.py --mode eval-suite --model core-v2-a --suites traps,baseline,heldout --label core-v2-a-tools2
  modal run pipeline/commerce/modal_commerce_gpu.py --mode train-sft --data train/commerce/data/core_v2_c_sft.jsonl --out-model core-v2-c --base-model unsloth/gemma-4-E4B-it
"""

import base64
import io
import json
import os
import re
import subprocess
import sys
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import modal

APP_NAME = "buildmate-commerce-gpu"
VOLUME_NAME = "buildmate-commerce-vol"
VOL_DIR = "/vol"
BASE_4B = "unsloth/gemma-4-E4B-it"

app = modal.App(APP_NAME)
vol = modal.Volume.from_name(VOLUME_NAME, create_if_missing=True)

# Clean Linux CUDA + Unsloth image matching our local tested stack versions
image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("git", "ffmpeg", "libgl1", "libglib2.0-0")
    .pip_install(
        "torch==2.10.0",
        "torchvision",
        "transformers==5.18.0",
        "accelerate",
        "peft==0.22.0",
        "trl==1.20.0",
        "datasets",
        "bitsandbytes",
        "safetensors",
        "sentencepiece",
        "pillow",
        "huggingface_hub>=0.30.0",
        "unsloth==2026.12.15",
    )
    .env({"HF_HOME": f"{VOL_DIR}/hf_cache", "TOKENIZERS_PARALLELISM": "false"})
)

QUOTE = '<|"|>'
CALL_RE = re.compile(r"<\|tool_call>\s*call:([A-Za-z0-9_\-\.]+)\s*(\{.*?\})\s*<tool_call\|>", re.DOTALL)
SPECIAL_RE = re.compile(r"<\|?[a-z_\"]+\|?>")


def _gemma_args_to_json(s: str):
    placeholders = []

    def take(m):
        placeholders.append(m.group(1))
        return f"\u0000{len(placeholders) - 1}\u0000"

    body = re.sub(re.escape(QUOTE) + r"(.*?)" + re.escape(QUOTE), take, s, flags=re.DOTALL)
    body = re.sub(r"([{,]\s*)([A-Za-z_][A-Za-z0-9_\-\.]*)\s*:", r'\1"\2":', body)
    body = re.sub(r"\u0000(\d+)\u0000", lambda m: json.dumps(placeholders[int(m.group(1))]), body)
    try:
        return json.loads(body)
    except Exception:
        try:
            return json.loads(re.sub(r",\s*([}\]])", r"\1", body))
        except Exception:
            return {"_unparsed": s}


def _clean_content(text: str) -> str:
    s = re.sub(r"<\|channel>thought.*?<channel\|>", "", text, flags=re.DOTALL)
    s = CALL_RE.sub("", s)
    s = s.split("<|tool_response>")[0]
    s = SPECIAL_RE.sub("", s)
    return s.strip()


def _decode_image(url: str):
    from PIL import Image

    if url.startswith("data:"):
        _, b64 = url.split(",", 1)
        img = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGB")
        img.thumbnail((896, 896), Image.Resampling.LANCZOS)
        return img
    return None


def _to_gemma_conv(messages, root: Path | None = None):
    conv, images = [], []
    for m in messages:
        role = m.get("role", "user")
        content = m.get("content", "")
        if role == "system":
            text = content if isinstance(content, str) else " ".join(p.get("text", "") for p in content if p.get("type") == "text")
            conv.append({"role": "system", "content": text})
        elif role == "user":
            parts = []
            if isinstance(content, str):
                parts.append({"type": "text", "text": content})
            else:
                for p in content:
                    if p.get("type") == "image_url":
                        url = (p.get("image_url") or {}).get("url", "")
                        img = _decode_image(url)
                        if img is not None:
                            images.append(img)
                            parts.append({"type": "image", "image": img})
                    elif p.get("type") == "text":
                        parts.append({"type": "text", "text": p.get("text", "")})
            conv.append({"role": "user", "content": parts})
        elif role == "assistant":
            msg = {"role": "assistant", "content": content if isinstance(content, str) else ""}
            tcs = []
            for tc in m.get("tool_calls") or []:
                fn = tc.get("function") or {}
                args = fn.get("arguments", {})
                if isinstance(args, str):
                    try:
                        args = json.loads(args)
                    except Exception:
                        args = {}
                tcs.append({"id": tc.get("id") or uuid.uuid4().hex[:8], "type": "function", "function": {"name": fn.get("name", ""), "arguments": args}})
            if tcs:
                msg["tool_calls"] = tcs
            conv.append(msg)
        elif role == "tool":
            tmsg = {"role": "tool", "tool_call_id": m.get("tool_call_id"), "content": content if isinstance(content, str) else json.dumps(content)}
            if m.get("name"):
                tmsg["name"] = m["name"]
            conv.append(tmsg)
    return conv, images


def _to_openai_tools(tools):
    out = []
    for t in tools or []:
        if "function" in t:
            out.append(t)
        else:
            out.append({"type": "function", "function": {"name": t["name"], "description": t.get("description", ""), "parameters": t.get("parameters", {"type": "object", "properties": {}})}})
    return out


@app.function(image=image, gpu="H100", volumes={VOL_DIR: vol}, timeout=1200, scaledown_window=30, max_containers=1)
def merge_loras_on_h100(specs: list[dict]) -> dict:
    """Merge uploaded LoRA adapters into standalone BF16 weights on /vol/models/<out_name>."""
    import gc
    import torch
    from peft import PeftModel
    from transformers import AutoProcessor
    from unsloth import FastVisionModel

    os.makedirs(f"{VOL_DIR}/models", exist_ok=True)
    results = {}
    for sp in specs:
        out_name = sp["out_name"]
        base_id = sp.get("base_model", BASE_4B)
        lora_chain = sp["lora_chain"]  # list of /vol/loras/<name> paths in order
        out_dir = f"{VOL_DIR}/models/{out_name}"
        if os.path.exists(f"{out_dir}/model.safetensors") or os.path.exists(f"{out_dir}/model.safetensors.index.json"):
            print(f"[SKIP] {out_name} already merged at {out_dir}", flush=True)
            results[out_name] = {"status": "exists", "dir": out_dir}
            continue
        t0 = time.time()
        print(f"=== Merging {out_name}: base={base_id}, chain={lora_chain} ===", flush=True)
        model, processor = FastVisionModel.from_pretrained(base_id, load_in_4bit=False, dtype=torch.bfloat16, max_seq_length=8192)
        for lp in lora_chain:
            print(f"  Applying & merging LoRA: {lp}", flush=True)
            model = PeftModel.from_pretrained(model, lp)
            model = model.merge_and_unload()
        os.makedirs(out_dir, exist_ok=True)
        model.save_pretrained(out_dir, safe_serialization=True)
        processor.save_pretrained(out_dir)
        vol.commit()
        elapsed = round(time.time() - t0, 1)
        print(f"[DONE] {out_name} saved in {elapsed}s", flush=True)
        results[out_name] = {"status": "merged", "secs": elapsed, "dir": out_dir}
        del model, processor
        gc.collect()
        torch.cuda.empty_cache()
    return results


@app.cls(image=image, gpu="H100", volumes={VOL_DIR: vol}, timeout=900, scaledown_window=30, max_containers=4)
@modal.concurrent(max_inputs=1)
class EvalWorker:
    model_name: str = modal.parameter()

    @modal.enter()
    def load(self):
        import torch
        from unsloth import FastVisionModel

        model_path = f"{VOL_DIR}/models/{self.model_name}"
        if not os.path.exists(model_path):
            model_path = self.model_name
        print(f"[EvalWorker] Loading BF16 {model_path} on H100...", flush=True)
        t0 = time.time()
        self.model, self.processor = FastVisionModel.from_pretrained(model_path, load_in_4bit=False, dtype=torch.bfloat16, max_seq_length=8192)
        FastVisionModel.for_inference(self.model)
        tok = self.processor.tokenizer
        self.stop_ids = []
        for s in ("<turn|>", "<eos>"):
            tid = tok.convert_tokens_to_ids(s)
            if tid is not None and tid != tok.unk_token_id:
                self.stop_ids.append(tid)
        if tok.eos_token_id is not None and tok.eos_token_id not in self.stop_ids:
            self.stop_ids.append(tok.eos_token_id)
        self.tc_open_id = tok.convert_tokens_to_ids("<|tool_call>")
        print(f"[EvalWorker] Ready in {time.time() - t0:.1f}s (stops={self.stop_ids})", flush=True)

    @modal.method()
    def chat(self, body: dict) -> dict:
        import torch

        t0 = time.time()
        conv, images = _to_gemma_conv(body.get("messages") or [])
        tools = _to_openai_tools(body.get("tools") or [])
        tool_choice = body.get("tool_choice", "auto")
        max_new = int(body.get("max_tokens", 2048))
        temp = float(body.get("temperature", 0.2))

        if tool_choice == "none":
            kw = {"tokenize": False, "add_generation_prompt": False, "enable_thinking": False}
            if tools:
                kw["tools"] = tools
            prompt = self.processor.apply_chat_template(conv, **kw)
            if prompt.endswith("<turn|>\n"):
                prompt = prompt[: -len("<turn|>\n")]
        else:
            kw = {"tokenize": False, "add_generation_prompt": True, "enable_thinking": False}
            if tools:
                kw["tools"] = tools
            prompt = self.processor.apply_chat_template(conv, **kw)

        if images:
            inputs = self.processor(text=[prompt], images=images, return_tensors="pt").to("cuda")
        else:
            inputs = self.processor(text=[prompt], return_tensors="pt").to("cuda")
        plen = inputs["input_ids"].shape[1]

        bad_words = [[self.tc_open_id]] if tool_choice == "none" and self.tc_open_id is not None and self.tc_open_id != self.processor.tokenizer.unk_token_id else None
        gen_kw = {
            "max_new_tokens": max_new,
            "eos_token_id": self.stop_ids,
            "pad_token_id": self.processor.tokenizer.pad_token_id or self.processor.tokenizer.eos_token_id,
            "do_sample": temp > 0.05,
            "use_cache": True,
        }
        if temp > 0.05:
            gen_kw["temperature"] = temp
            gen_kw["top_p"] = 0.9
        if bad_words:
            gen_kw["bad_words_ids"] = bad_words

        with torch.inference_mode():
            out_ids = self.model.generate(**inputs, **gen_kw)
        gen_ids = out_ids[0][plen:]
        raw = self.processor.tokenizer.decode(gen_ids, skip_special_tokens=False)

        tool_calls = []
        if tool_choice != "none":
            for m in CALL_RE.finditer(raw):
                tool_calls.append({
                    "id": f"call_{uuid.uuid4().hex[:8]}",
                    "type": "function",
                    "function": {"name": m.group(1), "arguments": json.dumps(_gemma_args_to_json(m.group(2)))},
                })
        content = _clean_content(raw)
        return {
            "id": f"chatcmpl-{uuid.uuid4().hex[:8]}",
            "object": "chat.completion",
            "model": self.model_name,
            "choices": [{"index": 0, "message": {"role": "assistant", "content": content, **({"tool_calls": tool_calls} if tool_calls else {})}, "finish_reason": "tool_calls" if tool_calls else "stop"}],
            "usage": {"prompt_tokens": int(plen), "completion_tokens": int(len(gen_ids)), "total_tokens": int(plen + len(gen_ids))},
            "latency_ms": round((time.time() - t0) * 1000),
        }


@app.function(image=image, gpu="H100", volumes={VOL_DIR: vol}, timeout=2400, scaledown_window=30, max_containers=1)
def train_sft_on_h100(
    jsonl_bytes: bytes,
    images_tar_bytes: bytes,
    out_model: str,
    base_model: str = BASE_4B,
    lora_r: int = 32,
    lr: float = 1.2e-4,
    epochs: float = 1.5,
    max_seq_len: int = 8192,
    grad_accum: int = 8,
    seed: int = 42,
) -> dict:
    """Fast BF16/4-bit LoRA SFT + 16-bit merge directly on H100 80GB."""
    import gc
    import random
    import tarfile
    import unsloth  # MUST be imported before trl/transformers for full patches
    import torch
    from PIL import Image
    from transformers import TrainerCallback
    from trl import SFTConfig, SFTTrainer
    from unsloth import FastVisionModel

    work = Path("/tmp/train_work")
    work.mkdir(parents=True, exist_ok=True)
    if images_tar_bytes:
        with tarfile.open(fileobj=io.BytesIO(images_tar_bytes), mode="r:gz") as tf:
            tf.extractall(work)

    random.seed(seed)
    rows = [json.loads(line) for line in jsonl_bytes.decode("utf-8").splitlines() if line.strip()]
    print(f"Loaded {len(rows)} training rows | base={base_model} -> out={out_model}", flush=True)

    # Full H100 BF16 LoRA for speed & quality! (Falls back cleanly to 4bit if 12B)
    use_4bit = "12b" in base_model.lower()
    model, processor = FastVisionModel.from_pretrained(base_model, load_in_4bit=use_4bit, dtype=torch.bfloat16, max_seq_length=max_seq_len)
    tok = processor.tokenizer

    def convert_row(row):
        conv, imgs = [], []
        img_path = row.get("image_path")
        for m in row["messages"]:
            role = m["role"]
            content = m.get("content", "")
            if role == "system":
                conv.append({"role": "system", "content": content})
            elif role == "user":
                if isinstance(content, str):
                    if img_path and content.startswith("[The shopper attached a photo]"):
                        p = work / img_path
                        if p.exists():
                            im = Image.open(p).convert("RGB")
                            im.thumbnail((896, 896), Image.Resampling.LANCZOS)
                            imgs.append(im)
                            conv.append({"role": "user", "content": [{"type": "image", "image": im}, {"type": "text", "text": content}]})
                            continue
                    conv.append({"role": "user", "content": [{"type": "text", "text": content}]})
                else:
                    parts = []
                    for pt in content:
                        if pt.get("type") == "text":
                            parts.append({"type": "text", "text": pt.get("text", "")})
                    conv.append({"role": "user", "content": parts})
            elif role == "assistant":
                msg = {"role": "assistant", "content": content or ""}
                if m.get("tool_calls"):
                    msg["tool_calls"] = [
                        {"id": tc["id"], "type": "function", "function": {"name": tc["name"], "arguments": tc["arguments"]}}
                        for tc in m["tool_calls"]
                    ]
                conv.append(msg)
            elif role == "tool":
                conv.append({"role": "tool", "tool_call_id": m.get("tool_call_id"), "name": m.get("name"), "content": content if isinstance(content, str) else json.dumps(content)})
        return conv, imgs

    class MaskCollator:
        def __init__(self):
            self.image_token_ids = set()
            for tname in ["<|image>", "<image|>", "<|image|>"]:
                tid = tok.convert_tokens_to_ids(tname)
                if isinstance(tid, int) and tid >= 0:
                    self.image_token_ids.add(tid)
            img_id = getattr(processor, "image_token_id", None)
            if isinstance(img_id, int) and img_id >= 0:
                self.image_token_ids.add(img_id)
            self.turn_open = tok.encode("<|turn>model\n", add_special_tokens=False)
            self.turn_close = tok.convert_tokens_to_ids("<turn|>")
            self.tr_open = tok.convert_tokens_to_ids("<|tool_response>")
            self.tr_close = tok.convert_tokens_to_ids("<tool_response|>")
            self.pad_id = tok.pad_token_id

        def _find_sub(self, haystack, needle, start=0):
            n = len(needle)
            limit = len(haystack) - n
            for i in range(start, limit + 1):
                if haystack[i : i + n] == needle:
                    return i
            return -1

        def _build_labels(self, ids):
            # Exact Gemma 4 masking from train_commerce_core.py:
            # KEEP <|tool_response> unmasked as stop target after <tool_call|>,
            # mask tokens INSIDE <|tool_response>...<tool_response|> inclusive.
            labels = [-100] * len(ids)
            pos = 0
            while True:
                idx = self._find_sub(ids, self.turn_open, pos)
                if idx == -1:
                    break
                cur = idx + len(self.turn_open)
                in_tool_resp = False
                while cur < len(ids):
                    t = ids[cur]
                    if t == self.tr_open and not in_tool_resp:
                        labels[cur] = t
                        in_tool_resp = True
                        cur += 1
                        continue
                    if in_tool_resp:
                        if t == self.tr_close:
                            in_tool_resp = False
                        cur += 1
                        continue
                    if self.pad_id is not None and t == self.pad_id:
                        cur += 1
                        continue
                    if t in self.image_token_ids:
                        cur += 1
                        continue
                    labels[cur] = t
                    if t == self.turn_close:
                        cur += 1
                        break
                    cur += 1
                pos = cur
            return labels

        def __call__(self, features):
            row = features[0]
            conv, imgs = convert_row(row)
            tools = _to_openai_tools(row.get("tools") or [])
            kw = {"tokenize": False, "add_generation_prompt": False, "enable_thinking": False}
            if tools:
                kw["tools"] = tools
            rendered = processor.apply_chat_template(conv, **kw)
            if imgs:
                batch = processor(text=[rendered], images=imgs, return_tensors="pt", truncation=False)
            else:
                batch = processor(text=[rendered], return_tensors="pt", truncation=False)
            ids = batch["input_ids"][0].tolist()
            labels = self._build_labels(ids)
            batch["labels"] = torch.tensor([labels], dtype=batch["input_ids"].dtype)
            return batch

    collator = MaskCollator()
    # Hard pre-flight collator masking unit test (aborts BEFORE wasting GPU training minutes!)
    t_row = next((r for r in rows if r.get("tool_calls_count", 0) > 0 and not r.get("image_path")), rows[0])
    test_b = collator([t_row])
    unmasked = [t for t in test_b["labels"][0].tolist() if t != -100]
    decoded = tok.decode(unmasked, skip_special_tokens=False)
    assert len(unmasked) > 0, "Collator left zero unmasked tokens!"
    assert "<|tool_response>" in decoded, "Collator MUST keep <|tool_response> stop token unmasked!"
    assert "<tool_response|>" not in decoded, "Collator leaked tool_response body!"
    assert "<|turn>user" not in decoded and "<|turn>system" not in decoded, "Collator leaked prompt tokens!"
    print(f"COLLATOR UNIT TEST PASSED (unmasked={len(unmasked)}, has_stop_token=True, leaks=False)", flush=True)

    # Pre-filter <= max_seq_len (100% untruncated)
    kept = []
    for r in rows:
        conv, imgs = convert_row(r)
        tools = _to_openai_tools(r.get("tools") or [])
        kw = {"tokenize": False, "add_generation_prompt": False, "enable_thinking": False}
        if tools:
            kw["tools"] = tools
        txt = processor.apply_chat_template(conv, **kw)
        if len(tok.encode(txt, add_special_tokens=False)) + (300 if imgs else 0) <= max_seq_len:
            kept.append(r)
    print(f"Length filter (<={max_seq_len}): kept={len(kept)}/{len(rows)}", flush=True)
    random.shuffle(kept)
    n_val = max(12, int(len(kept) * 0.05))
    train_rows = kept[n_val:]

    FastVisionModel.for_training(model)
    model = FastVisionModel.get_peft_model(
        model,
        finetune_vision_layers=False,
        finetune_language_layers=True,
        finetune_attention_modules=True,
        finetune_mlp_modules=True,
        r=lora_r,
        lora_alpha=lora_r * 2,
        lora_dropout=0,
        bias="none",
        use_gradient_checkpointing="unsloth",
        random_state=seed,
    )

    cfg = SFTConfig(
        output_dir="/tmp/ckpt",
        per_device_train_batch_size=1,
        gradient_accumulation_steps=grad_accum,
        num_train_epochs=epochs,
        learning_rate=lr,
        warmup_steps=max(1, int(0.06 * (len(train_rows) * epochs / grad_accum))),
        lr_scheduler_type="cosine",
        bf16=True,
        fp16=False,
        optim="adamw_8bit",
        weight_decay=0.01,
        logging_steps=10,
        save_strategy="no",
        dataloader_num_workers=0,
        remove_unused_columns=False,
        dataset_text_field="",
        dataset_kwargs={"skip_prepare_dataset": True},
        max_length=max_seq_len,
        report_to="none",
        seed=seed,
    )

    t0 = time.time()
    trainer = SFTTrainer(model=model, processing_class=processor, data_collator=collator, train_dataset=train_rows, args=cfg)
    stats = trainer.train()
    train_loss = float(stats.training_loss)
    train_secs = round(time.time() - t0, 1)
    peak_vram = round(torch.cuda.max_memory_reserved() / 1e9, 2)
    print(f"H100 SFT DONE: loss={train_loss:.4f} | secs={train_secs} | peak_vram={peak_vram} GB", flush=True)

    lora_dir = f"{VOL_DIR}/loras/{out_model}"
    merged_dir = f"{VOL_DIR}/models/{out_model}"
    os.makedirs(lora_dir, exist_ok=True)
    os.makedirs(merged_dir, exist_ok=True)
    model.save_pretrained(lora_dir)
    processor.save_pretrained(lora_dir)

    tm = time.time()
    model.save_pretrained_merged(merged_dir, processor, save_method="merged_16bit")
    merge_secs = round(time.time() - tm, 1)
    vol.commit()

    summary = {
        "out_model": out_model,
        "base_model": base_model,
        "use_4bit": use_4bit,
        "lora_r": lora_r,
        "epochs": epochs,
        "lr": lr,
        "train_rows": len(train_rows),
        "val_rows": n_val,
        "train_loss": round(train_loss, 4),
        "train_secs": train_secs,
        "merge_secs": merge_secs,
        "peak_vram_gb": peak_vram,
        "est_usd_h100": round(((train_secs + merge_secs + 40) / 3600) * 4.29, 3),
        "trained_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }
    print("SUMMARY:", json.dumps(summary), flush=True)
    return summary


# ---------------------------------------------------------------------------
# Local helpers (heartbeat + HTTP bridge)
# ---------------------------------------------------------------------------
def _write_hb(root: Path, active: bool, job: str, note: str = "", started_ms: int | None = None, max_runtime_ms: int = 2_700_000):
    hb_path = root / "train" / "commerce" / ".modal_heartbeat.json"
    hb_path.parent.mkdir(parents=True, exist_ok=True)
    now = int(time.time() * 1000)
    prev = {}
    if hb_path.exists():
        try:
            prev = json.loads(hb_path.read_text(encoding="utf-8"))
        except Exception:
            pass
    hb = {
        "active": active,
        "job": job,
        "started_ms": started_ms if started_ms is not None else (prev.get("started_ms") or now),
        "last_activity_ms": now,
        "max_runtime_ms": max_runtime_ms,
        "last_note": note,
    }
    hb_path.write_text(json.dumps(hb, indent=2), encoding="utf-8")


@app.local_entrypoint()
def main(
    mode: str = "sync-merge",
    model: str = "core-v2-a",
    suites: str = "traps,baseline,heldout",
    label: str = "",
    data: str = "",
    out_model: str = "core-v2-c",
    base_model: str = BASE_4B,
    epochs: float = 1.5,
    lr: float = 1.2e-4,
    lora_r: int = 32,
    concurrency: int = 8,
):
    root = Path.cwd()
    started = int(time.time() * 1000)
    job = f"{mode}:{label or model or out_model}"
    _write_hb(root, True, job, "starting", started_ms=started)
    try:
        if mode == "sync-merge":
            # Upload LoRA directories once via modal volume put CLI
            uploads = [
                ("train/commerce/core_v1/lora_sft", "/loras/core_v1"),
                ("train/commerce/core_v2_recipe_a/lora_sft", "/loras/core_v2_a"),
                ("train/commerce/core_v2_recipe_b/lora_final", "/loras/core_v2_b"),
            ]
            modal_exe = str(root / "deploy" / "modal" / ".venv" / "Scripts" / "modal.exe")
            for local_dir, remote_dir in uploads:
                _write_hb(root, True, job, f"uploading {local_dir}", started_ms=started)
                print(f"Uploading {local_dir} -> {VOLUME_NAME}:{remote_dir} ...", flush=True)
                subprocess.run([modal_exe, "volume", "put", "--force", VOLUME_NAME, local_dir, remote_dir], check=True)
            _write_hb(root, True, job, "merging on H100", started_ms=started)
            specs = [
                {"out_name": "core-v1", "base_model": BASE_4B, "lora_chain": [f"{VOL_DIR}/loras/core_v1"]},
                {"out_name": "core-v2-a", "base_model": BASE_4B, "lora_chain": [f"{VOL_DIR}/loras/core_v2_a"]},
                {"out_name": "core-v2-b", "base_model": BASE_4B, "lora_chain": [f"{VOL_DIR}/loras/core_v2_a", f"{VOL_DIR}/loras/core_v2_b"]},
            ]
            res = merge_loras_on_h100.remote(specs)
            print("MERGE RESULTS:", json.dumps(res, indent=2), flush=True)

        elif mode == "eval-suite":
            eval_label = label or f"{model}-tools2"
            worker = EvalWorker(model_name=model)
            # Local HTTP bridge forwarding OpenAI-compatible requests to Modal H100 workers
            lock = threading.Lock()
            req_count = [0]

            class Handler(BaseHTTPRequestHandler):
                def log_message(self, *args):
                    pass

                def do_GET(self):
                    if self.path.startswith("/health"):
                        b = json.dumps({"ok": True, "model": model, "backend": "modal-h100"}).encode()
                        self.send_response(200)
                        self.send_header("Content-Type", "application/json")
                        self.send_header("Content-Length", str(len(b)))
                        self.end_headers()
                        self.wfile.write(b)
                        return
                    self.send_response(404)
                    self.end_headers()

                def do_POST(self):
                    ln = int(self.headers.get("Content-Length", "0"))
                    body = json.loads(self.rfile.read(ln).decode("utf-8"))
                    with lock:
                        req_count[0] += 1
                        n = req_count[0]
                    _write_hb(root, True, job, f"llm_req#{n}", started_ms=started)
                    try:
                        resp = worker.chat.remote(body)
                        out = json.dumps(resp).encode("utf-8")
                        self.send_response(200)
                    except Exception as e:
                        out = json.dumps({"error": str(e)}).encode("utf-8")
                        self.send_response(500)
                    self.send_header("Content-Type", "application/json")
                    self.send_header("Content-Length", str(len(out)))
                    self.end_headers()
                    self.wfile.write(out)

            port = 8766
            server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
            srv_thread = threading.Thread(target=server.serve_forever, daemon=True)
            srv_thread.start()
            t0 = time.time()
            try:
                env = os.environ.copy()
                env["LLM_URL"] = f"http://127.0.0.1:{port}"
                env["EVAL_CONCURRENCY"] = str(concurrency)
                env["HEARTBEAT_FILE"] = str(root / "train" / "commerce" / ".modal_heartbeat.json")
                for suite in [s.strip() for s in suites.split(",") if s.strip()]:
                    _write_hb(root, True, job, f"running {suite}", started_ms=started)
                    if suite == "traps":
                        cmd = ["node", "packages/commerce-core/scripts/run_traps.ts", eval_label, f"research/commerce-data/traps_{eval_label}.json"]
                    elif suite == "baseline":
                        cmd = ["node", "packages/commerce-core/scripts/run_baseline.ts", eval_label, f"research/commerce-data/baseline_{eval_label}.json"]
                    elif suite == "heldout":
                        cmd = ["node", "packages/commerce-core/scripts/run_heldout.ts", eval_label, f"research/commerce-data/heldout_{eval_label}.json"]
                    else:
                        raise ValueError(f"Unknown suite: {suite}")
                    print(f"=== Running {suite} ({eval_label}) with EVAL_CONCURRENCY={concurrency} ===", flush=True)
                    subprocess.run(cmd, env=env, check=True)
            finally:
                server.shutdown()
            elapsed = round(time.time() - t0, 1)
            print(f"EVAL COMPLETE ({eval_label}) in {elapsed}s ({req_count[0]} LLM calls)", flush=True)

        elif mode == "train-sft":
            import tarfile

            data_path = Path(data)
            jsonl_bytes = data_path.read_bytes()
            rows = [json.loads(l) for l in jsonl_bytes.decode("utf-8").splitlines() if l.strip()]
            # Bundle only referenced image files into a tiny tar.gz
            img_paths = sorted({r["image_path"] for r in rows if r.get("image_path") and (root / r["image_path"]).exists()})
            buf = io.BytesIO()
            with tarfile.open(fileobj=buf, mode="w:gz") as tf:
                for ip in img_paths:
                    tf.add(root / ip, arcname=ip)
            print(f"Uploading {len(rows)} rows + {len(img_paths)} images ({len(buf.getvalue()) / 1e6:.1f} MB) -> H100...", flush=True)
            t_train = time.time()
            _write_hb(root, True, job, f"spawning {out_model} on H100", started_ms=started, max_runtime_ms=2_400_000)
            fc = train_sft_on_h100.spawn(
                jsonl_bytes=jsonl_bytes,
                images_tar_bytes=buf.getvalue(),
                out_model=out_model,
                base_model=base_model,
                lora_r=lora_r,
                lr=lr,
                epochs=epochs,
            )
            summary = None
            while summary is None:
                try:
                    summary = fc.get(timeout=25)
                except TimeoutError:
                    _write_hb(root, True, job, f"training {out_model} on H100 ({int(time.time() - t_train)}s)", started_ms=started, max_runtime_ms=2_400_000)
                except Exception as e:
                    # modal TimeoutError may be modal.exception.TimeoutError
                    if "Timeout" in type(e).__name__:
                        _write_hb(root, True, job, f"training {out_model} on H100 ({int(time.time() - t_train)}s)", started_ms=started, max_runtime_ms=2_400_000)
                    else:
                        raise
            out_dir = root / "train" / "commerce" / out_model
            out_dir.mkdir(parents=True, exist_ok=True)
            (out_dir / "train_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
            print(f"Saved summary -> {out_dir / 'train_summary.json'}", flush=True)
        else:
            raise ValueError(f"Unknown mode: {mode}")
    finally:
        _write_hb(root, False, job, "finished", started_ms=started)

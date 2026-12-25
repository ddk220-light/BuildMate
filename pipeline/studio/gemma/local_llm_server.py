import unsloth  # MUST be imported first
import argparse
import base64
import io
import json
import re
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import torch
from PIL import Image
from unsloth import FastVisionModel

MODEL = None
PROCESSOR = None
MODEL_NAME = ""
LOCK = threading.Lock()


def strip_thought(text: str) -> str:
    # Strip Gemma 4 <|channel>thought ... <channel|> blocks if ever emitted
    s = re.sub(r"<\|channel>thought.*?<channel\|>", "", text, flags=re.DOTALL)
    # Strip trailing turn tokens
    for tok in ("<turn|>", "<end_of_turn>", "<eos>", "<|im_end|>"):
        if s.endswith(tok):
            s = s[: -len(tok)]
    return s.strip()


def parse_openai_messages(messages):
    """Convert OpenAI-style messages (including data-URL images) to Gemma 4 processor format."""
    conv = []
    images = []
    for m in messages:
        role = m.get("role", "user")
        if role == "system":
            # Keep system messages as system (supported by Gemma 4) or prepend if needed
            content = m.get("content", "")
            text = content if isinstance(content, str) else " ".join(p.get("text", "") for p in content if p.get("type") == "text")
            conv.append({"role": "system", "content": [{"type": "text", "text": text}]})
            continue
        content = m.get("content", "")
        parts = []
        if isinstance(content, str):
            parts.append({"type": "text", "text": content})
        elif isinstance(content, list):
            for p in content:
                ptype = p.get("type")
                if ptype == "image_url":
                    url = (p.get("image_url") or {}).get("url", "")
                    if url.startswith("data:"):
                        _, b64 = url.split(",", 1)
                        img = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGB")
                        images.append(img)
                        parts.append({"type": "image", "image": img})
                elif ptype == "text":
                    parts.append({"type": "text", "text": p.get("text", "")})
        conv.append({"role": role, "content": parts})
    return conv, images


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def _send_json(self, code, obj):
        raw = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        if self.path == "/health":
            self._send_json(200, {
                "ok": True,
                "model": MODEL_NAME,
                "vram_allocated_gb": round(torch.cuda.memory_allocated() / 1e9, 2),
                "vram_reserved_gb": round(torch.cuda.memory_reserved() / 1e9, 2),
            })
        elif self.path == "/v1/models":
            self._send_json(200, {"data": [{"id": MODEL_NAME, "object": "model"}]})
        else:
            self._send_json(404, {"error": "not found"})

    def do_POST(self):
        if self.path != "/v1/chat/completions":
            self._send_json(404, {"error": "not found"})
            return
        length = int(self.headers.get("Content-Length", "0"))
        body = json.loads(self.rfile.read(length).decode("utf-8"))
        messages = body.get("messages", [])
        max_tokens = int(body.get("max_tokens", 900))
        temperature = float(body.get("temperature", 0.2))

        t0 = time.time()
        with LOCK:
            conv, images = parse_openai_messages(messages)
            try:
                prompt = PROCESSOR.apply_chat_template(
                    conv,
                    tokenize=False,
                    add_generation_prompt=True,
                    enable_thinking=False,
                )
            except TypeError:
                prompt = PROCESSOR.apply_chat_template(conv, tokenize=False, add_generation_prompt=True)

            proc_kwargs = {"text": [prompt], "return_tensors": "pt"}
            if images:
                proc_kwargs["images"] = images
            inputs = PROCESSOR(**proc_kwargs).to("cuda")
            in_len = inputs["input_ids"].shape[1]

            gen_kwargs = {
                "max_new_tokens": max_tokens,
                "do_sample": temperature > 0.05,
                "use_cache": True,
            }
            if temperature > 0.05:
                gen_kwargs["temperature"] = temperature
                gen_kwargs["top_p"] = 0.9

            with torch.no_grad():
                out = MODEL.generate(**inputs, **gen_kwargs)
            gen_ids = out[0, in_len:]
            raw_text = PROCESSOR.tokenizer.decode(gen_ids, skip_special_tokens=True)
            text = strip_thought(raw_text)
            out_len = int(gen_ids.shape[0])

        lat_ms = round((time.time() - t0) * 1000)
        self._send_json(200, {
            "id": f"local-{int(time.time() * 1000)}",
            "object": "chat.completion",
            "model": MODEL_NAME,
            "choices": [{
                "index": 0,
                "message": {"role": "assistant", "content": text},
                "finish_reason": "stop",
            }],
            "usage": {
                "prompt_tokens": int(in_len),
                "completion_tokens": out_len,
                "total_tokens": int(in_len) + out_len,
            },
            "latency_ms": lat_ms,
        })


def main():
    global MODEL, PROCESSOR, MODEL_NAME
    p = argparse.ArgumentParser()
    p.add_argument("--model", required=True)
    p.add_argument("--lora-path", default="")
    p.add_argument("--load-in-4bit", action="store_true")
    p.add_argument("--max-seq-len", type=int, default=4096)
    p.add_argument("--port", type=int, default=8765)
    args = p.parse_args()

    MODEL_NAME = args.lora_path or args.model
    print(f"Loading {args.model} (4bit={args.load_in_4bit}, max_seq={args.max_seq_len})...", flush=True)
    MODEL, PROCESSOR = FastVisionModel.from_pretrained(
        args.model,
        load_in_4bit=args.load_in_4bit,
        max_seq_length=args.max_seq_len,
    )
    if args.lora_path:
        from peft import PeftModel
        print(f"Attaching LoRA {args.lora_path}...", flush=True)
        MODEL = PeftModel.from_pretrained(MODEL, args.lora_path)
    FastVisionModel.for_inference(MODEL)
    print(
        f"READY on http://127.0.0.1:{args.port} | alloc={torch.cuda.memory_allocated()/1e9:.2f} GB | reserved={torch.cuda.memory_reserved()/1e9:.2f} GB",
        flush=True,
    )
    srv = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    srv.serve_forever()


if __name__ == "__main__":
    main()

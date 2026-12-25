"""OpenAI-compatible local server for Gemma 4 with NATIVE tool calling + multimodal input.

POST /v1/chat/completions
  {messages:[...OpenAI style, incl. assistant.tool_calls and role:"tool"...],
   tools:[{type:"function", function:{name, description, parameters}}],
   tool_choice:"auto"|"none", max_tokens, temperature}
Returns OpenAI-style choices[0].message {content, tool_calls:[{id,type,function:{name,arguments}}]}

Gemma 4 wire format (from the pretrained chat template):
  declaration:  <|tool>declaration:NAME{...}<tool|>   (rendered by apply_chat_template(tools=...))
  call:         <|tool_call>call:NAME{key:<|"|>str<|"|>,n:5,arr:[...]}<tool_call|>
  response:     <|tool_response>response:NAME{value:<|"|>...<|"|>}<tool_response|>
"""

import unsloth  # MUST be imported first
import argparse
import base64
import io
import json
import re
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import torch
from PIL import Image
from unsloth import FastVisionModel

MODEL = None
PROCESSOR = None
MODEL_NAME = ""
LOCK = threading.Lock()
STOP_IDS = []
TOOL_CALL_OPEN_ID = None

QUOTE = '<|"|>'
CALL_RE = re.compile(r"<\|tool_call>\s*call:([A-Za-z0-9_\-\.]+)\s*(\{.*?\})\s*<tool_call\|>", re.DOTALL)
SPECIAL_RE = re.compile(r"<\|?[a-z_\"]+\|?>")


def gemma_args_to_json(s: str):
    """Convert Gemma tool-call argument syntax into a Python dict."""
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
        # tolerate trailing commas
        try:
            return json.loads(re.sub(r",\s*([}\]])", r"\1", body))
        except Exception:
            return {"_unparsed": s}


def clean_content(text: str) -> str:
    s = re.sub(r"<\|channel>thought.*?<channel\|>", "", text, flags=re.DOTALL)
    s = CALL_RE.sub("", s)
    s = s.split("<|tool_response>")[0]
    s = SPECIAL_RE.sub("", s)
    return s.strip()


def decode_image(url: str):
    if url.startswith("data:"):
        _, b64 = url.split(",", 1)
        img = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGB")
        img.thumbnail((896, 896), Image.Resampling.LANCZOS)
        return img
    return None


def to_gemma_conversation(messages):
    conv = []
    images = []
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
                        img = decode_image((p.get("image_url") or {}).get("url", ""))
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
                tmsg["name"] = m.get("name")
            conv.append(tmsg)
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
            self._send_json(200, {"ok": True, "model": MODEL_NAME, "native_tools": True,
                                  "vram_allocated_gb": round(torch.cuda.memory_allocated() / 1e9, 2)})
        else:
            self._send_json(404, {"error": "not found"})

    def do_POST(self):
        if self.path != "/v1/chat/completions":
            self._send_json(404, {"error": "not found"})
            return
        try:
            body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", "0"))).decode("utf-8"))
            self._send_json(200, self.generate(body))
        except Exception as e:
            self._send_json(500, {"error": f"{type(e).__name__}: {e}"})

    def generate(self, body):
        messages = body.get("messages", [])
        tools = body.get("tools") or None
        tool_choice = body.get("tool_choice", "auto")
        max_tokens = int(body.get("max_tokens", 1200))
        temperature = float(body.get("temperature", 0.2))
        t0 = time.time()
        with LOCK:
            conv, images = to_gemma_conversation(messages)
            kwargs = {"tokenize": False, "add_generation_prompt": True, "enable_thinking": False}
            if tools:
                kwargs["tools"] = tools
            prompt = PROCESSOR.apply_chat_template(conv, **kwargs)
            proc = {"text": [prompt], "return_tensors": "pt", "add_special_tokens": False}
            if images:
                proc["images"] = images
            inputs = PROCESSOR(**proc).to("cuda")
            in_len = inputs["input_ids"].shape[1]
            gen = {"max_new_tokens": max_tokens, "do_sample": temperature > 0.05, "use_cache": True,
                   "eos_token_id": STOP_IDS}
            if temperature > 0.05:
                gen["temperature"] = temperature
                gen["top_p"] = 0.9
            if tool_choice == "none" or not tools:
                gen["bad_words_ids"] = [[TOOL_CALL_OPEN_ID]]
            with torch.no_grad():
                out = MODEL.generate(**inputs, **gen)
            ids = out[0, in_len:]
            raw = PROCESSOR.tokenizer.decode(ids, skip_special_tokens=False)
        calls = []
        for name, argstr in CALL_RE.findall(raw):
            calls.append({"id": "call_" + uuid.uuid4().hex[:10], "type": "function",
                          "function": {"name": name, "arguments": json.dumps(gemma_args_to_json(argstr))}})
        content = clean_content(raw)
        return {
            "id": f"local-{int(time.time() * 1000)}",
            "object": "chat.completion",
            "model": MODEL_NAME,
            "choices": [{"index": 0, "message": {"role": "assistant", "content": content, "tool_calls": calls},
                         "finish_reason": "tool_calls" if calls else "stop"}],
            "usage": {"prompt_tokens": int(in_len), "completion_tokens": int(ids.shape[0])},
            "latency_ms": round((time.time() - t0) * 1000),
            "raw": raw[:6000],
        }


def main():
    global MODEL, PROCESSOR, MODEL_NAME, STOP_IDS, TOOL_CALL_OPEN_ID
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", required=True)
    ap.add_argument("--lora-path", default="")
    ap.add_argument("--load-in-4bit", action="store_true")
    ap.add_argument("--max-seq-len", type=int, default=8192)
    ap.add_argument("--port", type=int, default=8766)
    args = ap.parse_args()
    MODEL_NAME = args.lora_path or args.model
    print(f"Loading {args.model} (4bit={args.load_in_4bit})...", flush=True)
    MODEL, PROCESSOR = FastVisionModel.from_pretrained(args.model, load_in_4bit=args.load_in_4bit, max_seq_length=args.max_seq_len)
    if args.lora_path:
        from peft import PeftModel
        MODEL = PeftModel.from_pretrained(MODEL, args.lora_path)
    FastVisionModel.for_inference(MODEL)
    tok = PROCESSOR.tokenizer
    STOP_IDS = [i for i in {tok.eos_token_id, tok.convert_tokens_to_ids("<turn|>"), tok.convert_tokens_to_ids("<|tool_response>")} if isinstance(i, int) and i >= 0]
    TOOL_CALL_OPEN_ID = tok.convert_tokens_to_ids("<|tool_call>")
    print(f"READY on http://127.0.0.1:{args.port} | stop_ids={STOP_IDS} | tool_call_id={TOOL_CALL_OPEN_ID} | alloc={torch.cuda.memory_allocated()/1e9:.2f} GB", flush=True)
    ThreadingHTTPServer(("127.0.0.1", args.port), Handler).serve_forever()


if __name__ == "__main__":
    main()

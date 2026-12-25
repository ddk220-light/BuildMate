import json
import statistics
from pathlib import Path

from transformers import AutoTokenizer

ROOT = Path(r"D:\AI\BuildMate")
tok = AutoTokenizer.from_pretrained("unsloth/Qwen3-4B-Instruct-2507")
rows = [json.loads(l) for l in (ROOT / "train/studio/gift/train.jsonl").read_text(encoding="utf-8").splitlines() if l.strip()]


def chatml(msgs):
    return "".join(f"<|im_start|>{m['role']}\n{m['content']}<|im_end|>\n" for m in msgs)


prompt_lens, full_lens = [], []
by_stage = {}
for r in rows:
    p = len(tok(chatml(r["messages"][:-1]) + "<|im_start|>assistant\n", add_special_tokens=False)["input_ids"])
    f = len(tok(chatml(r["messages"]), add_special_tokens=False)["input_ids"])
    prompt_lens.append(p)
    full_lens.append(f)
    by_stage.setdefault(r.get("stage", "?"), []).append(p)

def pct(arr, q):
    s = sorted(arr)
    return s[int((len(s) - 1) * q)]

print(json.dumps({
    "rows": len(rows),
    "prompt_p50": pct(prompt_lens, 0.5),
    "prompt_p95": pct(prompt_lens, 0.95),
    "prompt_max": max(prompt_lens),
    "full_p95": pct(full_lens, 0.95),
    "full_max": max(full_lens),
    "over_3072": sum(1 for x in full_lens if x > 3072),
    "stage_counts": {k: len(v) for k, v in by_stage.items()},
    "stage_prompt_p95": {k: pct(v, 0.95) for k, v in by_stage.items()},
}, indent=1))

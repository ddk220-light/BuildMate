"""Render Gemma 4's native tool-calling chat template to learn the exact wire format."""
from transformers import AutoProcessor

p = AutoProcessor.from_pretrained("unsloth/gemma-4-E4B-it")
tools = [
    {
        "type": "function",
        "function": {
            "name": "search_catalog",
            "description": "Search in-stock catalog items.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": "Search text"},
                    "max_price": {"type": "number", "description": "Max price"},
                    "tags": {"type": "array", "items": {"type": "string"}, "description": "Tags"},
                },
                "required": ["query"],
            },
        },
    }
]
msgs = [
    {"role": "system", "content": "You are a shop advisor."},
    {"role": "user", "content": "Find 5mm red LEDs under 50"},
    {
        "role": "assistant",
        "content": "",
        "tool_calls": [
            {"id": "c1", "type": "function", "function": {"name": "search_catalog", "arguments": {"query": "5mm red LED", "max_price": 50, "tags": ["led", "5mm"]}}}
        ],
    },
    {"role": "tool", "tool_call_id": "c1", "content": '{"ok": true, "data": {"items": [{"id": "1", "title": "Red LED"}]}}'},
    {"role": "assistant", "content": "Here is a red LED."},
]
print("=== GEN PROMPT WITH TOOLS ===")
print(repr(p.apply_chat_template(msgs[:2], tools=tools, tokenize=False, add_generation_prompt=True, enable_thinking=False)))
print("\n=== FULL CONVERSATION ===")
print(repr(p.apply_chat_template(msgs, tools=tools, tokenize=False, add_generation_prompt=False, enable_thinking=False)))
print("\n=== AFTER TOOL RESPONSE (gen prompt) ===")
print(repr(p.apply_chat_template(msgs[:4], tools=tools, tokenize=False, add_generation_prompt=True, enable_thinking=False)))
tok = p.tokenizer
for t in ["<|tool_call>", "<tool_call|>", "<|tool_response>", "<tool_response|>", '<|"|>', "<|tool>", "<tool|>"]:
    ids = tok.convert_tokens_to_ids(t)
    print(t, "->", ids)

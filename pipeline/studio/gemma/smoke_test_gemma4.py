import unsloth  # MUST be imported first
import argparse
import gc
import torch
from PIL import Image
from unsloth import FastVisionModel


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--model", required=True)
    p.add_argument("--no-4bit", action="store_true")
    p.add_argument("--test-peft", action="store_true")
    args = p.parse_args()

    print(f"=== Loading {args.model} (4bit={not args.no_4bit}) ===")
    model, processor = FastVisionModel.from_pretrained(
        args.model,
        load_in_4bit=not args.no_4bit,
        max_seq_length=4096,
    )
    FastVisionModel.for_inference(model)
    print(f"Loaded! alloc={torch.cuda.memory_allocated()/1e9:.2f} GB reserved={torch.cuda.memory_reserved()/1e9:.2f} GB")
    print(f"Processor={type(processor).__name__} Tokenizer={type(processor.tokenizer).__name__}")

    # 1. Text template check
    msgs_txt = [{"role": "user", "content": [{"type": "text", "text": 'Return ONLY JSON: {"ok": true, "msg": "hi"}'}]}]
    for kw in ({"enable_thinking": False}, {}):
        try:
            rendered = processor.apply_chat_template(msgs_txt, tokenize=False, add_generation_prompt=True, **kw)
            print(f"TEMPLATE kw={kw} -> {rendered[-180:]!r}")
        except Exception as e:
            print(f"TEMPLATE kw={kw} ERR: {e}")

    # 2. Text-only JSON generation
    prompt_txt = processor.apply_chat_template(msgs_txt, tokenize=False, add_generation_prompt=True, enable_thinking=False)
    inp_t = processor(text=[prompt_txt], return_tensors="pt").to("cuda")
    with torch.no_grad():
        out_t = model.generate(**inp_t, max_new_tokens=100, do_sample=False)
    gen_t = processor.tokenizer.decode(out_t[0, inp_t["input_ids"].shape[1]:], skip_special_tokens=False)
    print(f"TEXT GEN RAW: {gen_t[:300]!r}")

    # 3. Multimodal generation
    img = Image.open("d:/AI/BuildMate/research/gemma-data/test_images/vacation_colorful.jpg").convert("RGB")
    msgs_img = [{"role": "user", "content": [
        {"type": "image", "image": img},
        {"type": "text", "text": "In 1 short sentence, describe this photo and say if it is bright and colorful."},
    ]}]
    prompt_img = processor.apply_chat_template(msgs_img, tokenize=False, add_generation_prompt=True, enable_thinking=False)
    inp_i = processor(text=[prompt_img], images=[img], return_tensors="pt").to("cuda")
    with torch.no_grad():
        out_i = model.generate(**inp_i, max_new_tokens=120, do_sample=False)
    gen_i = processor.tokenizer.decode(out_i[0, inp_i["input_ids"].shape[1]:], skip_special_tokens=False)
    print(f"IMG GEN RAW: {gen_i[:320]!r}")
    print(f"Peak VRAM: {torch.cuda.max_memory_reserved()/1e9:.2f} GB")

    # 4. Optional PEFT attach test
    if args.test_peft:
        print("Testing PEFT attach...")
        try:
            _ = FastVisionModel.get_peft_model(
                model,
                finetune_vision_layers=False,
                finetune_language_layers=True,
                r=16,
                lora_alpha=16,
                use_gradient_checkpointing="unsloth",
            )
            print("PEFT ATTACH OK!")
        except Exception as e:
            print(f"PEFT ATTACH ERR: {type(e).__name__}: {e}")

    del model, processor
    gc.collect()
    torch.cuda.empty_cache()


if __name__ == "__main__":
    main()

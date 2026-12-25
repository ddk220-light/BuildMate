import os
import subprocess
import time
import urllib.request
import modal

APP_NAME = "buildmate-model-studio-llm"
VOLUME_NAME = "studio-models"
SECRET_NAME = "studio-llm-secret"
BASE_MODEL_ID = "Qwen/Qwen3-4B-Instruct-2507"
MODELS_DIR = "/models"
BASE_DIR = f"{MODELS_DIR}/base"
LORAS_DIR = f"{MODELS_DIR}/loras"
PORT = 8000

ADAPTERS = [
    "zocivoci-v1",
    "lemonade-v1",
    "confetti-v1",
    "robocraze-v1",
    "pimoroni-v1",
    "gift-skill-v1",
]

app = modal.App(APP_NAME)
model_volume = modal.Volume.from_name(VOLUME_NAME, create_if_missing=True)

# Official vLLM OpenAI-compatible server image (ALWAYS clear ENTRYPOINT for Modal runner!)
image = (
    modal.Image.from_registry("vllm/vllm-openai:latest", add_python="3.11")
    .entrypoint([])
    .pip_install("huggingface_hub>=0.30.0")
)


@app.function(
    image=image,
    gpu="L4",  # Locked to L4 (~$0.80/hr) for predictable cost; one container serves ALL store adapters
    volumes={MODELS_DIR: model_volume},
    secrets=[modal.Secret.from_name(SECRET_NAME)],
    scaledown_window=180,  # Scale to $0 after 3 minutes idle
    timeout=900,
)
@modal.concurrent(max_inputs=16)
@modal.web_server(port=PORT, startup_timeout=300)
def serve():
    from huggingface_hub import snapshot_download

    os.makedirs(BASE_DIR, exist_ok=True)
    # Download shared Qwen3-4B-Instruct-2507 base once into persistent Modal Volume
    cfg_path = os.path.join(BASE_DIR, "config.json")
    if not os.path.exists(cfg_path):
        print(f"Downloading base model {BASE_MODEL_ID} -> {BASE_DIR} ...")
        snapshot_download(repo_id=BASE_MODEL_ID, local_dir=BASE_DIR)
        model_volume.commit()
        print("Base model committed to persistent volume.")

    # Attach every uploaded store LoRA adapter
    lora_args = []
    for name in ADAPTERS:
        p = os.path.join(LORAS_DIR, name)
        if os.path.exists(os.path.join(p, "adapter_config.json")):
            lora_args.append(f"{name}={p}")
        else:
            print(f"WARN: LoRA adapter missing at {p}, skipping.")

    api_key = os.environ.get("STUDIO_API_KEY", "").strip()
    cmd = [
        "vllm",
        "serve",
        BASE_DIR,
        "--served-model-name",
        "base",
        "--host",
        "0.0.0.0",
        "--port",
        str(PORT),
        "--dtype",
        "bfloat16",
        "--max-model-len",
        "4096",
        "--gpu-memory-utilization",
        "0.88",
        "--enable-prefix-caching",
        "--enforce-eager",
    ]
    if lora_args:
        cmd.extend(["--enable-lora", "--max-lora-rank", "32", "--max-loras", "7", "--lora-modules", *lora_args])
    if api_key:
        cmd.extend(["--api-key", api_key])

    print("Launching vLLM multi-LoRA:", " ".join(cmd))
    proc = subprocess.Popen(cmd)

    # Block until vLLM /health returns 200 so Modal never routes to a cold half-loaded container
    deadline = time.time() + 270
    while time.time() < deadline:
        if proc.poll() is not None:
            raise RuntimeError(f"vLLM exited early with code {proc.returncode}")
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{PORT}/health", timeout=2) as resp:
                if resp.status == 200:
                    print(f"vLLM multi-LoRA ready with adapters: {lora_args}")
                    return
        except Exception:
            pass
        time.sleep(1.0)
    raise TimeoutError("Timed out waiting for vLLM /health to return 200")

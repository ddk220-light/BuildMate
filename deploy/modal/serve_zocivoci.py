import os
import shutil
import subprocess
import time
import urllib.request
import modal

APP_NAME = "zocivoci-advisor-llm"
VOLUME_NAME = "zocivoci-models"
SECRET_NAME = "zocivoci-advisor-secret"
MODEL_FILENAME = "zocivoci-advisor-q4_k_m.gguf"
MODELS_DIR = "/models"
PORT = 8000

app = modal.App(APP_NAME)
model_volume = modal.Volume.from_name(VOLUME_NAME, create_if_missing=True)

# Official prebuilt llama.cpp CUDA server image (clear ENTRYPOINT so Modal's Python runner launches cleanly)
image = (
    modal.Image.from_registry(
        "ghcr.io/ggml-org/llama.cpp:server-cuda",
        add_python="3.11",
    )
    .entrypoint([])
)


@app.function(
    image=image,
    gpu=["T4", "L4", "A10"],
    volumes={MODELS_DIR: model_volume},
    secrets=[modal.Secret.from_name(SECRET_NAME)],
    scaledown_window=180,  # Scale to $0 after 3 minutes of inactivity
    timeout=600,
)
@modal.concurrent(max_inputs=8)
@modal.web_server(port=PORT, startup_timeout=180)
def serve():
    model_path = os.path.join(MODELS_DIR, MODEL_FILENAME)
    if not os.path.exists(model_path):
        raise FileNotFoundError(
            f"Missing {model_path}. Upload it first with: "
            f"modal volume put {VOLUME_NAME} train/zocivoci/outputs/gguf/{MODEL_FILENAME} /{MODEL_FILENAME}"
        )

    server_bin = shutil.which("llama-server") or "/app/llama-server"
    api_key = os.environ.get("ADVISOR_API_KEY", "").strip()

    cmd = [
        server_bin,
        "-m",
        model_path,
        "--alias",
        "zocivoci-advisor",
        "--host",
        "0.0.0.0",
        "--port",
        str(PORT),
        "-ngl",
        "99",
        "-c",
        "8192",
        "--parallel",
        "2",
        "--chat-template",
        "chatml",
        "--reasoning-format",
        "none",
    ]
    if api_key:
        cmd.extend(["--api-key", api_key])

    print(f"Starting llama-server ({server_bin}) for {model_path} on port {PORT}...")
    proc = subprocess.Popen(cmd)

    # Wait until llama-server finishes loading weights (/health -> 200) before Modal routes traffic
    deadline = time.time() + 150
    while time.time() < deadline:
        if proc.poll() is not None:
            raise RuntimeError(f"llama-server exited early with code {proc.returncode}")
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{PORT}/health", timeout=2) as resp:
                if resp.status == 200:
                    print("llama-server is ready (HTTP 200 /health)!")
                    return
        except Exception:
            pass
        time.sleep(0.5)
    raise TimeoutError("Timed out waiting for llama-server /health to return 200")

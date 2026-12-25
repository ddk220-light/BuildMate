param(
  [string]$StateApiKey = "",
  [string]$StudioApiKey = ""
)

$ErrorActionPreference = "Stop"
$ModalExe = Join-Path $PSScriptRoot "..\modal\.venv\Scripts\modal.exe"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..")

if (-not $StateApiKey) {
  $b = New-Object byte[] 24
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
  $StateApiKey = "bms_" + ([Convert]::ToBase64String($b) -replace '[^a-zA-Z0-9]', '').Substring(0, 28)
}
if (-not $StudioApiKey) {
  $b = New-Object byte[] 24
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
  $StudioApiKey = "bml_" + ([Convert]::ToBase64String($b) -replace '[^a-zA-Z0-9]', '').Substring(0, 28)
}

Write-Host "1/4 Uploading 5 LoRA adapters to Modal Volume 'studio-models'..."
& $ModalExe volume create studio-models 2>$null | Out-Null
foreach ($slug in @("zocivoci", "lemonade", "confetti", "robocraze", "pimoroni")) {
  $loraDir = Join-Path $RepoRoot "train\studio\$slug\lora_v1"
  if (-not (Test-Path (Join-Path $loraDir "adapter_config.json"))) {
    throw "Missing adapter_config.json in $loraDir"
  }
  Write-Host "  Uploading $slug-v1..."
  & $ModalExe volume put studio-models $loraDir "/loras/$slug-v1" --force
}

Write-Host "2/4 Creating Modal secrets..."
& $ModalExe secret create studio-state-secret "STATE_API_KEY=$StateApiKey" --force
& $ModalExe secret create studio-llm-secret "STUDIO_API_KEY=$StudioApiKey" --force

Write-Host "3/4 Deploying Modal State service (CPU + modal.Dict)..."
& $ModalExe deploy (Join-Path $PSScriptRoot "serve_state.py")

Write-Host "4/4 Deploying Modal vLLM Multi-LoRA GPU service..."
& $ModalExe deploy (Join-Path $PSScriptRoot "serve_multilora.py")

Write-Host ""
Write-Host "=== STUDIO SECRETS ==="
Write-Host "STATE_API_KEY=$StateApiKey"
Write-Host "STUDIO_API_KEY=$StudioApiKey"

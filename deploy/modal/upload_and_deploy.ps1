param(
  [string]$ModalExe = "",
  [string]$ApiKey = ""
)

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$GgufPath = Join-Path $RepoRoot "train\zocivoci\outputs\gguf\zocivoci-advisor-q4_k_m.gguf"
$ServePy  = Join-Path $PSScriptRoot "serve_zocivoci.py"

if (-not $ModalExe) {
  $venvModal = Join-Path $PSScriptRoot ".venv\Scripts\modal.exe"
  if (Test-Path $venvModal) { $ModalExe = $venvModal } else { $ModalExe = "modal" }
}

if (-not (Test-Path $GgufPath)) {
  throw "GGUF file not found at $GgufPath. Run train/zocivoci/train_lora.py first."
}

if (-not $ApiKey) {
  $bytes = New-Object byte[] 24
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  $ApiKey = "zv_" + ([Convert]::ToBase64String($bytes) -replace '[^a-zA-Z0-9]', '').Substring(0, 28)
}

Write-Host "1/3 Ensuring Modal Volume 'zocivoci-models' and uploading 2.50 GB GGUF..."
& $ModalExe volume create zocivoci-models 2>$null | Out-Null
& $ModalExe volume put zocivoci-models $GgufPath /zocivoci-advisor-q4_k_m.gguf --force

Write-Host "2/3 Creating/updating Modal Secret 'zocivoci-advisor-secret'..."
& $ModalExe secret create zocivoci-advisor-secret "ADVISOR_API_KEY=$ApiKey" --force

Write-Host "3/3 Deploying Modal Serverless GPU service..."
& $ModalExe deploy $ServePy

Write-Host ""
Write-Host "=== SAVE THESE FOR VERCEL ENV VARS ==="
Write-Host "LLM_API_KEY=$ApiKey"
Write-Host "LLM_MODEL=zocivoci-advisor"
Write-Host "LLM_BASE_URL=<copy the *.modal.run URL printed above>/v1"

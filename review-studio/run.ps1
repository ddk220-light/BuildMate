param(
    [ValidateSet('build', 'start', 'stop', 'status', 'test')]
    [string]$Mode = 'start',
    [int]$Port = 4317,
    [string]$DataRoot = ''
)
$ErrorActionPreference = 'Stop'
$reviewProject = Split-Path $PSScriptRoot -Parent
$reviewRunDir = Join-Path $PSScriptRoot '.run'
$reviewPidFile = Join-Path $reviewRunDir "server-$Port.json"
$reviewNode = $env:REVIEW_NODE
if (-not $reviewNode) {
    $reviewNode = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe'
}
if (-not (Test-Path -LiteralPath $reviewNode)) {
    throw 'Set REVIEW_NODE to a Node.js 22.12+ or 24 executable, then rerun.'
}
$reviewNodeVersion = [version]((& $reviewNode --version).TrimStart('v'))
if ($reviewNodeVersion -lt [version]'22.12.0') { throw 'Review Studio requires Node.js 22.12+.' }
New-Item -ItemType Directory -Force -Path $reviewRunDir | Out-Null

function Read-ReviewProcess {
    if (-not (Test-Path -LiteralPath $reviewPidFile)) { return $null }
    $saved = Get-Content -Raw -LiteralPath $reviewPidFile | ConvertFrom-Json
    $process = Get-Process -Id $saved.pid -ErrorAction SilentlyContinue
    if ($process -and $process.StartTime.ToUniversalTime().Ticks -eq ([datetime]$saved.startedAt).ToUniversalTime().Ticks) { return $process }
    return $null
}

Push-Location $reviewProject
try {
    if ($Mode -eq 'build') {
        & $reviewNode 'node_modules/typescript/bin/tsc' -p 'review-studio/tsconfig.json'
        if ($LASTEXITCODE -ne 0) { throw 'Review Studio typecheck failed.' }
        & $reviewNode 'node_modules/vite/bin/vite.js' build --config 'review-studio/vite.config.ts'
        if ($LASTEXITCODE -ne 0) { throw 'Review Studio client build failed.' }
        exit 0
    }
    if ($Mode -eq 'test') {
        $reviewTests = @(Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot 'server') -Filter '*.test.ts' | ForEach-Object { $_.FullName })
        if ($reviewTests.Count -eq 0) { throw 'No review tests found.' }
        & $reviewNode --import tsx --test @reviewTests
        if ($LASTEXITCODE -ne 0) { throw 'Review Studio tests failed.' }
        exit 0
    }
    $running = Read-ReviewProcess
    if ($Mode -eq 'status') {
        if ($running) { Write-Output "Review Studio process $($running.Id): http://127.0.0.1:$Port" }
        else { Write-Output "Review Studio is not running on managed port $Port." }
        exit 0
    }
    if ($Mode -eq 'stop') {
        if ($running) { Stop-Process -Id $running.Id; Write-Output "Stopped Review Studio process $($running.Id)." }
        if (Test-Path -LiteralPath $reviewPidFile) { Remove-Item -LiteralPath $reviewPidFile }
        exit 0
    }
    if ($running) { Write-Output "Already running: http://127.0.0.1:$Port"; exit 0 }
    if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'dist/client/index.html'))) { throw 'Build first: .\review-studio\run.ps1 -Mode build' }
    $env:REVIEW_PORT = "$Port"
    $env:REVIEW_PROJECT_ROOT = $reviewProject
    if (-not $DataRoot) { $DataRoot = Join-Path $reviewProject 'research/retailer-review/adafruit-pi-20260907' }
    $env:REVIEW_DATA_ROOT = $DataRoot
    $reviewProcess = Start-Process -FilePath $reviewNode -ArgumentList @('--import', 'tsx', 'review-studio/server/index.ts') -WorkingDirectory $reviewProject -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $reviewRunDir "server-$Port.stdout.log") -RedirectStandardError (Join-Path $reviewRunDir "server-$Port.stderr.log")
    @{ pid = $reviewProcess.Id; startedAt = $reviewProcess.StartTime.ToUniversalTime().ToString('o'); port = $Port; dataRoot = $DataRoot } | ConvertTo-Json | Set-Content -LiteralPath $reviewPidFile -Encoding UTF8
    Write-Output "Started Review Studio process $($reviewProcess.Id): http://127.0.0.1:$Port"
    Write-Output "Review data: $DataRoot"
} finally {
    Pop-Location
}

$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
Write-Host 'Preparing Miami GLB assets for VS Code Live Server...' -ForegroundColor Cyan
$python = Get-Command py -ErrorAction SilentlyContinue
if (-not $python) {
    throw 'Python launcher "py" was not found. Install Python 3, then run this script again.'
}
& py .\prepare_assets.py
if ($LASTEXITCODE -ne 0) {
    throw "GLB preparation failed with exit code $LASTEXITCODE."
}
Write-Host ''
Write-Host 'READY: Open index.html in VS Code and click Go Live.' -ForegroundColor Green

# Quick ngrok installer for Windows
Write-Host "Installing ngrok..." -ForegroundColor Cyan

# Create directory
$ngrokDir = "C:\ngrok"
if (-not (Test-Path $ngrokDir)) {
    New-Item -ItemType Directory -Path $ngrokDir | Out-Null
}

# Download ngrok
Write-Host "Downloading ngrok..." -ForegroundColor Yellow
$ngrokUrl = "https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-windows-amd64.zip"
$zipPath = "$ngrokDir\ngrok.zip"

try {
    Invoke-WebRequest -Uri $ngrokUrl -OutFile $zipPath
    Write-Host "✅ Download complete!" -ForegroundColor Green
}
catch {
    Write-Host "❌ Download failed. Please download manually from: https://ngrok.com/download" -ForegroundColor Red
    exit 1
}

# Extract
Write-Host "Extracting..." -ForegroundColor Yellow
Expand-Archive -Path $zipPath -DestinationPath $ngrokDir -Force
Remove-Item $zipPath

Write-Host "✅ ngrok installed to: $ngrokDir" -ForegroundColor Green

# Add to PATH for current session
$env:Path += ";$ngrokDir"

Write-Host ""
Write-Host "To use ngrok, run:" -ForegroundColor Cyan
Write-Host "  cd $ngrokDir" -ForegroundColor White
Write-Host "  .\ngrok http 8080" -ForegroundColor White
Write-Host ""
Write-Host "Or add C:\ngrok to your PATH permanently." -ForegroundColor Yellow

# Test
Write-Host ""
Write-Host "Testing ngrok..." -ForegroundColor Yellow
& "$ngrokDir\ngrok.exe" version

Write-Host ""
Write-Host "✅ Installation complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next step: Run ngrok" -ForegroundColor Cyan
Write-Host "  .\ngrok http 8080" -ForegroundColor White

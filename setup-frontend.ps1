$env:Path = "C:\Program Files\nodejs;" + $env:Path
Set-Location "D:\Coding\E-Arsip\frontend"
Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow

& "C:\Program Files\nodejs\npm.cmd" install

if ($LASTEXITCODE -eq 0) {
    Write-Host "Frontend dependencies installed successfully!" -ForegroundColor Green
} else {
    Write-Host "npm install failed with exit code: $LASTEXITCODE" -ForegroundColor Red
}

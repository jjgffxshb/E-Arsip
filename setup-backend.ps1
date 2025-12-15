$env:Path = "C:\Program Files\nodejs;" + $env:Path
Set-Location "D:\Coding\E-Arsip\backend"
Write-Host "Installing backend dependencies..." -ForegroundColor Yellow

# Remove existing node_modules if exists
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue
}

# Run npm install
& "C:\Program Files\nodejs\npm.cmd" install

if ($LASTEXITCODE -eq 0) {
    Write-Host "Dependencies installed successfully!" -ForegroundColor Green
    
    Write-Host "Generating Prisma client..." -ForegroundColor Yellow
    & "C:\Program Files\nodejs\npx.cmd" prisma generate
    
    Write-Host "Setup complete!" -ForegroundColor Green
} else {
    Write-Host "npm install failed with exit code: $LASTEXITCODE" -ForegroundColor Red
}

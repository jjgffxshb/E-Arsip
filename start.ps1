# E-Arsip Startup Script
# Jalankan dengan: powershell -ExecutionPolicy Bypass -File start.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   E-Arsip - Startup Script" -ForegroundColor Cyan
Write-Host "   Permendagri No. 1 Tahun 2023" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
$nodeExists = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeExists) {
    Write-Host "ERROR: Node.js tidak ditemukan!" -ForegroundColor Red
    Write-Host "Silakan install Node.js dari https://nodejs.org/" -ForegroundColor Red
    Write-Host "Setelah install, restart terminal dan jalankan script ini lagi." -ForegroundColor Yellow
    exit 1
}
Write-Host "Node.js: $(node --version)" -ForegroundColor Green

# Check Docker
Write-Host "Checking Docker..." -ForegroundColor Yellow
$dockerExists = Get-Command docker -ErrorAction SilentlyContinue
if (-not $dockerExists) {
    Write-Host "WARNING: Docker tidak ditemukan di PATH" -ForegroundColor Yellow
    Write-Host "Pastikan Docker Desktop berjalan dan tambahkan ke PATH" -ForegroundColor Yellow
} else {
    Write-Host "Docker: $(docker --version)" -ForegroundColor Green
}

# Start Docker services
Write-Host ""
Write-Host "Starting Docker services (PostgreSQL, Redis, MinIO)..." -ForegroundColor Yellow
docker-compose up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "WARNING: Docker services gagal start. Pastikan Docker Desktop berjalan." -ForegroundColor Yellow
}

# Wait for database
Write-Host "Waiting for database to be ready (10 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Setup Backend
Write-Host ""
Write-Host "Setting up Backend..." -ForegroundColor Yellow
Set-Location -Path "backend"

Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
npm install

Write-Host "Generating Prisma client..." -ForegroundColor Yellow
npx prisma generate

Write-Host "Running database migrations..." -ForegroundColor Yellow
npx prisma migrate dev --name init

Write-Host "Seeding database..." -ForegroundColor Yellow
npx prisma db seed

Set-Location -Path ".."

# Setup Frontend
Write-Host ""
Write-Host "Setting up Frontend..." -ForegroundColor Yellow
Set-Location -Path "frontend"

Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
npm install

Set-Location -Path ".."

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Untuk menjalankan aplikasi, buka 2 terminal:" -ForegroundColor Cyan
Write-Host ""
Write-Host "Terminal 1 (Backend):" -ForegroundColor Yellow
Write-Host "  cd D:\Coding\E-Arsip\backend" -ForegroundColor White
Write-Host "  npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Terminal 2 (Frontend):" -ForegroundColor Yellow
Write-Host "  cd D:\Coding\E-Arsip\frontend" -ForegroundColor White
Write-Host "  npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Akses aplikasi di: http://localhost:3000" -ForegroundColor Green
Write-Host "API Docs di: http://localhost:3001/api/docs" -ForegroundColor Green
Write-Host ""
Write-Host "Demo Login:" -ForegroundColor Cyan
Write-Host "  Email: superadmin@pemda.go.id" -ForegroundColor White
Write-Host "  Password: password123" -ForegroundColor White

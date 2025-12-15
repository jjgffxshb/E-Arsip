@echo off
echo ========================================
echo    E-Arsip - Startup Script
echo    Permendagri No. 1 Tahun 2023
echo ========================================
echo.

REM Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ERROR: Node.js tidak ditemukan!
    echo Silakan install Node.js dari https://nodejs.org/
    pause
    exit /b 1
)
echo Node.js found!

REM Check Docker
where docker >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo WARNING: Docker tidak ditemukan di PATH
    echo Pastikan Docker Desktop berjalan
) else (
    echo Docker found!
)

echo.
echo Starting Docker services...
docker-compose up -d

echo Waiting for database (10 seconds)...
timeout /t 10 /nobreak >nul

echo.
echo Setting up Backend...
cd backend
call npm install
call npx prisma generate
call npx prisma migrate dev --name init
call npx prisma db seed
cd ..

echo.
echo Setting up Frontend...
cd frontend
call npm install
cd ..

echo.
echo ========================================
echo    Setup Complete!
echo ========================================
echo.
echo Untuk menjalankan, buka 2 terminal:
echo.
echo Terminal 1 (Backend):
echo   cd D:\Coding\E-Arsip\backend
echo   npm run dev
echo.
echo Terminal 2 (Frontend):
echo   cd D:\Coding\E-Arsip\frontend
echo   npm run dev
echo.
echo Akses: http://localhost:3000
echo Login: superadmin@pemda.go.id / password123
echo.
pause

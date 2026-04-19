@echo off
setlocal EnableExtensions EnableDelayedExpansion
title Wasco OS - First-time Setup
color 0F

echo ============================================================
echo   Wasco OS - First-time Setup
echo ============================================================
echo.

rem ─── Check Node.js ─────────────────────────────────────────
where node >nul 2>&1
if errorlevel 1 (
  echo [!] Node.js is not installed.
  echo.
  echo Please download and install Node.js 20 LTS from:
  echo   https://nodejs.org
  echo.
  echo After installing, close this window and double-click wasco-setup.bat again.
  echo.
  pause
  exit /b 1
)

for /f "tokens=*" %%v in ('node --version') do set NODE_VER=%%v
set NODE_MAJOR=!NODE_VER:v=!
for /f "tokens=1 delims=." %%a in ("!NODE_MAJOR!") do set NODE_MAJOR=%%a
if !NODE_MAJOR! LSS 20 (
  echo [!] Node.js !NODE_VER! is too old. Need v20 or newer.
  echo   Uninstall current Node.js then install latest LTS from https://nodejs.org
  pause
  exit /b 1
)
echo [OK] Node.js !NODE_VER! is installed.

rem ─── Check Git ────────────────────────────────────────────
where git >nul 2>&1
if errorlevel 1 (
  echo [!] Git is not installed.
  echo.
  echo Please download and install Git from:
  echo   https://git-scm.com/download/win
  echo.
  echo After installing, close this window and double-click wasco-setup.bat again.
  echo.
  pause
  exit /b 1
)

for /f "tokens=*" %%v in ('git --version') do set GIT_VER=%%v
echo [OK] !GIT_VER! is installed.
echo.

rem ─── Create .env from .env.example if missing ─────────────
if not exist ".env" (
  if exist ".env.example" (
    copy ".env.example" ".env" >nul
    echo [OK] Created .env from .env.example
    echo.
    echo ============================================================
    echo   Notepad will open with your .env in a moment.
    echo   Fill in the required fields, save ^(Ctrl+S^), and close Notepad.
    echo ============================================================
    pause
    start /wait notepad ".env"
  ) else (
    echo [!] .env.example is missing - something is wrong with the download.
    pause
    exit /b 1
  )
) else (
  echo [OK] .env already exists - keeping your settings.
)

rem ─── Install npm packages ─────────────────────────────────
echo.
echo [..] Installing packages (this takes 2-4 minutes the first time)...
call npm install --no-fund --no-audit
if errorlevel 1 (
  echo [X] npm install failed. See messages above.
  pause
  exit /b 1
)
echo [OK] Packages installed.

rem ─── Generate Prisma client + apply migrations ────────────
echo.
echo [..] Preparing database...
call npx prisma generate
if errorlevel 1 (
  echo [X] prisma generate failed.
  pause
  exit /b 1
)
call npx prisma migrate deploy
if errorlevel 1 (
  echo [X] prisma migrate failed.
  pause
  exit /b 1
)
echo [OK] Database ready.

rem ─── Seed initial data (owner user + case study) ──────────
echo.
echo [..] Seeding initial data...
call npx tsx prisma/seed.ts
if errorlevel 1 (
  echo [!] Seeding reported an issue but we can continue.
)

rem ─── Build the app ────────────────────────────────────────
echo.
echo [..] Building the app (1-3 minutes)...
call npm run build
if errorlevel 1 (
  echo [X] Build failed.
  pause
  exit /b 1
)
echo [OK] Build complete.

echo.
echo ============================================================
echo   Setup finished successfully.
echo.
echo   Next time, just double-click: wasco-start.bat
echo ============================================================
echo.
pause
exit /b 0

@echo off
setlocal EnableExtensions EnableDelayedExpansion
title Wasco OS
color 0F

echo ============================================================
echo   Wasco OS - Starting...
echo ============================================================
echo.

rem ─── Verify Node.js & Git are present ─────────────────────
where node >nul 2>&1
if errorlevel 1 (
  echo [X] Node.js is not installed. Run wasco-setup.bat first.
  pause
  exit /b 1
)
where git >nul 2>&1
if errorlevel 1 (
  echo [X] Git is not installed. Run wasco-setup.bat first.
  pause
  exit /b 1
)

rem ─── Verify .env exists ───────────────────────────────────
if not exist ".env" (
  echo [X] .env is missing. Run wasco-setup.bat first.
  pause
  exit /b 1
)

rem ─── Backup database before anything that might touch it ──
if exist "prisma\dev.db" (
  if not exist "prisma\backups" mkdir "prisma\backups"
  set STAMP=%DATE:~-4,4%-%DATE:~-10,2%-%DATE:~-7,2%_%TIME:~0,2%-%TIME:~3,2%
  set STAMP=!STAMP: =0!
  copy "prisma\dev.db" "prisma\backups\dev-!STAMP!.db" >nul 2>&1
  echo [OK] Database backed up to prisma\backups\dev-!STAMP!.db
)

rem ─── Pull latest from GitHub ──────────────────────────────
echo.
echo [..] Checking for updates from GitHub...
git pull --ff-only
if errorlevel 1 (
  echo [!] Could not pull updates. Continuing with local version.
  echo     If this keeps happening, check your internet connection.
)

rem ─── Install any new packages ─────────────────────────────
echo.
echo [..] Updating packages if needed...
call npm install --no-fund --no-audit --prefer-offline
if errorlevel 1 (
  echo [X] npm install failed.
  pause
  exit /b 1
)

rem ─── Apply any new DB migrations ──────────────────────────
echo.
echo [..] Applying database updates if any...
call npx prisma migrate deploy
if errorlevel 1 (
  echo [X] Database migration failed.
  echo     Your previous database is safely backed up in prisma\backups\
  pause
  exit /b 1
)
call npx prisma generate >nul 2>&1

rem ─── Build fresh ──────────────────────────────────────────
echo.
echo [..] Building the app (30-90 seconds)...
call npm run build
if errorlevel 1 (
  echo [X] Build failed.
  pause
  exit /b 1
)
echo [OK] Build complete.

rem ─── Start the server + open browser ──────────────────────
echo.
echo ============================================================
echo   Wasco OS is starting on http://localhost:3000
echo   Your browser will open in a few seconds.
echo   Keep this window open while you use the app.
echo   To stop the app, close this window or press Ctrl+C.
echo ============================================================
echo.

rem Launch browser 5 seconds after starting
start "" /b cmd /c "timeout /t 5 /nobreak >nul && start http://localhost:3000"

rem Start the production server (stays in foreground)
set NODE_OPTIONS=--max-old-space-size=2048
call npm start

echo.
echo Wasco OS has stopped.
pause
exit /b 0

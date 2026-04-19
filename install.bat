@echo off
setlocal EnableExtensions EnableDelayedExpansion
title Wasco OS - Full Installer
color 0F

rem ─── Auto-elevate to Administrator (C:\wasco-os needs admin) ─
net session >nul 2>&1
if errorlevel 1 (
  echo Requesting administrator access...
  powershell -NoProfile -Command "Start-Process -Verb RunAs -FilePath '%~f0'"
  exit /b 0
)

rem ============================================================
rem  EDIT THIS LINE: replace with your actual GitHub repo URL
rem ============================================================
set "REPO_URL=https://github.com/saifshabsug/wasco-os.git"
rem ============================================================

set "INSTALL_DIR=C:\wasco-os"

echo ============================================================
echo   Wasco OS - Full Installer
echo.
echo   This will:
echo     1. Install Node.js LTS (if missing)
echo     2. Install Git (if missing)
echo     3. Download Wasco OS to:
echo        %INSTALL_DIR%
echo     4. Set up the database
echo     5. Build the app
echo     6. Create a desktop shortcut
echo     7. Open the app in your browser
echo.
echo   Takes about 10 minutes total on a good connection.
echo ============================================================
echo.
pause

rem ─── Step 1/7: check winget availability (not required) ──
echo.
echo [Step 1/7] Checking Windows package manager...
where winget >nul 2>&1
if errorlevel 1 (
  set "HAS_WINGET=0"
  echo [!] winget not available - will use direct downloads as fallback.
) else (
  set "HAS_WINGET=1"
  echo [OK] winget is available.
)

rem ─── Step 2/7: install Node.js LTS ────────────────────────
echo.
echo [Step 2/7] Ensuring Node.js LTS is installed...
where node >nul 2>&1
if errorlevel 1 (
  if "!HAS_WINGET!"=="1" (
    echo     Not found. Installing via winget ^(2-3 minutes^)...
    winget install --id OpenJS.NodeJS.LTS --silent --accept-source-agreements --accept-package-agreements --scope user
    if errorlevel 1 (
      echo     User-scope failed; trying machine-scope...
      winget install --id OpenJS.NodeJS.LTS --silent --accept-source-agreements --accept-package-agreements
    )
  )
  rem Fallback: direct download if winget missing or if it failed
  where node >nul 2>&1
  if errorlevel 1 (
    echo     Downloading Node.js LTS installer directly ^(~30 MB^)...
    powershell -NoProfile -Command "Invoke-WebRequest -Uri 'https://nodejs.org/dist/v20.18.0/node-v20.18.0-x64.msi' -OutFile '%TEMP%\wasco-node.msi' -UseBasicParsing"
    if errorlevel 1 (
      echo [X] Could not download Node.js. Check your internet connection.
      pause
      exit /b 1
    )
    echo     Running Node.js installer silently...
    msiexec /i "%TEMP%\wasco-node.msi" /quiet /norestart
    if errorlevel 1 (
      echo [X] Node.js installer failed. You may need to run as Administrator.
      pause
      exit /b 1
    )
    del /f /q "%TEMP%\wasco-node.msi" >nul 2>&1
  )
) else (
  echo [OK] Node.js is already installed.
)

rem Refresh PATH for this session to find the newly installed tools
set "PATH=%PATH%;%LOCALAPPDATA%\Programs\nodejs;C:\Program Files\nodejs;%LOCALAPPDATA%\Programs\Git\cmd;C:\Program Files\Git\cmd;C:\Program Files\Git\bin"

rem Verify Node now works
where node >nul 2>&1
if errorlevel 1 (
  echo.
  echo [!] Node.js installed but not found in PATH.
  echo     Please close this window, open a NEW cmd window, and run install.bat again.
  pause
  exit /b 1
)
for /f "tokens=*" %%v in ('node --version') do set NODE_VER=%%v
echo [OK] Node.js !NODE_VER!

rem ─── Step 3/7: install Git ────────────────────────────────
echo.
echo [Step 3/7] Ensuring Git is installed...
where git >nul 2>&1
if errorlevel 1 (
  if "!HAS_WINGET!"=="1" (
    echo     Not found. Installing via winget...
    winget install --id Git.Git --silent --accept-source-agreements --accept-package-agreements --scope user
    if errorlevel 1 (
      echo     User-scope failed; trying machine-scope...
      winget install --id Git.Git --silent --accept-source-agreements --accept-package-agreements
    )
  )
  rem Fallback: direct download if winget missing or failed
  where git >nul 2>&1
  if errorlevel 1 (
    echo     Downloading Git for Windows directly ^(~50 MB^)...
    powershell -NoProfile -Command "Invoke-WebRequest -Uri 'https://github.com/git-for-windows/git/releases/download/v2.47.1.windows.1/Git-2.47.1-64-bit.exe' -OutFile '%TEMP%\wasco-git.exe' -UseBasicParsing"
    if errorlevel 1 (
      echo [X] Could not download Git. Check your internet connection.
      pause
      exit /b 1
    )
    echo     Running Git installer silently...
    "%TEMP%\wasco-git.exe" /VERYSILENT /NORESTART /NOCANCEL /SP- /SUPPRESSMSGBOXES /COMPONENTS="icons,ext\reg\shellhere,assoc,assoc_sh"
    if errorlevel 1 (
      echo [X] Git installer failed.
      pause
      exit /b 1
    )
    del /f /q "%TEMP%\wasco-git.exe" >nul 2>&1
  )
) else (
  echo [OK] Git is already installed.
)

rem Refresh PATH again (Git installer may add new paths)
set "PATH=%PATH%;%LOCALAPPDATA%\Programs\Git\cmd;C:\Program Files\Git\cmd"

where git >nul 2>&1
if errorlevel 1 (
  echo.
  echo [!] Git installed but not found in PATH.
  echo     Please close this window, open a NEW cmd window, and run install.bat again.
  pause
  exit /b 1
)
for /f "tokens=*" %%v in ('git --version') do set GIT_VER=%%v
echo [OK] !GIT_VER!

rem ─── Step 4/7: clone or update the repo ───────────────────
echo.
echo [Step 4/7] Downloading Wasco OS from GitHub...
if exist "%INSTALL_DIR%\.git" (
  echo     Found existing install - pulling latest updates...
  pushd "%INSTALL_DIR%"
  git pull --ff-only
  if errorlevel 1 (
    echo [!] git pull failed. You may have local uncommitted changes.
    echo     Continuing with existing version.
  )
  popd
) else (
  if exist "%INSTALL_DIR%" (
    echo [!] Folder %INSTALL_DIR% exists but is not a git repo.
    echo     Please rename or delete it, then run install.bat again.
    pause
    exit /b 1
  )
  git clone "%REPO_URL%" "%INSTALL_DIR%"
  if errorlevel 1 (
    echo [X] git clone failed. Check REPO_URL at the top of install.bat
    echo     and your internet connection.
    pause
    exit /b 1
  )
)

rem Grant full access to the Users group so daily start doesn't need admin
icacls "%INSTALL_DIR%" /grant "Users:(OI)(CI)F" /T >nul 2>&1
icacls "%INSTALL_DIR%" /grant "%USERNAME%:(OI)(CI)F" /T >nul 2>&1

echo [OK] Wasco OS is at %INSTALL_DIR%

rem ─── Step 5/7: run setup inside the repo ──────────────────
echo.
echo [Step 5/7] Setting up the app ^(install + migrate + build^)...
pushd "%INSTALL_DIR%"

if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo.
  echo ============================================================
  echo   IMPORTANT - set your company info.
  echo.
  echo   Notepad will open with .env in a moment. Fill in:
  echo     - SEED_OWNER_EMAIL / SEED_OWNER_PASSWORD
  echo     - NEXT_PUBLIC_COMPANY_* ^(company name, phone, address^)
  echo     - NEXT_PUBLIC_BANK_* ^(your bank details for Proforma^)
  echo     - AUTH_SECRET ^(any long random string^)
  echo.
  echo   Save the file ^(Ctrl+S^) and close Notepad, then press a key.
  echo ============================================================
  pause
  start /wait notepad ".env"
)

echo.
echo [..] npm install ^(takes 2-5 minutes on first run^)...
call npm install --no-fund --no-audit
if errorlevel 1 (
  echo [X] npm install failed.
  popd
  pause
  exit /b 1
)

echo.
echo [..] Preparing database...
call npx prisma generate
call npx prisma migrate deploy
if errorlevel 1 (
  echo [X] Database setup failed.
  popd
  pause
  exit /b 1
)

echo.
echo [..] Creating initial user + case study...
call npx tsx prisma/seed.ts

echo.
echo [..] Building the app ^(1-3 minutes^)...
call npm run build
if errorlevel 1 (
  echo [X] Build failed.
  popd
  pause
  exit /b 1
)

popd
echo [OK] App is ready.

rem ─── Step 6/7: create desktop shortcut ────────────────────
echo.
echo [Step 6/7] Creating desktop shortcut...
powershell -NoProfile -Command ^
  "$s=(New-Object -COM WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\Wasco OS.lnk');" ^
  "$s.TargetPath='%INSTALL_DIR%\wasco-start.bat';" ^
  "$s.WorkingDirectory='%INSTALL_DIR%';" ^
  "$s.Description='Wasco OS - double click to start';" ^
  "$s.Save()"
if exist "%USERPROFILE%\Desktop\Wasco OS.lnk" (
  echo [OK] Shortcut created on Desktop: "Wasco OS"
) else (
  echo [!] Shortcut creation failed, but you can launch manually by
  echo     double-clicking %INSTALL_DIR%\wasco-start.bat
)

rem ─── Step 7/7: launch the app ─────────────────────────────
echo.
echo ============================================================
echo   Installation complete.
echo.
echo   To run the app anytime:
echo     Double-click the "Wasco OS" icon on your Desktop.
echo.
echo   Launching now...
echo ============================================================
echo.
pause

start "" "%INSTALL_DIR%\wasco-start.bat"
exit /b 0

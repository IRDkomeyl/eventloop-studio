@echo off
setlocal EnableExtensions
title EventLoop Studio - Setup and Launcher

rem ============================================================================
rem EventLoop Studio - One-Click Windows Installer & Launcher (SQLite)
rem Zero external DB download required! Uses embedded SQLite + Prisma,
rem Express API (port 4000), Vite Client (port 5173), or optional Docker.
rem ============================================================================

set "NO_OPEN=0"
if /I "%~1"=="--no-open" set "NO_OPEN=1"
if /I "%~1"=="/no-open" set "NO_OPEN=1"

for %%I in ("%~dp0.") do set "ROOT_DIR=%%~fI"
cd /d "%ROOT_DIR%"
if errorlevel 1 goto :FAIL_DIR

echo.
echo ============================================================================
echo   EventLoop Studio - Setup and Launcher
echo   Workspace: "%ROOT_DIR%"
echo ============================================================================
echo.

set "NODE_OK=0"
where node >nul 2>&1
if errorlevel 1 goto :CHECK_DOCKER
where npm >nul 2>&1
if errorlevel 1 goto :CHECK_DOCKER
set "NODE_OK=1"

:CHECK_DOCKER
set "DOCKER_OK=0"
where docker >nul 2>&1
if errorlevel 1 goto :CHECK_PORTS
docker info >nul 2>&1
if errorlevel 1 goto :CHECK_PORTS
set "DOCKER_OK=1"

:CHECK_PORTS
call :CHECK_PORT 4000 PORT_4000
call :CHECK_PORT 5173 PORT_5173

if "%NODE_OK%"=="0" if "%DOCKER_OK%"=="0" goto :ERR_NO_RUNTIME
if "%NODE_OK%"=="0" if "%DOCKER_OK%"=="1" goto :START_DOCKER_AUTO

if "%DOCKER_OK%"=="0" goto :LOCAL_MODE
if "%NO_OPEN%"=="1" goto :LOCAL_MODE
if "%PORT_4000%"=="1" goto :LOCAL_MODE
if "%PORT_5173%"=="1" goto :LOCAL_MODE

echo Docker Desktop and Node.js are both available:
echo   [1] Local Mode  - Instant Node.js + embedded SQLite [Recommended]
echo   [2] Docker Mode - Containers via docker compose up --build
choice /c 12 /n /d 1 /t 8 /m "Choose [1 or 2] (auto-selecting 1 in 8s): "
if errorlevel 2 goto :DOCKER_MODE
goto :LOCAL_MODE

:ERR_NO_RUNTIME
echo [ERROR] Neither Node.js nor a running Docker Desktop daemon was found.
echo         Install Node.js 20+ from https://nodejs.org/
echo         OR start Docker Desktop and re-run setup-and-run.bat.
goto :FAIL

:START_DOCKER_AUTO
echo [INFO] Node.js not found; starting with Docker Compose...
goto :DOCKER_MODE

rem ----------------------------------------------------------------------------
:DOCKER_MODE
rem ----------------------------------------------------------------------------
echo.
echo [Docker] Starting EventLoop Studio with Docker Compose...
if not exist "%ROOT_DIR%\.env" (
  copy /Y "%ROOT_DIR%\.env.example" "%ROOT_DIR%\.env" >nul
  if errorlevel 1 goto :FAIL
  echo [OK] Created .env from .env.example
)
docker compose up --build -d
if errorlevel 1 (
  echo [ERROR] docker compose failed. Check Docker Desktop logs and try again.
  goto :FAIL
)
goto :WAIT_AND_OPEN

rem ----------------------------------------------------------------------------
:LOCAL_MODE
rem ----------------------------------------------------------------------------
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 18 ? 0 : 1)"
if errorlevel 1 (
  echo [ERROR] Node.js 18+ ^(20+ recommended^) is required.
  node -v
  goto :FAIL
)

rem 1. Ensure server\.env exists and points to SQLite
set "WRITE_ENV=0"
if not exist "%ROOT_DIR%\server\.env" set "WRITE_ENV=1"
if exist "%ROOT_DIR%\server\.env" (
  findstr /I /C:"postgresql://" "%ROOT_DIR%\server\.env" >nul 2>&1
  if not errorlevel 1 (
    echo [1/4] Updating legacy PostgreSQL server\.env to SQLite...
    set "WRITE_ENV=1"
  )
)

if "%WRITE_ENV%"=="0" (
  echo [1/4] server\.env is ready.
  goto :INSTALL_DEPS
)

echo [1/4] Writing server\.env for embedded SQLite...
set "EL_ROOT=%ROOT_DIR%"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$q=[char]34; $c=@('PORT=4000','NODE_ENV=development',('CORS_ORIGIN='+$q+'http://localhost:5173,http://127.0.0.1:5173'+$q),'RATE_LIMIT_WINDOW_MS=900000','RATE_LIMIT_MAX=100',('DATABASE_URL='+$q+'file:./dev.db'+$q)) -join [Environment]::NewLine; [System.IO.File]::WriteAllText((Join-Path $env:EL_ROOT 'server\.env'), $c + [Environment]::NewLine, [System.Text.UTF8Encoding]::new($false))"
set "ENV_ERR=%ERRORLEVEL%"
set "EL_ROOT="
if not "%ENV_ERR%"=="0" (
  echo [ERROR] Failed to write server\.env
  goto :FAIL
)
echo [OK] Created server\.env ^(SQLite: server\prisma\dev.db^)

:INSTALL_DEPS
rem 2. Install dependencies when missing or lockfile changed
echo [2/4] Checking npm dependencies...
call :ENSURE_NPM "%ROOT_DIR%\server" "server"
if errorlevel 1 goto :FAIL
call :ENSURE_NPM "%ROOT_DIR%\client" "client"
if errorlevel 1 goto :FAIL

rem 3. Prisma generate, push and seed (skip prisma generate if API is running)
call :CHECK_PORT 4000 PORT_4000
if "%PORT_4000%"=="1" goto :SKIP_PRISMA

echo [3/4] Syncing SQLite database ^(Prisma generate, push, and seed^)...
pushd "%ROOT_DIR%\server"
call npx prisma generate
if errorlevel 1 goto :ERR_PRISMA
call npx prisma db push --skip-generate
if errorlevel 1 goto :ERR_DBPUSH
call npm run db:seed
if errorlevel 1 goto :ERR_SEED
popd
goto :LAUNCH_SERVERS

:SKIP_PRISMA
echo [3/4] Express API is already running on port 4000 - skipping prisma generate.
goto :LAUNCH_SERVERS

:ERR_PRISMA
popd
echo [ERROR] prisma generate failed.
goto :FAIL

:ERR_DBPUSH
popd
echo [ERROR] prisma db push failed. Check server\.env DATABASE_URL="file:./dev.db".
goto :FAIL

:ERR_SEED
popd
echo [ERROR] Database seeding failed.
goto :FAIL

:LAUNCH_SERVERS
rem 4. Launch backend & frontend dev servers
echo [4/4] Launching EventLoop Studio servers...
if "%PORT_4000%"=="1" goto :API_ALREADY_UP
start "EventLoop Studio - API 4000" /D "%ROOT_DIR%\server" cmd /k "npm run dev"
goto :CHECK_CLIENT_START

:API_ALREADY_UP
echo [OK] Backend API already running on port 4000.

:CHECK_CLIENT_START
if "%PORT_5173%"=="1" goto :CLIENT_ALREADY_UP
start "EventLoop Studio - Client 5173" /D "%ROOT_DIR%\client" cmd /k "npm run dev -- --host"
goto :WAIT_AND_OPEN

:CLIENT_ALREADY_UP
echo [OK] Frontend Vite server already running on port 5173.

:WAIT_AND_OPEN
echo.
echo Waiting for API (4000) and Client (5173) to become ready...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$deadline=(Get-Date).AddSeconds(45); $apiOk=$false; $webOk=$false; while ((Get-Date) -lt $deadline) { if (-not $apiOk) { try { $r=Invoke-WebRequest -Uri 'http://localhost:4000/api/health' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { $apiOk=$true } } catch {} }; if (-not $webOk) { try { $r=Invoke-WebRequest -Uri 'http://localhost:5173/' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { $webOk=$true } } catch {} }; if ($apiOk -and $webOk) { exit 0 }; Start-Sleep -Milliseconds 800 }; Write-Error ('Timeout waiting for services: api=' + $apiOk + ', web=' + $webOk); exit 1"
if errorlevel 1 (
  echo [ERROR] Services did not respond in time. Inspect the opened API/Client windows.
  goto :FAIL
)

echo.
echo ============================================================================
echo   EventLoop Studio is READY!
echo   - App (Frontend):  http://localhost:5173
echo   - API Health:      http://localhost:4000/api/health
echo   - Database:        SQLite (server\prisma\dev.db)
echo ============================================================================
echo.

if "%NO_OPEN%"=="1" exit /b 0
start "" "http://localhost:5173"
echo Press any key to close this launcher window (servers stay open in their windows)...
pause >nul
exit /b 0

rem ============================================================================
rem Subroutines
rem ============================================================================

:CHECK_PORT
set "%~2=0"
set "EL_PORT=%~1"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$p=[int]$env:EL_PORT; $ok=$false; foreach ($h in @('127.0.0.1','::1')) { try { $c=New-Object System.Net.Sockets.TcpClient; $ar=$c.BeginConnect($h,$p,$null,$null); if ($ar.AsyncWaitHandle.WaitOne(250,$false)) { $c.EndConnect($ar); $ok=$true; $c.Close(); break }; $c.Close() } catch {} }; if ($ok) { exit 0 } else { exit 1 }"
if not errorlevel 1 set "%~2=1"
set "EL_PORT="
exit /b 0

:ENSURE_NPM
set "TARGET_DIR=%~1"
set "TARGET_NAME=%~2"
set "EL_TARGET=%TARGET_DIR%"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$d=$env:EL_TARGET; $nm=Join-Path $d 'node_modules'; $lock=Join-Path $d 'package-lock.json'; $nmlock=Join-Path $nm '.package-lock.json'; if (-not (Test-Path $nm) -or -not (Test-Path $nmlock)) { exit 1 }; if ((Test-Path $lock) -and ((Get-Item $lock).LastWriteTimeUtc -gt (Get-Item $nmlock).LastWriteTimeUtc)) { exit 1 }; exit 0"
set "CHK_ERR=%ERRORLEVEL%"
set "EL_TARGET="
if "%CHK_ERR%"=="0" (
  echo [OK] %TARGET_NAME% dependencies are up to date.
  exit /b 0
)
echo [INFO] Installing %TARGET_NAME% dependencies...
pushd "%TARGET_DIR%"
call npm install
set "NPM_ERR=%ERRORLEVEL%"
popd
if not "%NPM_ERR%"=="0" (
  echo [ERROR] npm install failed in %TARGET_NAME%.
  exit /b %NPM_ERR%
)
exit /b 0

:FAIL_DIR
echo [ERROR] Could not switch to "%ROOT_DIR%".
:FAIL
echo.
if "%NO_OPEN%"=="0" pause
exit /b 1

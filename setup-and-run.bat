@echo off
setlocal EnableExtensions
title EventLoop Studio - Setup and Launcher

rem ============================================================================
rem EventLoop Studio - One-Click Windows Installer & Launcher
rem Handles: PostgreSQL 16 (portable user-space), npm dependencies, Prisma
rem schema/seed, Express API (port 4000), Vite Client (port 5173), and Docker.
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
call :CHECK_PORT 5432 PORT_5432
call :CHECK_PORT 4000 PORT_4000
call :CHECK_PORT 5173 PORT_5173

if "%NODE_OK%"=="0" if "%DOCKER_OK%"=="0" goto :ERR_NO_RUNTIME
if "%NODE_OK%"=="0" if "%DOCKER_OK%"=="1" goto :START_DOCKER_AUTO

if "%DOCKER_OK%"=="0" goto :LOCAL_MODE
if "%NO_OPEN%"=="1" goto :LOCAL_MODE
if "%PORT_5432%"=="1" goto :LOCAL_MODE
if "%PORT_4000%"=="1" goto :LOCAL_MODE
if "%PORT_5173%"=="1" goto :LOCAL_MODE

echo Docker Desktop and Node.js are both available:
echo   [1] Local Mode  - Fast Node dev + portable PostgreSQL 16 [Recommended]
echo   [2] Docker Mode - Full containers via docker compose up --build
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

rem 1. Ensure server\.env exists
if exist "%ROOT_DIR%\server\.env" goto :ENV_READY
echo [1/5] Creating server\.env for local development...
set "EL_ROOT=%ROOT_DIR%"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$q=[char]34; $c=@('PORT=4000','NODE_ENV=development',('CORS_ORIGIN='+$q+'http://localhost:5173,http://127.0.0.1:5173'+$q),'RATE_LIMIT_WINDOW_MS=900000','RATE_LIMIT_MAX=100',('DATABASE_URL='+$q+'postgresql://eventloop:eventloop_secret@localhost:5432/eventloop_studio?schema=public'+$q)) -join [Environment]::NewLine; [System.IO.File]::WriteAllText((Join-Path $env:EL_ROOT 'server\.env'), $c + [Environment]::NewLine, [System.Text.UTF8Encoding]::new($false))"
set "ENV_ERR=%ERRORLEVEL%"
set "EL_ROOT="
if not "%ENV_ERR%"=="0" (
  echo [ERROR] Failed to write server\.env
  goto :FAIL
)
echo [OK] Created server\.env
goto :CHECK_PG

:ENV_READY
echo [1/5] server\.env already exists.

:CHECK_PG
rem 2. Ensure PostgreSQL 16 is running on port 5432
set "PG_BASE=%LOCALAPPDATA%\EventLoopStudio\pgsql"
set "PG_BIN=%PG_BASE%\pgsql\bin"
set "PG_DATA=%LOCALAPPDATA%\EventLoopStudio\pgdata"
set "PG_LOG=%LOCALAPPDATA%\EventLoopStudio\postgres.log"
set "PG_URL=https://get.enterprisedb.com/postgresql/postgresql-16.16-2-windows-x64-binaries.zip"

if "%PORT_5432%"=="1" (
  echo [2/5] PostgreSQL is already listening on port 5432.
  goto :ENSURE_DB
)

echo [2/5] Preparing local PostgreSQL 16 ^(no Admin/UAC required^)...
if exist "%PG_BIN%\postgres.exe" goto :CHECK_PG_DATA

echo [INFO] Downloading official PostgreSQL 16 Windows x64 binaries...
set "EL_PG_BASE=%PG_BASE%"
set "EL_PG_URL=%PG_URL%"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $base=$env:EL_PG_BASE; $url=$env:EL_PG_URL; $zip=Join-Path $env:TEMP 'eventloop-pgsql-16.zip'; New-Item -ItemType Directory -Force -Path $base | Out-Null; if (Get-Command curl.exe -ErrorAction SilentlyContinue) { & curl.exe -fSL --retry 3 -o $zip $url; if ($LASTEXITCODE -ne 0) { throw 'curl download failed' } } else { Invoke-WebRequest -Uri $url -OutFile $zip -UseBasicParsing }; if (Get-Command tar.exe -ErrorAction SilentlyContinue) { & tar.exe -xf $zip -C $base; if ($LASTEXITCODE -ne 0) { Expand-Archive -Path $zip -DestinationPath $base -Force } } else { Expand-Archive -Path $zip -DestinationPath $base -Force }; Remove-Item $zip -Force -ErrorAction SilentlyContinue"
set "DL_ERR=%ERRORLEVEL%"
set "EL_PG_BASE="
set "EL_PG_URL="
if not "%DL_ERR%"=="0" (
  echo [ERROR] Could not download or extract PostgreSQL 16 binaries.
  goto :FAIL
)

:CHECK_PG_DATA
if not exist "%PG_BIN%\postgres.exe" (
  echo [ERROR] Missing "%PG_BIN%\postgres.exe" after extraction.
  goto :FAIL
)

if exist "%PG_DATA%\PG_VERSION" goto :START_PG

echo [INFO] Initializing PostgreSQL data cluster...
set "PW_FILE=%TEMP%\el_pgpass_%RANDOM%.txt"
set "EL_PW_FILE=%PW_FILE%"
powershell -NoProfile -ExecutionPolicy Bypass -Command "[System.IO.File]::WriteAllText($env:EL_PW_FILE, 'eventloop_secret', [System.Text.UTF8Encoding]::new($false))"
set "PW_ERR=%ERRORLEVEL%"
set "EL_PW_FILE="
if not "%PW_ERR%"=="0" (
  echo [ERROR] Could not create temporary initdb password file.
  goto :FAIL
)
"%PG_BIN%\initdb.exe" -D "%PG_DATA%" -U eventloop --pwfile="%PW_FILE%" -E UTF8 --auth=scram-sha-256 >nul
set "INIT_ERR=%ERRORLEVEL%"
del /q "%PW_FILE%" >nul 2>&1
if not "%INIT_ERR%"=="0" (
  echo [ERROR] initdb failed with exit code %INIT_ERR%.
  goto :FAIL
)

:START_PG
echo [INFO] Starting PostgreSQL 16 on port 5432...
"%PG_BIN%\pg_ctl.exe" -D "%PG_DATA%" -l "%PG_LOG%" -o "-p 5432" start
if errorlevel 1 (
  echo [ERROR] Could not start PostgreSQL. Check "%PG_LOG%".
  goto :FAIL
)
call :WAIT_PORT 5432 20
if errorlevel 1 (
  echo [ERROR] PostgreSQL did not open port 5432 in time. Check "%PG_LOG%".
  goto :FAIL
)
echo [OK] PostgreSQL 16 started on port 5432.

:ENSURE_DB
if not exist "%PG_BIN%\psql.exe" goto :INSTALL_DEPS
set "EL_PSQL=%PG_BIN%\psql.exe"
set "EL_CREATEDB=%PG_BIN%\createdb.exe"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$psql=$env:EL_PSQL; $createdb=$env:EL_CREATEDB; $sql='SELECT 1 FROM pg_database WHERE datname=' + [char]39 + 'eventloop_studio' + [char]39; $env:PGPASSWORD='eventloop_secret'; try { $res = & $psql -h localhost -p 5432 -U eventloop -d postgres -tAc $sql 2>$null; if ($LASTEXITCODE -eq 0 -and ($res -join '').Trim() -ne '1') { & $createdb -h localhost -p 5432 -U eventloop eventloop_studio; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } } } finally { Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue }"
set "DB_ERR=%ERRORLEVEL%"
set "EL_PSQL="
set "EL_CREATEDB="
if not "%DB_ERR%"=="0" (
  echo [ERROR] Failed to verify or create database eventloop_studio.
  goto :FAIL
)

:INSTALL_DEPS
rem 3. Install dependencies when missing or lockfile changed
echo [3/5] Checking npm dependencies...
call :ENSURE_NPM "%ROOT_DIR%\server" "server"
if errorlevel 1 goto :FAIL
call :ENSURE_NPM "%ROOT_DIR%\client" "client"
if errorlevel 1 goto :FAIL

rem 4. Prisma generate, push and seed (skip prisma generate if API is running)
call :CHECK_PORT 4000 PORT_4000
if "%PORT_4000%"=="1" goto :SKIP_PRISMA

echo [4/5] Syncing Prisma client, schema, and seed data...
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
echo [4/5] Express API is already running on port 4000 - skipping prisma generate.
goto :LAUNCH_SERVERS

:ERR_PRISMA
popd
echo [ERROR] prisma generate failed.
goto :FAIL

:ERR_DBPUSH
popd
echo [ERROR] prisma db push failed. If you run your own PostgreSQL on port 5432, check server\.env DATABASE_URL.
goto :FAIL

:ERR_SEED
popd
echo [ERROR] Database seeding failed.
goto :FAIL

:LAUNCH_SERVERS
rem 5. Launch backend & frontend dev servers
echo [5/5] Launching EventLoop Studio servers...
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
echo   - PostgreSQL:      localhost:5432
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

:WAIT_PORT
set "EL_PORT=%~1"
set "EL_SEC=%~2"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$p=[int]$env:EL_PORT; $sec=[int]$env:EL_SEC; $end=(Get-Date).AddSeconds($sec); while ((Get-Date) -lt $end) { foreach ($h in @('127.0.0.1','::1')) { try { $c=New-Object System.Net.Sockets.TcpClient; $ar=$c.BeginConnect($h,$p,$null,$null); if ($ar.AsyncWaitHandle.WaitOne(250,$false)) { $c.EndConnect($ar); $c.Close(); exit 0 }; $c.Close() } catch {} }; Start-Sleep -Milliseconds 400 }; exit 1"
set "WAIT_ERR=%ERRORLEVEL%"
set "EL_PORT="
set "EL_SEC="
exit /b %WAIT_ERR%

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

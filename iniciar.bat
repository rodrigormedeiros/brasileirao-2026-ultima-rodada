@echo off
setlocal
cd /d "%~dp0"
set "NODE_EXE=node"
where node >nul 2>nul
if errorlevel 1 (
  for /f "delims=" %%P in ('powershell.exe -NoProfile -Command "(Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending | Select-Object -First 1).InstallLocation"') do set "NODE_EXE=%%P\dependencies\node\bin\node.exe"
)
"%NODE_EXE%" --version >nul 2>nul
if errorlevel 1 (
  echo Instale Node.js 24 LTS com npm em https://nodejs.org/
  pause
  exit /b 1
)
if not exist node_modules\vite (
  call npm install
  if errorlevel 1 (
    echo Falha na instalacao. Consulte README.md.
    pause
    exit /b 1
  )
)
echo Acesse http://127.0.0.1:8786
echo Mantenha esta janela aberta. Ctrl+C encerra o aplicativo.
start "" "http://127.0.0.1:8786"
"%NODE_EXE%" server/index.mjs
if errorlevel 1 pause

@echo off
cd /d "%~dp0"
set "BUNDLED_PY=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
echo Installing LocalTab PDF dependencies in .local\publish-python ...
if exist "%BUNDLED_PY%" (
  "%BUNDLED_PY%" -m pip install --upgrade --target ".local\publish-python" -r requirements-publish.txt
) else (
  py -3 -m pip install --upgrade --target ".local\publish-python" -r requirements-publish.txt
)
if errorlevel 1 (
  echo Installation failed. Check the error above and docs\PUBLISHING.md.
  pause
  exit /b 1
)
echo PDF dependencies installed. Chrome or Edge is also required.
echo Restart the running LocalTab server, then open Start.cmd and retry Publish.
pause

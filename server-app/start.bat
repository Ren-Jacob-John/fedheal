@echo off
cd /d "%~dp0"
if not exist .venv\ready (
  py -3.12 -m venv .venv || goto :fail
  for %%s in (auth validation admin synthesis) do .venv\Scripts\python -m pip install -r ..\server\%%s\requirements.txt || goto :fail
  echo ok> .venv\ready
)
.venv\Scripts\python fedheal_server.py %*
pause
exit /b
:fail
echo Setup failed. Python 3.12 is required.
pause

@echo off
setlocal
cd /d "%~dp0"
title Peak Circuit Breakers - Hotspot Host

rem fltmc needs administrator permission. This check does not depend on the Server service.
fltmc >nul 2>&1
if not "%errorlevel%"=="0" (
  echo Asking for administrator permission to open the firewall and start the hotspot...
  set "PEAK_LAUNCHER=%~f0"
  powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "Start-Process -FilePath $env:PEAK_LAUNCHER -Verb RunAs"
  if errorlevel 1 (
    echo.
    echo Administrator permission is needed to open the firewall and start the hotspot.
    echo Right-click Start-Peak-Hotspot.cmd and choose "Run as administrator".
    pause
    exit /b 1
  )
  exit /b 0
)

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start-hotspot.ps1"
set "PEAK_EXIT=%errorlevel%"
echo.
if not "%PEAK_EXIT%"=="0" (
  echo The hotspot host stopped with an error. Read the message above.
) else (
  echo The hotspot host stopped.
)
pause
exit /b %PEAK_EXIT%

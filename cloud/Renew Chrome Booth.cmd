@echo off
title Hoardbound - Renew Chrome host access
powershell.exe -NoProfile -STA -File "%~dp0open.ps1" -PairBrowser
if errorlevel 1 pause

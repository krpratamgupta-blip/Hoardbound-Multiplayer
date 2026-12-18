@echo off
title Hoardbound Multiplayer - Online booth
powershell.exe -NoProfile -File "%~dp0cloud\open.ps1"
if errorlevel 1 pause

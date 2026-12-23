@echo off
title CareerPath AI - Public Tunnel
echo Starting persistent public tunnel...
powershell -ExecutionPolicy Bypass -File "%~dp0run_tunnel.ps1"
pause

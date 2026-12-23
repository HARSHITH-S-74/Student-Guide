@echo off
echo Starting CareerPath AI Frontend (Next.js 14)...
cd frontend
set PATH=%~dp0tools\node;%PATH%
call npm run dev

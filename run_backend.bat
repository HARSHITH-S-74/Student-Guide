@echo off
echo Starting CareerPath AI Backend (FastAPI + Uvicorn)...
set PYTHONPATH=backend
tools\python\tools\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

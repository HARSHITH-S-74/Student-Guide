$env:PYTHONPATH = "backend"
Write-Host "Starting CareerPath AI Backend on http://127.0.0.1:8000..." -ForegroundColor Cyan
& "tools\python\tools\python.exe" -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

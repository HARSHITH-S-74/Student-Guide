$env:PYTHONPATH = "backend"
Write-Host "Running CareerPath AI Automated Verification Test Suite..." -ForegroundColor Cyan
& "tools\python\tools\python.exe" backend\tests\verify_all.py

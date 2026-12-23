$env:PATH = "$((Get-Item tools\node).FullName);$env:PATH"
Set-Location "frontend"
Write-Host "Starting CareerPath AI Frontend on http://localhost:3000..." -ForegroundColor Cyan
& "..\tools\node\npm.cmd" run dev

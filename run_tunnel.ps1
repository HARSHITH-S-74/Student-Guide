# Persistent Auto-Reconnecting Public Tunnel for CareerPath AI using Serveo
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  CAREERPATH AI - AUTO-RECONNECTING PUBLIC TUNNEL SERVICE" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

while ($true) {
    Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Connecting to Serveo public gateway..." -ForegroundColor Green
    ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=15 -o ServerAliveCountMax=3 -R 80:localhost:3000 serveo.net
    Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Connection closed by server. Reconnecting in 3s..." -ForegroundColor Yellow
    Start-Sleep -Seconds 3
}

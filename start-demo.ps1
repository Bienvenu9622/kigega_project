# Script de démarrage pour le mode démo
Write-Host "🧹 Nettoyage des processus Node.js..." -ForegroundColor Yellow
Get-Process | Where-Object {$_.ProcessName -eq 'node'} | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

Write-Host "🚀 Démarrage du serveur backend (Mode Démo)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; Write-Host '🚀 Backend (Mode Démo) - Port 3000' -ForegroundColor Cyan; node src/demo-server.js"

Start-Sleep -Seconds 3

Write-Host "🚀 Démarrage du frontend..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; Write-Host '🚀 Frontend - Port 3001' -ForegroundColor Green; npm start"

Start-Sleep -Seconds 5

Write-Host ""
Write-Host "✅ Application démarrée!" -ForegroundColor Green
Write-Host ""
Write-Host "📱 URLs disponibles:" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:3001" -ForegroundColor White
Write-Host "   Backend:  http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "🔐 Identifiants de démo:" -ForegroundColor Cyan
Write-Host "   Email: demo@student.com" -ForegroundColor White
Write-Host "   Mot de passe: demo123" -ForegroundColor White
Write-Host ""
Write-Host "💡 Vérifiez les fenêtres PowerShell pour voir les logs" -ForegroundColor Yellow
Write-Host ""


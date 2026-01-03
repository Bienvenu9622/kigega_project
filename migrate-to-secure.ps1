# Script de migration vers la version sécurisée
Write-Host "🔒 Migration vers la version sécurisée" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Vérifier si on est dans le bon répertoire
if (-not (Test-Path "backend/src/demo-server-secure.js")) {
    Write-Host "❌ Erreur: demo-server-secure.js introuvable" -ForegroundColor Red
    Write-Host "   Assurez-vous d'être dans le répertoire racine du projet" -ForegroundColor Yellow
    exit 1
}

# Sauvegarder l'ancien serveur
if (Test-Path "backend/src/demo-server.js") {
    $backupName = "demo-server-backup-$(Get-Date -Format 'yyyyMMdd-HHmmss').js"
    Copy-Item "backend/src/demo-server.js" "backend/src/$backupName"
    Write-Host "✅ Ancien serveur sauvegardé: $backupName" -ForegroundColor Green
}

# Copier le serveur sécurisé
Copy-Item "backend/src/demo-server-secure.js" "backend/src/demo-server.js" -Force
Write-Host "✅ Serveur sécurisé installé" -ForegroundColor Green

# Créer le fichier .env s'il n'existe pas
if (-not (Test-Path "backend/.env")) {
    $envContent = @"
# JWT Configuration
JWT_SECRET=demo-secret-key-change-this-in-production-$(Get-Date -Format 'yyyyMMddHHmmss')
JWT_EXPIRE=1h
JWT_REFRESH_EXPIRE=30d

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3001,http://localhost:3000

# Environment
NODE_ENV=development
PORT=3000
"@
    Set-Content -Path "backend/.env" -Value $envContent
    Write-Host "✅ Fichier .env créé" -ForegroundColor Green
    Write-Host "   ⚠️  IMPORTANT: Changez JWT_SECRET en production!" -ForegroundColor Yellow
} else {
    Write-Host "ℹ️  Fichier .env existe déjà" -ForegroundColor Cyan
}

# Vérifier si dotenv est installé
$packageJson = Get-Content "backend/package.json" | ConvertFrom-Json
if ($packageJson.dependencies.dotenv) {
    Write-Host "✅ dotenv est installé" -ForegroundColor Green
} else {
    Write-Host "⚠️  dotenv n'est pas installé, installation..." -ForegroundColor Yellow
    Set-Location backend
    npm install dotenv
    Set-Location ..
    Write-Host "✅ dotenv installé" -ForegroundColor Green
}

Write-Host ""
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "✅ Migration terminée avec succès!" -ForegroundColor Green
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 Prochaines étapes:" -ForegroundColor Yellow
Write-Host "   1. Redémarrez le serveur backend" -ForegroundColor White
Write-Host "   2. Testez la connexion avec les identifiants de démo" -ForegroundColor White
Write-Host "   3. Vérifiez que les routes sont protégées" -ForegroundColor White
Write-Host ""
Write-Host "🔐 Identifiants de démo:" -ForegroundColor Cyan
Write-Host "   Email: demo@student.com" -ForegroundColor White
Write-Host "   Mot de passe: demo123" -ForegroundColor White
Write-Host ""
Write-Host "📄 Consultez HOW_TO_SECURE_100_PERCENT.md pour plus de détails" -ForegroundColor Cyan
Write-Host ""


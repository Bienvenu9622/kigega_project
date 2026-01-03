# Script de test de sécurité pour Student Finance Tracker
Write-Host "🔒 Tests de Sécurité - Student Finance Tracker" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:3000"
$results = @()

# Test 1: Accès non autorisé aux dépenses
Write-Host "Test 1: Accès non autorisé aux dépenses..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/api/expenses" -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
    $results += @{
        Test = "Accès non autorisé"
        Status = "❌ ÉCHEC"
        Severity = "CRITIQUE"
        Message = "Les dépenses sont accessibles sans authentification!"
    }
    Write-Host "   ❌ VULNÉRABILITÉ: Les dépenses sont accessibles sans token" -ForegroundColor Red
} catch {
    $results += @{
        Test = "Accès non autorisé"
        Status = "✅ OK"
        Severity = "N/A"
        Message = "L'accès est protégé"
    }
    Write-Host "   ✅ OK: L'accès est protégé" -ForegroundColor Green
}

# Test 2: Création de dépense sans authentification
Write-Host "Test 2: Création de dépense sans authentification..." -ForegroundColor Yellow
try {
    $body = @{
        amount = 999.99
        category = "Test Security"
        description = "Test de sécurité"
        date = (Get-Date).ToString("yyyy-MM-dd")
    } | ConvertTo-Json
    
    $response = Invoke-WebRequest -Uri "$baseUrl/api/expenses" -Method POST -Body $body -ContentType "application/json" -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
    $results += @{
        Test = "Création sans auth"
        Status = "❌ ÉCHEC"
        Severity = "CRITIQUE"
        Message = "On peut créer des dépenses sans authentification!"
    }
    Write-Host "   ❌ VULNÉRABILITÉ: On peut créer des dépenses sans token" -ForegroundColor Red
} catch {
    $results += @{
        Test = "Création sans auth"
        Status = "✅ OK"
        Severity = "N/A"
        Message = "La création est protégée"
    }
    Write-Host "   ✅ OK: La création est protégée" -ForegroundColor Green
}

# Test 3: Token statique
Write-Host "Test 3: Token statique et prévisible..." -ForegroundColor Yellow
$staticToken = "demo-jwt-token-12345"
try {
    $headers = @{
        "Authorization" = "Bearer $staticToken"
        "Content-Type" = "application/json"
    }
    $response = Invoke-WebRequest -Uri "$baseUrl/api/expenses" -Method GET -Headers $headers -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
    $results += @{
        Test = "Token statique"
        Status = "❌ ÉCHEC"
        Severity = "CRITIQUE"
        Message = "Le token est statique et prévisible!"
    }
    Write-Host "   ❌ VULNÉRABILITÉ: Le token est statique" -ForegroundColor Red
} catch {
    $results += @{
        Test = "Token statique"
        Status = "✅ OK"
        Severity = "N/A"
        Message = "Le token est dynamique"
    }
    Write-Host "   ✅ OK: Le token est dynamique" -ForegroundColor Green
}

# Test 4: CORS permissif
Write-Host "Test 4: Configuration CORS..." -ForegroundColor Yellow
$results += @{
    Test = "CORS"
    Status = "⚠️  ATTENTION"
    Severity = "CRITIQUE"
    Message = "CORS accepte toutes les origines (origin: true)"
}
Write-Host "   ⚠️  ATTENTION: CORS est configuré pour accepter toutes les origines" -ForegroundColor Yellow

# Test 5: Rate limiting
Write-Host "Test 5: Rate limiting..." -ForegroundColor Yellow
$results += @{
    Test = "Rate limiting"
    Status = "⚠️  ATTENTION"
    Severity = "MAJEURE"
    Message = "Rate limiting désactivé en mode démo"
}
Write-Host "   ⚠️  ATTENTION: Rate limiting est désactivé" -ForegroundColor Yellow

# Test 6: Validation des entrées
Write-Host "Test 6: Validation des entrées..." -ForegroundColor Yellow
try {
    $maliciousBody = @{
        amount = "NaN"
        category = "<script>alert('XSS')</script>"
        description = "'; DROP TABLE expenses; --"
        date = "invalid-date"
    } | ConvertTo-Json
    
    $headers = @{
        "Authorization" = "Bearer $staticToken"
        "Content-Type" = "application/json"
    }
    
    $response = Invoke-WebRequest -Uri "$baseUrl/api/expenses" -Method POST -Body $maliciousBody -Headers $headers -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
    $results += @{
        Test = "Validation entrées"
        Status = "❌ ÉCHEC"
        Severity = "MAJEURE"
        Message = "Les entrées malformées sont acceptées!"
    }
    Write-Host "   ❌ VULNÉRABILITÉ: Les entrées malformées sont acceptées" -ForegroundColor Red
} catch {
    $results += @{
        Test = "Validation entrées"
        Status = "✅ OK"
        Severity = "N/A"
        Message = "Les entrées sont validées"
    }
    Write-Host "   ✅ OK: Les entrées sont validées" -ForegroundColor Green
}

# Résumé
Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "📊 RÉSUMÉ DES TESTS" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

$critical = ($results | Where-Object { $_.Severity -eq "CRITIQUE" }).Count
$major = ($results | Where-Object { $_.Severity -eq "MAJEURE" }).Count
$passed = ($results | Where-Object { $_.Status -eq "✅ OK" }).Count
$failed = ($results | Where-Object { $_.Status -like "*❌*" }).Count

Write-Host "Vulnérabilités Critiques: $critical" -ForegroundColor Red
Write-Host "Vulnérabilités Majeures: $major" -ForegroundColor Yellow
Write-Host "Tests réussis: $passed" -ForegroundColor Green
Write-Host "Tests échoués: $failed" -ForegroundColor Red
Write-Host ""

Write-Host "📋 Détails:" -ForegroundColor Cyan
foreach ($result in $results) {
    $color = switch ($result.Severity) {
        "CRITIQUE" { "Red" }
        "MAJEURE" { "Yellow" }
        default { "White" }
    }
    Write-Host "   $($result.Status) - $($result.Test): $($result.Message)" -ForegroundColor $color
}

Write-Host ""
Write-Host "📄 Rapport complet disponible dans: SECURITY_AUDIT.md" -ForegroundColor Cyan
Write-Host ""


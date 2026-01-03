# Script de test pour vérifier l'API
Write-Host "🧪 Test de l'API..." -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:3000"
$token = "demo-jwt-token-12345"

# Test 1: Health check
Write-Host "1. Test Health Check..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/health" -UseBasicParsing -TimeoutSec 3
    Write-Host "   ✅ Health check OK - Status: $($response.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Health check FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: GET /api/expenses
Write-Host "2. Test GET /api/expenses..." -ForegroundColor Yellow
try {
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    $response = Invoke-WebRequest -Uri "$baseUrl/api/expenses" -Method GET -Headers $headers -UseBasicParsing -TimeoutSec 3
    Write-Host "   ✅ GET /api/expenses OK - Status: $($response.StatusCode)" -ForegroundColor Green
    $data = $response.Content | ConvertFrom-Json
    Write-Host "   📊 Nombre de dépenses: $($data.data.expenses.Count)" -ForegroundColor Cyan
} catch {
    Write-Host "   ❌ GET /api/expenses FAILED: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "   Response: $responseBody" -ForegroundColor Red
    }
}

# Test 3: POST /api/expenses
Write-Host "3. Test POST /api/expenses..." -ForegroundColor Yellow
try {
    $body = @{
        amount = 10.50
        category = "Alimentation"
        description = "Test de dépense"
        date = (Get-Date).ToString("yyyy-MM-dd")
    } | ConvertTo-Json
    
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    
    $response = Invoke-WebRequest -Uri "$baseUrl/api/expenses" -Method POST -Headers $headers -Body $body -UseBasicParsing -TimeoutSec 3
    Write-Host "   ✅ POST /api/expenses OK - Status: $($response.StatusCode)" -ForegroundColor Green
    $data = $response.Content | ConvertFrom-Json
    Write-Host "   📝 Dépense créée avec ID: $($data.data.expense.id)" -ForegroundColor Cyan
} catch {
    Write-Host "   ❌ POST /api/expenses FAILED: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "   Response: $responseBody" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "✅ Tests terminés!" -ForegroundColor Green


# Healix Complete Startup Script
# This script starts both backend and frontend servers

Write-Host "🚀 Starting Healix AI Mental Health Platform" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Cyan

# Check if Python is installed
Write-Host "`n📋 Checking prerequisites..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✅ Python found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python not found! Please install Python 3.8+" -ForegroundColor Red
    exit 1
}

# Check if Node.js is installed
try {
    $nodeVersion = node --version 2>&1
    Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found! Please install Node.js 16+" -ForegroundColor Red
    exit 1
}

# Start Backend
Write-Host "`n🔧 Starting Python Backend..." -ForegroundColor Yellow
Write-Host "   This will load AI models (may take 1-2 minutes)" -ForegroundColor Gray

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; if (Test-Path venv\Scripts\Activate.ps1) { .\venv\Scripts\Activate.ps1 } else { Write-Host 'Virtual environment not found. Creating...' -ForegroundColor Yellow; python -m venv venv; .\venv\Scripts\Activate.ps1; pip install -r requirements.txt }; Write-Host '🚀 Starting Backend Server...' -ForegroundColor Cyan; python main.py"

# Wait for backend to start
Write-Host "`n⏳ Waiting for backend to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Check if backend is running
$backendRunning = $false
$ports = @(8000, 8001, 8002, 8003)
foreach ($port in $ports) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:$port/health" -TimeoutSec 2 -ErrorAction SilentlyContinue
        if ($response.StatusCode -eq 200) {
            Write-Host "✅ Backend running on port $port" -ForegroundColor Green
            $backendRunning = $true
            break
        }
    } catch {
        continue
    }
}

if (-not $backendRunning) {
    Write-Host "⚠️  Backend may still be loading. Check the backend terminal." -ForegroundColor Yellow
}

# Start Frontend
Write-Host "`n🌐 Starting Next.js Frontend..." -ForegroundColor Yellow

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd Healix-main; if (-not (Test-Path node_modules)) { Write-Host 'Installing dependencies...' -ForegroundColor Yellow; npm install }; Write-Host '🚀 Starting Frontend Server...' -ForegroundColor Cyan; npm run dev"

# Wait for frontend to start
Write-Host "`n⏳ Waiting for frontend to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check if frontend is running
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 2 -ErrorAction SilentlyContinue
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Frontend running on port 3000" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  Frontend may still be loading. Check the frontend terminal." -ForegroundColor Yellow
}

# Display success message
Write-Host "`n" -NoNewline
Write-Host "=" * 60 -ForegroundColor Green
Write-Host "🎉 Healix is starting up!" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Green

Write-Host "`n📍 Access Points:" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "   Backend:  http://localhost:8000" -ForegroundColor White
Write-Host "   Health:   http://localhost:8000/health" -ForegroundColor White

Write-Host "`n🎤 Voice Assistant Features:" -ForegroundColor Cyan
Write-Host "   • English: Say 'Hey Healix' or 'Hello Healix'" -ForegroundColor White
Write-Host "   • Hindi:   Say 'हे हीलिक्स' or 'हैलो हीलिक्स'" -ForegroundColor White
Write-Host "   • Telugu:  Say 'హే హీలిక్స్' or 'హలో హీలిక్స్'" -ForegroundColor White

Write-Host "`n💡 Tips:" -ForegroundColor Cyan
Write-Host "   • Allow microphone permissions in your browser" -ForegroundColor White
Write-Host "   • Use Chrome or Edge for best compatibility" -ForegroundColor White
Write-Host "   • Check both terminal windows for logs" -ForegroundColor White

Write-Host "`n📚 Documentation:" -ForegroundColor Cyan
Write-Host "   • Setup Guide: SETUP_AND_FIX_GUIDE.md" -ForegroundColor White
Write-Host "   • Test Backend: python backend/test_multilingual.py" -ForegroundColor White

Write-Host "`n⚠️  Note: Keep both terminal windows open!" -ForegroundColor Yellow
Write-Host "   Press Ctrl+C in each terminal to stop the servers.`n" -ForegroundColor Gray

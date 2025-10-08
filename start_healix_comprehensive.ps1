# Healix AI Comprehensive Startup Script
# This script starts all necessary components for the Healix mental health platform

Write-Host "🚀 Starting Healix AI Mental Health Platform" -ForegroundColor Green
Write-Host "=" -repeat 60 -ForegroundColor Blue

# Function to check if a command exists
function Test-CommandExists {
    param($command)
    $null = Get-Command $command -ErrorAction SilentlyContinue
    return $?
}

# Function to check if a port is in use
function Test-Port {
    param($port)
    try {
        $listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $port)
        $listener.Start()
        $listener.Stop()
        return $false
    }
    catch {
        return $true
    }
}

# Function to find available port
function Get-AvailablePort {
    param($startPort)
    for ($port = $startPort; $port -lt ($startPort + 100); $port++) {
        if (-not (Test-Port $port)) {
            return $port
        }
    }
    return $startPort
}

# Check prerequisites
Write-Host "🔍 Checking prerequisites..." -ForegroundColor Yellow

# Check Node.js
if (-not (Test-CommandExists "node")) {
    Write-Host "❌ Node.js not found! Please install Node.js from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check Python
if (-not (Test-CommandExists "python")) {
    Write-Host "❌ Python not found! Please install Python from https://python.org/" -ForegroundColor Red
    exit 1
}

# Check npm
if (-not (Test-CommandExists "npm")) {
    Write-Host "❌ npm not found! Please install npm (comes with Node.js)" -ForegroundColor Red
    exit 1
}

# Check pip
if (-not (Test-CommandExists "pip")) {
    Write-Host "❌ pip not found! Please install pip (comes with Python)" -ForegroundColor Red
    exit 1
}

Write-Host "✅ All prerequisites found!" -ForegroundColor Green

# Set up paths
$rootPath = "C:\Users\mahi\OneDrive\Pictures\Team Healix"
$healixMainPath = Join-Path $rootPath "Healix-main"
$backendPath = Join-Path $rootPath "backend"

# Verify paths exist
if (-not (Test-Path $healixMainPath)) {
    Write-Host "❌ Healix-main directory not found at $healixMainPath" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $backendPath)) {
    Write-Host "❌ Backend directory not found at $backendPath" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Project directories found!" -ForegroundColor Green

# Install frontend dependencies
Write-Host "📦 Installing frontend dependencies..." -ForegroundColor Yellow
Set-Location $healixMainPath

try {
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "⚠️ npm install had issues, trying to fix..." -ForegroundColor Yellow
        npm install --force
        if ($LASTEXITCODE -ne 0) {
            npm cache clean --force
            npm install
        }
    }
    Write-Host "✅ Frontend dependencies installed!" -ForegroundColor Green
}
catch {
    Write-Host "❌ Failed to install frontend dependencies: $_" -ForegroundColor Red
    Write-Host "💡 Try running: npm cache clean --force && npm install" -ForegroundColor Cyan
}

# Install backend dependencies
Write-Host "🐍 Installing backend dependencies..." -ForegroundColor Yellow
Set-Location $backendPath

# Create virtual environment if it doesn't exist
if (-not (Test-Path "venv")) {
    Write-Host "Creating Python virtual environment..." -ForegroundColor Cyan
    python -m venv venv
}

# Activate virtual environment
Write-Host "Activating virtual environment..." -ForegroundColor Cyan
& ".\venv\Scripts\Activate.ps1"

# Upgrade pip
Write-Host "Upgrading pip..." -ForegroundColor Cyan
python -m pip install --upgrade pip

# Install core dependencies first
Write-Host "Installing core dependencies..." -ForegroundColor Cyan
$coreDeps = @(
    "fastapi==0.104.1",
    "uvicorn==0.24.0",
    "python-multipart==0.0.6",
    "aiofiles==23.2.0",
    "python-dotenv==1.0.0",
    "requests==2.31.0",
    "numpy==1.26.4",
    "scipy==1.11.4"
)

foreach ($dep in $coreDeps) {
    try {
        Write-Host "Installing $dep..." -ForegroundColor Gray
        pip install $dep
    }
    catch {
        Write-Host "⚠️ Failed to install $dep, continuing..." -ForegroundColor Yellow
    }
}

# Install AI/ML dependencies
Write-Host "Installing AI/ML dependencies..." -ForegroundColor Cyan
$aiDeps = @(
    "torch",
    "torchaudio",
    "transformers",
    "datasets",
    "scikit-learn"
)

foreach ($dep in $aiDeps) {
    try {
        Write-Host "Installing $dep..." -ForegroundColor Gray
        pip install $dep --timeout 300
    }
    catch {
        Write-Host "⚠️ Failed to install $dep, will use fallback" -ForegroundColor Yellow
    }
}

# Install optional TTS dependencies
Write-Host "Installing TTS dependencies..." -ForegroundColor Cyan
$ttsDeps = @(
    "pyttsx3",
    "gtts",
    "edge-tts"
)

foreach ($dep in $ttsDeps) {
    try {
        Write-Host "Installing $dep..." -ForegroundColor Gray
        pip install $dep
    }
    catch {
        Write-Host "⚠️ Failed to install $dep, TTS will be limited" -ForegroundColor Yellow
    }
}

# Try to install remaining dependencies from requirements.txt
if (Test-Path "requirements.txt") {
    Write-Host "Installing remaining dependencies from requirements.txt..." -ForegroundColor Cyan
    try {
        pip install -r requirements.txt --timeout 300 --no-deps --ignore-installed
    }
    catch {
        Write-Host "⚠️ Some dependencies from requirements.txt failed, continuing with available ones" -ForegroundColor Yellow
    }
}

Write-Host "✅ Backend dependencies installation completed!" -ForegroundColor Green

# Find available ports
$frontendPort = Get-AvailablePort 3000
$backendPort = Get-AvailablePort 8000

Write-Host "🌐 Using ports: Frontend=$frontendPort, Backend=$backendPort" -ForegroundColor Cyan

# Start backend server
Write-Host "🚀 Starting backend server on port $backendPort..." -ForegroundColor Yellow
Set-Location $backendPath

$backendJob = Start-Job -ScriptBlock {
    param($backendPath, $port)
    Set-Location $backendPath
    & ".\venv\Scripts\Activate.ps1"
    $env:PORT = $port
    python -m uvicorn main:app --host 0.0.0.0 --port $port --reload --log-level info
} -ArgumentList $backendPath, $backendPort

# Wait a moment for backend to start
Start-Sleep -Seconds 5

# Check if backend started successfully
$backendRunning = Test-Port $backendPort
if ($backendRunning) {
    Write-Host "✅ Backend server started successfully on port $backendPort!" -ForegroundColor Green
} else {
    Write-Host "⚠️ Backend may be starting up, check the job output" -ForegroundColor Yellow
}

# Set environment variables for frontend
$env:NEXT_PUBLIC_BACKEND_URL = "http://localhost:$backendPort"
$env:PORT = $frontendPort

# Start frontend server
Write-Host "🌐 Starting frontend server on port $frontendPort..." -ForegroundColor Yellow
Set-Location $healixMainPath

$frontendJob = Start-Job -ScriptBlock {
    param($healixMainPath, $port, $backendUrl)
    Set-Location $healixMainPath
    $env:PORT = $port
    $env:NEXT_PUBLIC_BACKEND_URL = $backendUrl
    npm run dev
} -ArgumentList $healixMainPath, $frontendPort, "http://localhost:$backendPort"

# Wait for frontend to start
Start-Sleep -Seconds 8

# Check if frontend started
$frontendRunning = Test-Port $frontendPort
if ($frontendRunning) {
    Write-Host "✅ Frontend server started successfully on port $frontendPort!" -ForegroundColor Green
} else {
    Write-Host "⚠️ Frontend may be starting up, check the job output" -ForegroundColor Yellow
}

# Display status and URLs
Write-Host ""
Write-Host "🎉 HEALIX AI PLATFORM STATUS" -ForegroundColor Green
Write-Host "=" -repeat 40 -ForegroundColor Blue
Write-Host "Frontend: http://localhost:$frontendPort" -ForegroundColor Cyan
Write-Host "Backend API: http://localhost:$backendPort" -ForegroundColor Cyan
Write-Host "Backend Health: http://localhost:$backendPort/health" -ForegroundColor Cyan
Write-Host ""

# Test backend health
Write-Host "🔍 Testing backend health..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:$backendPort/health" -TimeoutSec 10 -UseBasicParsing
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Backend health check passed!" -ForegroundColor Green
        $healthData = $response.Content | ConvertFrom-Json
        Write-Host "   Models loaded: $($healthData.models_loaded)" -ForegroundColor Gray
    }
}
catch {
    Write-Host "⚠️ Backend health check failed, but server may still be starting" -ForegroundColor Yellow
}

# Create desktop shortcuts
Write-Host "🔗 Creating desktop shortcuts..." -ForegroundColor Yellow
$desktopPath = [Environment]::GetFolderPath("Desktop")
$frontendShortcut = Join-Path $desktopPath "Healix AI Platform.url"
$backendShortcut = Join-Path $desktopPath "Healix Backend API.url"

try {
    "[InternetShortcut]`nURL=http://localhost:$frontendPort`nIconIndex=0" | Out-File -FilePath $frontendShortcut -Encoding ASCII
    "[InternetShortcut]`nURL=http://localhost:$backendPort`nIconIndex=0" | Out-File -FilePath $backendShortcut -Encoding ASCII
    Write-Host "✅ Desktop shortcuts created!" -ForegroundColor Green
}
catch {
    Write-Host "⚠️ Could not create desktop shortcuts" -ForegroundColor Yellow
}

# Display usage instructions
Write-Host ""
Write-Host "📚 USAGE INSTRUCTIONS" -ForegroundColor Green
Write-Host "=" -repeat 40 -ForegroundColor Blue
Write-Host "1. Open http://localhost:$frontendPort in your browser" -ForegroundColor White
Write-Host "2. Navigate to different sections:" -ForegroundColor White
Write-Host "   • Chat: AI Mental Health Counselor" -ForegroundColor Gray
Write-Host "   • Voice Demo: Multilingual Voice Assistant" -ForegroundColor Gray
Write-Host "   • Therapy: Breathing Exercises & AR" -ForegroundColor Gray
Write-Host "   • Music: Therapeutic Music Player" -ForegroundColor Gray
Write-Host "3. Voice Assistant Commands:" -ForegroundColor White
Write-Host "   • English: 'Hey Healix'" -ForegroundColor Gray
Write-Host "   • Hindi: 'हे हीलिक्स'" -ForegroundColor Gray
Write-Host "   • Telugu: 'హే హీలిక్స్'" -ForegroundColor Gray
Write-Host "4. Allow microphone permissions for voice features" -ForegroundColor White
Write-Host ""

# Display monitoring commands
Write-Host "🛠️ MONITORING & CONTROL" -ForegroundColor Green
Write-Host "=" -repeat 40 -ForegroundColor Blue
Write-Host "View Backend Logs: Get-Job | Receive-Job -Keep" -ForegroundColor Cyan
Write-Host "Stop All Services: Get-Job | Stop-Job; Get-Job | Remove-Job" -ForegroundColor Cyan
Write-Host "Restart Backend: Restart-Service (run from backend directory)" -ForegroundColor Cyan
Write-Host "Check Processes: netstat -ano | findstr :$frontendPort" -ForegroundColor Cyan
Write-Host ""

# Keep script running and monitor services
Write-Host "🔄 Monitoring services (Press Ctrl+C to stop all)..." -ForegroundColor Yellow
Write-Host "Jobs running: Frontend (ID: $($frontendJob.Id)), Backend (ID: $($backendJob.Id))" -ForegroundColor Gray

try {
    while ($true) {
        Start-Sleep -Seconds 30

        # Check job status
        $frontendState = Get-Job -Id $frontendJob.Id | Select-Object -ExpandProperty State
        $backendState = Get-Job -Id $backendJob.Id | Select-Object -ExpandProperty State

        $timestamp = Get-Date -Format "HH:mm:ss"
        Write-Host "[$timestamp] Frontend: $frontendState, Backend: $backendState" -ForegroundColor Gray

        # Restart failed jobs
        if ($frontendState -eq "Failed") {
            Write-Host "⚠️ Frontend job failed, attempting restart..." -ForegroundColor Yellow
            Remove-Job -Id $frontendJob.Id -Force
            Set-Location $healixMainPath
            $frontendJob = Start-Job -ScriptBlock {
                param($healixMainPath, $port, $backendUrl)
                Set-Location $healixMainPath
                $env:PORT = $port
                $env:NEXT_PUBLIC_BACKEND_URL = $backendUrl
                npm run dev
            } -ArgumentList $healixMainPath, $frontendPort, "http://localhost:$backendPort"
        }

        if ($backendState -eq "Failed") {
            Write-Host "⚠️ Backend job failed, attempting restart..." -ForegroundColor Yellow
            Remove-Job -Id $backendJob.Id -Force
            Set-Location $backendPath
            $backendJob = Start-Job -ScriptBlock {
                param($backendPath, $port)
                Set-Location $backendPath
                & ".\venv\Scripts\Activate.ps1"
                $env:PORT = $port
                python -m uvicorn main:app --host 0.0.0.0 --port $port --reload --log-level info
            } -ArgumentList $backendPath, $backendPort
        }
    }
}
finally {
    Write-Host ""
    Write-Host "🛑 Shutting down Healix AI Platform..." -ForegroundColor Red

    # Clean up jobs
    try {
        Get-Job | Stop-Job -PassThru | Remove-Job -Force
        Write-Host "✅ All services stopped successfully!" -ForegroundColor Green
    }
    catch {
        Write-Host "⚠️ Some services may still be running. Check Task Manager if needed." -ForegroundColor Yellow
    }

    Write-Host "👋 Healix AI Platform shutdown complete." -ForegroundColor Blue
}

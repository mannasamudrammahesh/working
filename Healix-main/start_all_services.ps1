# Healix AI Services Startup Script
# Run this script to start all backend services

Write-Host "Starting Healix AI Services..." -ForegroundColor Green

# Start Body Face Detection Service (Port 5001)
Write-Host "Starting Body Face Detection Service on port 5001..." -ForegroundColor Yellow
Start-Process -FilePath "python" -ArgumentList "body_face_detection_service.py" -WindowStyle Minimized

# Start Emotion Detection Service (Port 5002)  
Write-Host "Starting Emotion Detection Service on port 5002..." -ForegroundColor Yellow
Start-Process -FilePath "python" -ArgumentList "emotion_detection_service.py" -WindowStyle Minimized

# Start Main FastAPI Backend (Port 8000)
Write-Host "Starting Main FastAPI Backend on port 8000..." -ForegroundColor Yellow
Start-Process -FilePath "python" -ArgumentList "main.py" -WindowStyle Minimized

# Start Node.js Gateway (Port 3003)
Write-Host "Starting Node.js Gateway on port 3003..." -ForegroundColor Yellow
Start-Process -FilePath "node" -ArgumentList "server.ts" -WindowStyle Minimized

# Start Next.js Frontend (Port 3000)
Write-Host "Starting Next.js Frontend on port 3000..." -ForegroundColor Yellow
Start-Process -FilePath "npm" -ArgumentList "run dev" -WindowStyle Normal

Write-Host "All services started successfully!" -ForegroundColor Green
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Main API: http://localhost:8000" -ForegroundColor Cyan
Write-Host "Gateway: http://localhost:3003" -ForegroundColor Cyan
Write-Host "Body Detection: http://localhost:5001" -ForegroundColor Cyan
Write-Host "Emotion Detection: http://localhost:5002" -ForegroundColor Cyan

Write-Host "Press any key to continue..." -ForegroundColor White
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

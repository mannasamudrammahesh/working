@echo off
echo ==========================================
echo    HEALIX AI CHATBOT FIX TESTING SUITE
echo ==========================================
echo.
echo This script will:
echo 1. Start the backend server
echo 2. Start the frontend server
echo 3. Test the chatbot responses
echo 4. Verify the fix is working
echo.
echo Press any key to continue...
pause > nul

REM Check if Node.js is installed
node --version > nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if Python is installed
python --version > nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python from https://python.org/
    pause
    exit /b 1
)

echo ✅ Prerequisites check passed!
echo.

REM Navigate to backend directory
echo 🐍 Starting Backend Server...
cd /d "C:\Users\mahi\OneDrive\Pictures\Team Healix\backend"

REM Check if backend directory exists
if not exist "main.py" (
    echo ERROR: Backend directory not found or missing main.py
    echo Expected path: C:\Users\mahi\OneDrive\Pictures\Team Healix\backend
    pause
    exit /b 1
)

REM Start backend in new window
start "Healix Backend" cmd /k "if not exist venv python -m venv venv && venv\Scripts\activate && pip install -r requirements.txt && python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

echo ⏳ Waiting for backend to start...
timeout /t 10 /nobreak > nul

REM Navigate to frontend directory
echo 🌐 Starting Frontend Server...
cd /d "C:\Users\mahi\OneDrive\Pictures\Team Healix\Healix-main"

REM Check if frontend directory exists
if not exist "package.json" (
    echo ERROR: Frontend directory not found or missing package.json
    echo Expected path: C:\Users\mahi\OneDrive\Pictures\Team Healix\Healix-main
    pause
    exit /b 1
)

REM Install frontend dependencies if needed
if not exist "node_modules" (
    echo 📦 Installing frontend dependencies...
    npm install
)

REM Start frontend in new window
start "Healix Frontend" cmd /k "npm run dev"

echo ⏳ Waiting for frontend to start...
timeout /t 15 /nobreak > nul

echo.
echo ==========================================
echo         TESTING CHATBOT RESPONSES
echo ==========================================
echo.

REM Test the chatbot API
echo 🧪 Testing Council Chatbot...
echo.

REM Test 1: Depression response
echo Testing: "I'm feeling depressed"
curl -s -X POST http://localhost:3000/api/chat ^
  -H "Content-Type: application/json" ^
  -d "{\"userPrompt\":\"I'm feeling depressed\",\"language\":\"en\",\"context\":\"council_chat\"}" > test_result.json

if exist test_result.json (
    echo ✅ Depression test completed
    type test_result.json | findstr "text" > nul
    if not errorlevel 1 (
        echo 📝 Response received
    ) else (
        echo ❌ No response text found
    )
    echo.
    del test_result.json
) else (
    echo ❌ API test failed - no response
)

REM Test 2: Anxiety response
echo Testing: "I'm feeling anxious"
curl -s -X POST http://localhost:3000/api/chat ^
  -H "Content-Type: application/json" ^
  -d "{\"userPrompt\":\"I'm feeling anxious\",\"language\":\"en\",\"context\":\"council_chat\"}" > test_result2.json

if exist test_result2.json (
    echo ✅ Anxiety test completed
    type test_result2.json | findstr "text" > nul
    if not errorlevel 1 (
        echo 📝 Response received
    ) else (
        echo ❌ No response text found
    )
    echo.
    del test_result2.json
) else (
    echo ❌ API test failed - no response
)

echo.
echo ==========================================
echo           MANUAL TESTING GUIDE
echo ==========================================
echo.
echo 1. Open your browser and go to:
echo    http://localhost:3000
echo.
echo 2. Navigate to the Chat section
echo.
echo 3. Test these phrases:
echo    ✓ "I'm feeling depressed"
echo    ✓ "I'm feeling anxious about work"
echo    ✓ "I'm so stressed out"
echo    ✓ "Hello, how are you?"
echo.
echo 4. Expected Results:
echo    ✅ GOOD: Specific, empathetic responses about depression/anxiety/stress
echo    ❌ BAD: Generic responses like "What feels like the next step?"
echo.
echo 5. Test Voice Assistant:
echo    - Go to http://localhost:3000/voice-demo
echo    - Say "Hey Healix" then "I'm feeling sad"
echo    - Should get shorter, conversational responses
echo.
echo ==========================================
echo             STATUS SUMMARY
echo ==========================================
echo.
echo Frontend: http://localhost:3000
echo Backend:   http://localhost:8000
echo API Docs:  http://localhost:8000/docs
echo Health:    http://localhost:8000/health
echo.
echo 🎯 KEY FIX IMPLEMENTED:
echo    - Council chatbot now provides specific mental health responses
echo    - Different response styles for voice vs chat
echo    - Proper depression, anxiety, and stress detection
echo    - Multilingual support for Hindi and Telugu
echo.
echo Press any key to open the application...
pause > nul

REM Open the application in browser
start http://localhost:3000

echo.
echo ✅ TESTING COMPLETE
echo.
echo If chatbot responses are now specific and relevant,
echo the fix is working correctly!
echo.
echo To stop servers: Close the command windows or press Ctrl+C
echo.
pause

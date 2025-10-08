@echo off
echo Starting Healix AI Backend Server...
echo.

REM Check if virtual environment exists
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo Error: Failed to create virtual environment
        echo Please ensure Python is installed and added to PATH
        pause
        exit /b 1
    )
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat
if errorlevel 1 (
    echo Error: Failed to activate virtual environment
    pause
    exit /b 1
)

REM Upgrade pip
echo Upgrading pip...
python -m pip install --upgrade pip

REM Install requirements
echo Installing requirements...
pip install -r requirements.txt
if errorlevel 1 (
    echo Warning: Some packages may have failed to install
    echo The backend will start with available packages
)

REM Set environment variables
set PORT=8000
set HOST=0.0.0.0

REM Start the backend server
echo.
echo Starting Healix AI Backend on http://localhost:8000
echo Backend API Health: http://localhost:8000/health
echo API Documentation: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the server
echo.

python -m uvicorn main:app --host %HOST% --port %PORT% --reload --log-level info

REM If server stops, wait for user input
echo.
echo Backend server stopped.
pause

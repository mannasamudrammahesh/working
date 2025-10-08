@echo off
echo Installing Healix Backend Dependencies...
echo ========================================

REM Upgrade pip first
python -m pip install --upgrade pip

REM Install core dependencies with compatible versions
echo Installing NumPy (compatible with Numba)...
pip install "numpy>=1.21.0,<2.0.0"

echo Installing OpenCV and MediaPipe...
pip install opencv-python==4.8.1.78
pip install mediapipe==0.10.7

echo Installing Flask for Stress Wiper Service...
pip install flask==2.3.3
pip install flask-cors==4.0.0

echo Installing FastAPI for Main Backend...
pip install fastapi==0.104.1
pip install uvicorn==0.24.0
pip install python-multipart==0.0.6

echo Installing AI/ML Libraries...
pip install torch==2.1.1
pip install torchaudio==2.1.1
pip install transformers==4.35.2
pip install openai-whisper==20231117

echo Installing Audio Processing...
pip install pydub==0.25.1
pip install librosa==0.10.1
pip install soundfile==0.12.1

echo Installing Other Dependencies...
pip install scipy==1.11.4
pip install python-dotenv==1.0.0
pip install requests==2.31.0
pip install aiofiles==23.2.0
pip install sentencepiece==0.1.99
pip install sacremoses==0.0.53
pip install datasets==2.14.6
pip install "passlib[bcrypt]==1.7.4"
pip install "numba>=0.56.0,<0.60.0"
pip install Pillow==10.0.1

echo Installing TTS (Text-to-Speech)...
pip install TTS==0.22.0

echo.
echo ========================================
echo Installation Complete!
echo.
echo You can now run:
echo   python main.py
echo   python stress_wiper_service.py
echo ========================================
pause

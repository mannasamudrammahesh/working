#!/usr/bin/env python3
"""
Complete dependency installer for Healix AI Backend
Installs all required AI models and libraries
"""

import subprocess
import sys
import os

def run_command(command, description=""):
    """Run a command and handle errors"""
    print(f"🔧 {description}")
    print(f"Running: {command}")
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ Success: {description}")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed: {description}")
        print(f"Error: {e.stderr}")
        return False

def install_package(package, description=""):
    """Install a Python package"""
    return run_command(f"{sys.executable} -m pip install {package}", f"Installing {description or package}")

def main():
    print("🚀 Installing Complete Healix AI Dependencies...")
    print("=" * 60)
    
    # Core dependencies
    core_packages = [
        ("fastapi[all]", "FastAPI with all extras"),
        ("uvicorn[standard]", "ASGI server with standard features"),
        ("python-multipart", "File upload support"),
        ("pydantic", "Data validation"),
        ("requests", "HTTP client"),
    ]
    
    # AI/ML Core
    ai_core = [
        ("torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu", "PyTorch CPU version"),
        ("transformers", "Hugging Face Transformers"),
        ("tokenizers", "Fast tokenizers"),
        ("datasets", "Hugging Face datasets"),
        ("accelerate", "Training acceleration"),
    ]
    
    # Speech Processing
    speech_packages = [
        ("openai-whisper", "OpenAI Whisper STT"),
        ("librosa", "Audio processing"),
        ("soundfile", "Audio file I/O"),
        ("pydub", "Audio manipulation"),
        ("webrtcvad", "Voice activity detection"),
    ]
    
    # Text-to-Speech (Multiple options for reliability)
    tts_packages = [
        ("TTS", "Coqui TTS"),
        ("gTTS", "Google Text-to-Speech (fallback)"),
        ("pyttsx3", "Offline TTS (fallback)"),
        ("edge-tts", "Microsoft Edge TTS (fallback)"),
    ]
    
    # Translation
    translation_packages = [
        ("sentencepiece", "SentencePiece tokenizer"),
        ("sacremoses", "Moses tokenizer"),
        ("protobuf", "Protocol buffers"),
    ]
    
    # Computer Vision & Gesture Detection
    cv_packages = [
        ("opencv-python", "OpenCV for computer vision"),
        ("mediapipe", "Google MediaPipe"),
        ("numpy", "Numerical computing"),
        ("pillow", "Image processing"),
    ]
    
    # Emotion Detection
    emotion_packages = [
        ("scikit-learn", "Machine learning"),
        ("scipy", "Scientific computing"),
        ("matplotlib", "Plotting (for debugging)"),
    ]
    
    # Additional utilities
    utils = [
        ("python-dotenv", "Environment variables"),
        ("aiofiles", "Async file operations"),
        ("jinja2", "Template engine"),
        ("python-jose[cryptography]", "JWT tokens"),
    ]
    
    all_package_groups = [
        ("Core Dependencies", core_packages),
        ("AI/ML Core", ai_core),
        ("Speech Processing", speech_packages),
        ("Text-to-Speech", tts_packages),
        ("Translation", translation_packages),
        ("Computer Vision", cv_packages),
        ("Emotion Detection", emotion_packages),
        ("Utilities", utils),
    ]
    
    failed_packages = []
    
    for group_name, packages in all_package_groups:
        print(f"\n📦 {group_name}")
        print("-" * 40)
        
        for package_info in packages:
            if isinstance(package_info, tuple):
                package, description = package_info
            else:
                package, description = package_info, package_info
                
            if not install_package(package, description):
                failed_packages.append(f"{package} ({description})")
    
    # Install system dependencies information
    print(f"\n🔧 System Dependencies (Manual Installation Required)")
    print("-" * 50)
    print("For full functionality, also install:")
    print("1. FFmpeg (for audio processing):")
    print("   - Download from: https://ffmpeg.org/download.html")
    print("   - Add to PATH environment variable")
    print("2. Git LFS (for large model files):")
    print("   - Download from: https://git-lfs.github.io/")
    
    # Summary
    print(f"\n{'=' * 60}")
    if failed_packages:
        print(f"❌ {len(failed_packages)} packages failed to install:")
        for pkg in failed_packages:
            print(f"   - {pkg}")
        print("\n💡 Try installing failed packages manually:")
        for pkg in failed_packages:
            print(f"   pip install {pkg.split(' (')[0]}")
    else:
        print("🎉 All packages installed successfully!")
    
    print(f"\n🚀 Next steps:")
    print("1. Install FFmpeg if not already installed")
    print("2. Run: python main.py")
    print("3. Test all endpoints: /health, /stt, /chat, /tts")

if __name__ == "__main__":
    main()

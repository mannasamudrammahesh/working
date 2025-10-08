#!/usr/bin/env python3
"""
Install script for Healix backend dependencies
This script will install all required packages for both main backend and stress wiper service
"""

import subprocess
import sys
import os

def install_package(package):
    """Install a package using pip"""
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", package])
        print(f"✅ Successfully installed {package}")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to install {package}: {e}")
        return False

def main():
    print("🚀 Installing Healix Backend Dependencies...")
    print("=" * 50)
    
    # Core dependencies for both services
    dependencies = [
        "numpy==1.26.4",
        "opencv-python==4.8.1.78", 
        "mediapipe==0.10.7",
        "flask==2.3.3",
        "flask-cors==4.0.0",
        "fastapi==0.104.1",
        "uvicorn==0.24.0",
        "python-multipart==0.0.6",
        "openai-whisper==20231117",
        "transformers==4.35.2",
        "torch==2.1.1",
        "torchaudio==2.1.1",
        "pydub==0.25.1",
        "scipy==1.11.4",
        "librosa==0.10.1",
        "soundfile==0.12.1",
        "python-dotenv==1.0.0",
        "requests==2.31.0",
        "aiofiles==23.2.0",
        "sentencepiece==0.1.99",
        "sacremoses==0.0.53",
        "TTS==0.22.0",
        "datasets==2.14.6",
        "passlib[bcrypt]==1.7.4",
        "numba==0.58.1",
        "Pillow==10.0.1"
    ]
    
    failed_packages = []
    
    for package in dependencies:
        if not install_package(package):
            failed_packages.append(package)
    
    print("\n" + "=" * 50)
    if failed_packages:
        print(f"❌ {len(failed_packages)} packages failed to install:")
        for pkg in failed_packages:
            print(f"   - {pkg}")
        print("\nPlease install these manually or check for conflicts.")
    else:
        print("🎉 All dependencies installed successfully!")
        print("\nYou can now run:")
        print("   python main.py")
        print("   python stress_wiper_service.py")

if __name__ == "__main__":
    main()

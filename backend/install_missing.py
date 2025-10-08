#!/usr/bin/env python3
"""
Quick install script for missing Healix backend dependencies
"""

import subprocess
import sys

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
    print("🔧 Installing missing Healix dependencies...")
    print("=" * 50)
    
    # Essential missing packages
    missing_packages = [
        "sentencepiece",
        "fastapi",
        "uvicorn",
        "python-multipart",
        "numpy",
        "torch",
        "transformers"
    ]
    
    failed_packages = []
    
    for package in missing_packages:
        print(f"Installing {package}...")
        if not install_package(package):
            failed_packages.append(package)
    
    print("\n" + "=" * 50)
    if failed_packages:
        print(f"❌ {len(failed_packages)} packages failed to install:")
        for pkg in failed_packages:
            print(f"   - {pkg}")
    else:
        print("🎉 All essential dependencies installed!")
        print("\nYou can now run:")
        print("   python main.py")

if __name__ == "__main__":
    main()

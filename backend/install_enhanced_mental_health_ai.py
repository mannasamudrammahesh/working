#!/usr/bin/env python3
"""
Enhanced Mental Health AI Installation Script
Installs and configures all dependencies for the comprehensive mental health chatbot system
"""

import subprocess
import sys
import os
import platform
import urllib.request
import json
from pathlib import Path

def run_command(command, description="", check=True):
    """Run a command with proper error handling"""
    print(f"\n{'='*60}")
    print(f"🔄 {description}")
    print(f"{'='*60}")
    print(f"Running: {command}")

    try:
        result = subprocess.run(command, shell=True, check=check,
                              capture_output=True, text=True)
        if result.stdout:
            print(f"✅ Output: {result.stdout}")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Error: {e}")
        if e.stderr:
            print(f"Error details: {e.stderr}")
        return False

def check_python_version():
    """Check Python version compatibility"""
    print("🐍 Checking Python version...")
    version = sys.version_info
    if version.major < 3 or (version.major == 3 and version.minor < 8):
        print(f"❌ Python {version.major}.{version.minor} is not supported. Please use Python 3.8 or higher.")
        return False
    print(f"✅ Python {version.major}.{version.minor}.{version.micro} is compatible")
    return True

def check_pip():
    """Ensure pip is available and updated"""
    print("\n📦 Checking pip...")
    try:
        import pip
        print("✅ pip is available")
        # Update pip
        run_command(f"{sys.executable} -m pip install --upgrade pip", "Updating pip")
        return True
    except ImportError:
        print("❌ pip not found. Please install pip first.")
        return False

def install_core_dependencies():
    """Install core ML and AI dependencies"""
    core_deps = [
        "torch>=2.1.1",
        "transformers>=4.35.2",
        "numpy>=1.26.4",
        "scipy>=1.11.4",
        "scikit-learn>=1.3.2",
        "accelerate>=0.25.0",
        "sentence-transformers>=2.2.2",
        "tokenizers>=0.15.0",
        "safetensors>=0.4.1"
    ]

    print("\n🧠 Installing Core AI/ML Dependencies...")
    for dep in core_deps:
        success = run_command(
            f"{sys.executable} -m pip install '{dep}'",
            f"Installing {dep.split('>=')[0]}",
            check=False
        )
        if not success:
            print(f"⚠️ Warning: Failed to install {dep}")

def install_api_clients():
    """Install API client libraries"""
    api_deps = [
        "google-generativeai>=0.3.2",
        "openai>=1.3.7",
        "aiohttp>=3.9.1",
        "httpx>=0.25.2",
        "requests>=2.31.0"
    ]

    print("\n🔗 Installing API Client Libraries...")
    for dep in api_deps:
        success = run_command(
            f"{sys.executable} -m pip install '{dep}'",
            f"Installing {dep.split('>=')[0]}",
            check=False
        )
        if not success:
            print(f"⚠️ Warning: Failed to install {dep}")

def install_nlp_libraries():
    """Install Natural Language Processing libraries"""
    nlp_deps = [
        "spacy>=3.7.2",
        "nltk>=3.8.1",
        "textblob>=0.17.1"
    ]

    print("\n🔤 Installing NLP Libraries...")
    for dep in nlp_deps:
        success = run_command(
            f"{sys.executable} -m pip install '{dep}'",
            f"Installing {dep.split('>=')[0]}",
            check=False
        )
        if not success:
            print(f"⚠️ Warning: Failed to install {dep}")

    # Download spaCy language models
    print("\n📚 Downloading spaCy language models...")
    spacy_models = ["en_core_web_sm"]
    for model in spacy_models:
        run_command(
            f"{sys.executable} -m spacy download {model}",
            f"Downloading spaCy model: {model}",
            check=False
        )

def install_specialized_models():
    """Install specialized mental health models via Hugging Face"""
    print("\n🏥 Setting up specialized mental health models...")

    # This will be done at runtime through transformers
    models_to_cache = [
        "j-hartmann/emotion-english-distilroberta-base",
        "unitary/toxic-bert"
    ]

    print("Note: Mental health models will be downloaded automatically on first use")
    for model in models_to_cache:
        print(f"  - {model}")

def setup_environment_file():
    """Create .env file from template"""
    print("\n⚙️ Setting up environment configuration...")

    env_example_path = Path(".env.example")
    env_path = Path(".env")

    if env_example_path.exists() and not env_path.exists():
        try:
            with open(env_example_path, 'r', encoding='utf-8') as f:
                env_content = f.read()

            with open(env_path, 'w', encoding='utf-8') as f:
                f.write(env_content)

            print("✅ Created .env file from template")
            print("🔑 Please edit .env file and add your API keys:")
            print("   - GEMINI_API_KEY (get from https://makersuite.google.com/app/apikey)")
            print("   - OPENAI_API_KEY (get from https://platform.openai.com/api-keys)")
            print("   - HUGGINGFACE_API_TOKEN (get from https://huggingface.co/settings/tokens)")
        except Exception as e:
            print(f"⚠️ Warning: Could not create .env file: {e}")
    else:
        print("ℹ️ .env file already exists or .env.example not found")

def create_model_cache_directory():
    """Create directory for caching AI models"""
    print("\n📁 Creating model cache directory...")
    cache_dir = Path("./model_cache")
    try:
        cache_dir.mkdir(exist_ok=True)
        print(f"✅ Model cache directory created: {cache_dir.absolute()}")
    except Exception as e:
        print(f"⚠️ Warning: Could not create model cache directory: {e}")

def create_logs_directory():
    """Create directory for logs"""
    print("\n📋 Creating logs directory...")
    logs_dir = Path("./logs")
    try:
        logs_dir.mkdir(exist_ok=True)
        print(f"✅ Logs directory created: {logs_dir.absolute()}")
    except Exception as e:
        print(f"⚠️ Warning: Could not create logs directory: {e}")

def test_installation():
    """Test the installation by importing key modules"""
    print("\n🧪 Testing installation...")

    test_imports = [
        ("torch", "PyTorch"),
        ("transformers", "Transformers"),
        ("numpy", "NumPy"),
        ("google.generativeai", "Google Gemini"),
        ("openai", "OpenAI"),
        ("sentence_transformers", "Sentence Transformers"),
        ("sklearn", "Scikit-learn"),
        ("spacy", "spaCy")
    ]

    success_count = 0
    for module, name in test_imports:
        try:
            __import__(module)
            print(f"✅ {name} imported successfully")
            success_count += 1
        except ImportError as e:
            print(f"❌ {name} import failed: {e}")

    print(f"\n📊 Installation Summary: {success_count}/{len(test_imports)} modules imported successfully")

    if success_count >= len(test_imports) * 0.8:  # 80% success rate
        print("✅ Installation appears to be successful!")
        return True
    else:
        print("⚠️ Some modules failed to import. Please check the errors above.")
        return False

def check_gpu_availability():
    """Check if GPU is available for acceleration"""
    print("\n🖥️ Checking GPU availability...")
    try:
        import torch
        if torch.cuda.is_available():
            gpu_count = torch.cuda.device_count()
            gpu_name = torch.cuda.get_device_name(0)
            print(f"✅ GPU available: {gpu_name}")
            print(f"   Device count: {gpu_count}")
            print(f"   CUDA version: {torch.version.cuda}")
        else:
            print("ℹ️ No GPU available. Models will run on CPU (slower but functional)")
    except ImportError:
        print("ℹ️ PyTorch not available yet for GPU check")

def display_next_steps():
    """Display next steps after installation"""
    print("\n" + "="*60)
    print("🎉 INSTALLATION COMPLETE!")
    print("="*60)
    print("\n📋 NEXT STEPS:")
    print("1. Edit the .env file and add your API keys:")
    print("   - GEMINI_API_KEY (primary for unique mental health issues)")
    print("   - OPENAI_API_KEY (backup API)")
    print("   - HUGGINGFACE_API_TOKEN (for specialized models)")
    print("\n2. Start the backend server:")
    print("   python main.py")
    print("\n3. Test the enhanced mental health chatbot")
    print("\n🔧 CONFIGURATION TIPS:")
    print("- For best results, obtain a Gemini API key (free tier available)")
    print("- The system works without API keys but with limited capabilities")
    print("- Models will be downloaded automatically on first use")
    print("- GPU acceleration will be used if available")
    print("\n🆘 SUPPORT:")
    print("- Check logs in ./logs/ for debugging")
    print("- Models are cached in ./model_cache/")
    print("- See README files for additional configuration options")

def main():
    """Main installation function"""
    print("🚀 Enhanced Mental Health AI Installation")
    print("=" * 60)
    print("This script will install all dependencies for the comprehensive")
    print("mental health chatbot system with API integration capabilities.")
    print("=" * 60)

    # Check prerequisites
    if not check_python_version():
        sys.exit(1)

    if not check_pip():
        sys.exit(1)

    # Create necessary directories
    create_model_cache_directory()
    create_logs_directory()

    # Install dependencies in order
    install_core_dependencies()
    install_api_clients()
    install_nlp_libraries()
    install_specialized_models()

    # Setup configuration
    setup_environment_file()

    # Check GPU availability
    check_gpu_availability()

    # Test installation
    success = test_installation()

    # Display next steps
    display_next_steps()

    if success:
        print("\n✅ Installation completed successfully!")
        print("You can now start the enhanced mental health AI system.")
    else:
        print("\n⚠️ Installation completed with some issues.")
        print("Please check the errors above and install missing dependencies manually.")

    return success

if __name__ == "__main__":
    try:
        success = main()
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\n❌ Installation cancelled by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n\n❌ Unexpected error during installation: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

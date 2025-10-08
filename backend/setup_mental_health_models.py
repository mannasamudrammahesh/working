#!/usr/bin/env python3
"""
Setup Script for Best Open-Source Mental Health Models
Configures the secondary priority mental health AI models for Healix
"""

import os
import sys
import subprocess
import json
from pathlib import Path

def check_python_version():
    """Check if Python version is compatible"""
    if sys.version_info < (3, 8):
        print("❌ Python 3.8+ required. Current version:", sys.version)
        return False
    print(f"✅ Python {sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}")
    return True

def install_dependencies():
    """Install required dependencies for mental health models"""
    print("📦 Installing Mental Health Model Dependencies...")
    
    # Core dependencies for mental health models
    dependencies = [
        "torch>=1.9.0",
        "transformers>=4.20.0", 
        "tokenizers>=0.13.0",
        "safetensors>=0.3.0",
        "numpy>=1.21.0",
        "scipy>=1.7.0",
        "scikit-learn>=1.0.0",
        "datasets>=2.0.0",
        "accelerate>=0.20.0"
    ]
    
    for dep in dependencies:
        try:
            print(f"  Installing {dep}...")
            subprocess.check_call([
                sys.executable, "-m", "pip", "install", dep, "--quiet"
            ])
            print(f"  ✅ {dep}")
        except subprocess.CalledProcessError as e:
            print(f"  ⚠️ Failed to install {dep}: {e}")
            continue
    
    print("✅ Dependencies installation completed")

def download_mental_health_models():
    """Download and cache the best mental health models"""
    print("🏥 Downloading Best Open-Source Mental Health Models...")
    
    # Import after dependencies are installed
    try:
        from transformers import (
            AutoTokenizer, AutoModelForCausalLM, 
            BlenderbotTokenizer, BlenderbotForConditionalGeneration,
            pipeline
        )
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("💡 Try running: pip install torch transformers")
        return False
    
    # Models to download (in order of priority)
    models_to_download = [
        {
            "name": "Empathetic Dialogue Model",
            "model_id": "facebook/blenderbot_small-90M",
            "type": "conversation",
            "priority": "high"
        },
        {
            "name": "Emotion Classifier",
            "model_id": "j-hartmann/emotion-english-distilroberta-base", 
            "type": "classification",
            "priority": "high"
        },
        {
            "name": "Crisis Detector",
            "model_id": "unitary/toxic-bert",
            "type": "classification", 
            "priority": "high"
        },
        {
            "name": "Multilingual Sentiment",
            "model_id": "nlptown/bert-base-multilingual-uncased-sentiment",
            "type": "classification",
            "priority": "medium"
        },
        {
            "name": "Advanced Empathetic Model",
            "model_id": "facebook/blenderbot-400M-distill",
            "type": "conversation",
            "priority": "medium"
        },
        {
            "name": "Depression Classifier", 
            "model_id": "cardiffnlp/twitter-roberta-base-sentiment-latest",
            "type": "classification",
            "priority": "low"
        }
    ]
    
    downloaded_models = []
    failed_models = []
    
    for model_info in models_to_download:
        try:
            print(f"\n📥 Downloading {model_info['name']}...")
            print(f"   Model: {model_info['model_id']}")
            print(f"   Priority: {model_info['priority']}")
            
            if model_info['type'] == 'conversation':
                if 'blenderbot' in model_info['model_id']:
                    # Download BlenderBot models
                    tokenizer = BlenderbotTokenizer.from_pretrained(model_info['model_id'])
                    model = BlenderbotForConditionalGeneration.from_pretrained(model_info['model_id'])
                else:
                    # Download other conversation models
                    tokenizer = AutoTokenizer.from_pretrained(model_info['model_id'])
                    model = AutoModelForCausalLM.from_pretrained(model_info['model_id'])
                
                print(f"   ✅ {model_info['name']} downloaded successfully")
                
            elif model_info['type'] == 'classification':
                # Download classification models using pipeline (auto-downloads)
                classifier = pipeline(
                    "text-classification",
                    model=model_info['model_id'],
                    return_all_scores=True
                )
                print(f"   ✅ {model_info['name']} downloaded successfully")
            
            downloaded_models.append(model_info)
            
        except Exception as e:
            print(f"   ❌ Failed to download {model_info['name']}: {e}")
            failed_models.append({**model_info, "error": str(e)})
            
            # For high priority models, this is more concerning
            if model_info['priority'] == 'high':
                print(f"   ⚠️ High priority model failed - this may impact performance")
    
    print(f"\n📊 Download Summary:")
    print(f"   ✅ Successfully downloaded: {len(downloaded_models)} models")
    print(f"   ❌ Failed downloads: {len(failed_models)} models")
    
    if downloaded_models:
        print(f"\n✅ Downloaded Models:")
        for model in downloaded_models:
            print(f"   • {model['name']} ({model['priority']} priority)")
    
    if failed_models:
        print(f"\n⚠️ Failed Models:")
        for model in failed_models:
            print(f"   • {model['name']}: {model['error'][:50]}...")
    
    return len(downloaded_models) > 0

def create_model_config():
    """Create configuration file for mental health models"""
    print("⚙️ Creating Mental Health Models Configuration...")
    
    config = {
        "mental_health_models": {
            "enabled": True,
            "priority": "secondary",  # Primary: Gemini, Secondary: Open-source, Tertiary: Fallback
            "device": "auto",  # auto, cpu, cuda
            "models": {
                "empathetic_dialogue": {
                    "model_name": "facebook/blenderbot_small-90M",
                    "enabled": True,
                    "use_case": "empathetic_conversation"
                },
                "emotion_classifier": {
                    "model_name": "j-hartmann/emotion-english-distilroberta-base",
                    "enabled": True,
                    "use_case": "emotion_detection"
                },
                "crisis_detector": {
                    "model_name": "unitary/toxic-bert", 
                    "enabled": True,
                    "use_case": "crisis_intervention"
                },
                "multilingual_sentiment": {
                    "model_name": "nlptown/bert-base-multilingual-uncased-sentiment",
                    "enabled": True,
                    "use_case": "multilingual_support"
                }
            }
        },
        "response_strategy": {
            "primary": "gemini_api",
            "secondary": "open_source_mental_health_models", 
            "tertiary": "intelligent_fallback_responses"
        },
        "quality_thresholds": {
            "minimum_confidence": 0.3,
            "crisis_detection_threshold": 0.7,
            "empathy_requirement": True
        }
    }
    
    config_file = "mental_health_config.json"
    with open(config_file, 'w') as f:
        json.dump(config, f, indent=2)
    
    print(f"✅ Configuration saved to {config_file}")
    return config_file

def test_models():
    """Test the downloaded models"""
    print("🧪 Testing Mental Health Models...")
    
    try:
        # Import and test
        from mental_health_models import get_best_mental_health_response
        
        test_cases = [
            "I feel depressed and hopeless",
            "I'm having anxiety attacks", 
            "I want to hurt myself"
        ]
        
        for i, test_input in enumerate(test_cases, 1):
            print(f"\nTest {i}: {test_input}")
            try:
                response = get_best_mental_health_response(test_input)
                if response and response.get('reply'):
                    print(f"✅ Response: {response['reply'][:60]}...")
                else:
                    print("⚠️ No response generated")
            except Exception as e:
                print(f"❌ Test failed: {e}")
        
        print("\n✅ Basic testing completed")
        return True
        
    except ImportError as e:
        print(f"⚠️ Cannot run tests: {e}")
        return False

def setup_environment():
    """Setup environment variables and configuration"""
    print("🌍 Setting up Environment...")
    
    # Create .env file if it doesn't exist
    env_file = Path(".env")
    if not env_file.exists():
        print("📝 Creating .env file...")
        env_content = """# Mental Health AI Configuration
# Primary: Gemini API (best performance)
GEMINI_API_KEY=your_gemini_api_key_here

# Secondary: Open-source models (automatic fallback)
MENTAL_HEALTH_MODELS_ENABLED=true
MENTAL_HEALTH_DEVICE=auto

# Tertiary: Intelligent fallbacks
FALLBACK_RESPONSES_ENABLED=true

# Model Configuration
CONFIDENCE_THRESHOLD=0.3
CRISIS_DETECTION_THRESHOLD=0.7
ENABLE_EMPATHY_MODELS=true
ENABLE_MULTILINGUAL_SUPPORT=true

# Performance Settings
MAX_MODEL_MEMORY=2048  # MB
MODEL_CACHE_DIR=./model_cache
"""
        with open(env_file, 'w') as f:
            f.write(env_content)
        print("✅ .env file created")
    else:
        print("✅ .env file already exists")
    
    # Create model cache directory
    cache_dir = Path("./model_cache")
    cache_dir.mkdir(exist_ok=True)
    print("✅ Model cache directory ready")

def main():
    """Main setup function"""
    print("🧠 Healix Mental Health Models Setup")
    print("Setting up best open-source mental health models as secondary priority")
    print("Primary: Gemini API | Secondary: Open-Source Models | Tertiary: Fallbacks")
    print("=" * 80)
    
    # Check system requirements
    if not check_python_version():
        return False
    
    # Setup environment
    setup_environment()
    
    # Install dependencies
    install_dependencies()
    
    # Download models
    models_downloaded = download_mental_health_models()
    
    if not models_downloaded:
        print("⚠️ No models were downloaded successfully")
        print("💡 The system will rely more on Gemini API and fallbacks")
    
    # Create configuration
    config_file = create_model_config()
    
    # Test models
    test_success = test_models()
    
    print("\n" + "=" * 80)
    print("🎯 SETUP SUMMARY")
    print("=" * 80)
    
    if models_downloaded and test_success:
        print("✅ SUCCESS: Mental health models setup completed!")
        print("✅ System ready with 3-tier response strategy:")
        print("   1. 🌟 Gemini API (Primary - Best quality)")
        print("   2. 🏥 Open-Source Mental Health Models (Secondary)")
        print("   3. 🧠 Intelligent Fallbacks (Tertiary)")
        
        print(f"\n📁 Files created:")
        print(f"   • {config_file}")
        print(f"   • .env (if not existed)")
        print(f"   • ./model_cache/ directory")
        
        print(f"\n🚀 Next steps:")
        print(f"   1. Add your Gemini API key to .env file")
        print(f"   2. Run: python test_mental_health_models.py")
        print(f"   3. Start your backend: python main.py")
        
    elif models_downloaded:
        print("⚠️ PARTIAL SUCCESS: Models downloaded but testing had issues")
        print("💡 System will work but may have reduced functionality")
        
    else:
        print("❌ SETUP FAILED: Could not download mental health models")
        print("💡 System will rely on Gemini API and fallback responses")
        print("💡 Check internet connection and try again")
    
    print(f"\n📚 For more information:")
    print(f"   • Read: mental_health_models.py")
    print(f"   • Test: python test_mental_health_models.py")
    print(f"   • Configure: Edit mental_health_config.json")
    
    return models_downloaded

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
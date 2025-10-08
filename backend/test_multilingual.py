#!/usr/bin/env python3
"""
Comprehensive test script for Healix multilingual AI backend
Tests all models and features
"""

import requests
import json
import time
from typing import Dict, List

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'
    BOLD = '\033[1m'

def print_header(text: str):
    print(f"\n{Colors.BOLD}{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BOLD}{Colors.BLUE}{text:^60}{Colors.END}")
    print(f"{Colors.BOLD}{Colors.BLUE}{'='*60}{Colors.END}\n")

def print_success(text: str):
    print(f"{Colors.GREEN}✅ {text}{Colors.END}")

def print_error(text: str):
    print(f"{Colors.RED}❌ {text}{Colors.END}")

def print_warning(text: str):
    print(f"{Colors.YELLOW}⚠️  {text}{Colors.END}")

def print_info(text: str):
    print(f"{Colors.BLUE}ℹ️  {text}{Colors.END}")

def find_backend() -> str:
    """Find which port the backend is running on"""
    ports = [8000, 8001, 8002, 8003, 8004, 8005]
    
    for port in ports:
        try:
            url = f"http://localhost:{port}"
            response = requests.get(f"{url}/health", timeout=2)
            if response.status_code == 200:
                print_success(f"Backend found at: {url}")
                return url
        except:
            continue
    
    print_error("Backend not found on any port!")
    print_info("Please start the backend with: python main.py")
    return None

def test_health(base_url: str) -> bool:
    """Test health endpoint"""
    print_header("Testing Backend Health")
    
    try:
        response = requests.get(f"{base_url}/health", timeout=5)
        data = response.json()
        
        print_info(f"Status: {data['status']}")
        print_info("Models Loaded:")
        
        all_loaded = True
        for model, loaded in data['models_loaded'].items():
            if loaded:
                print_success(f"  {model}: Loaded")
            else:
                print_error(f"  {model}: Not Loaded")
                all_loaded = False
        
        print_info("\nAvailable Features:")
        for feature, available in data['available_features'].items():
            if available:
                print_success(f"  {feature}: Available")
            else:
                print_warning(f"  {feature}: Limited")
        
        return all_loaded
        
    except Exception as e:
        print_error(f"Health check failed: {e}")
        return False

def test_chat_multilingual(base_url: str) -> bool:
    """Test chat in multiple languages"""
    print_header("Testing Multilingual Chat (Dynamic AI)")
    
    test_cases = [
        {
            "language": "en",
            "text": "I am feeling stressed and anxious",
            "name": "English"
        },
        {
            "language": "hi",
            "text": "मैं तनाव और चिंता महसूस कर रहा हूं",
            "name": "Hindi"
        },
        {
            "language": "te",
            "text": "నేను ఒత్తిడి మరియు ఆందోళనగా ఉన్నాను",
            "name": "Telugu"
        },
        {
            "language": "ta",
            "text": "நான் மன அழுத்தம் மற்றும் கவலையாக உணர்கிறேன்",
            "name": "Tamil"
        }
    ]
    
    all_passed = True
    
    for test in test_cases:
        print_info(f"\nTesting {test['name']}...")
        print_info(f"Input: {test['text']}")
        
        try:
            response = requests.post(
                f"{base_url}/chat",
                json={
                    "text": test['text'],
                    "session_id": f"test_{test['language']}",
                    "language": test['language']
                },
                timeout=15
            )
            
            if response.status_code == 200:
                data = response.json()
                reply = data.get('reply', '')
                
                # Check if response is dynamic (not predefined)
                predefined_keywords = [
                    "I understand you're going through",
                    "Thank you for sharing",
                    "I hear you"
                ]
                
                is_dynamic = not any(keyword in reply for keyword in predefined_keywords)
                
                if is_dynamic and len(reply) > 20:
                    print_success(f"Response: {reply[:100]}...")
                    print_success("✓ Dynamic AI response (not predefined)")
                else:
                    print_warning(f"Response: {reply[:100]}...")
                    print_warning("⚠ Response may be predefined")
                    all_passed = False
            else:
                print_error(f"Chat failed with status {response.status_code}")
                all_passed = False
                
        except Exception as e:
            print_error(f"Chat test failed: {e}")
            all_passed = False
        
        time.sleep(1)  # Rate limiting
    
    return all_passed

def test_emotion_detection(base_url: str) -> bool:
    """Test emotion detection"""
    print_header("Testing Emotion Detection")
    
    test_cases = [
        {"text": "I am so happy and excited!", "expected": "joy"},
        {"text": "I feel sad and lonely", "expected": "sadness"},
        {"text": "I am very angry and frustrated", "expected": "anger"},
        {"text": "I am worried and anxious", "expected": "fear"}
    ]
    
    all_passed = True
    
    for test in test_cases:
        print_info(f"\nTesting: {test['text']}")
        
        try:
            response = requests.post(
                f"{base_url}/emotion-detect",
                json={"text": test['text']},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                emotion = data.get('dominant_emotion', 'unknown')
                confidence = data.get('confidence', 0)
                
                print_success(f"Detected: {emotion} (confidence: {confidence:.2f})")
                
                if confidence > 0.5:
                    print_success("✓ High confidence detection")
                else:
                    print_warning("⚠ Low confidence")
                    
            else:
                print_error(f"Emotion detection failed")
                all_passed = False
                
        except Exception as e:
            print_error(f"Emotion detection test failed: {e}")
            all_passed = False
        
        time.sleep(0.5)
    
    return all_passed

def test_translation(base_url: str) -> bool:
    """Test translation"""
    print_header("Testing Translation")
    
    test_cases = [
        {
            "text": "Hello, how are you?",
            "source": "en",
            "target": "hi",
            "name": "English to Hindi"
        },
        {
            "text": "I need help",
            "source": "en",
            "target": "te",
            "name": "English to Telugu"
        }
    ]
    
    all_passed = True
    
    for test in test_cases:
        print_info(f"\nTesting {test['name']}...")
        print_info(f"Input: {test['text']}")
        
        try:
            response = requests.post(
                f"{base_url}/translate",
                json={
                    "text": test['text'],
                    "source_lang": test['source'],
                    "target_lang": test['target']
                },
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                translated = data.get('translated_text', '')
                
                if translated and translated != test['text']:
                    print_success(f"Translated: {translated}")
                else:
                    print_warning("Translation may not be working properly")
                    all_passed = False
            else:
                print_error(f"Translation failed")
                all_passed = False
                
        except Exception as e:
            print_error(f"Translation test failed: {e}")
            all_passed = False
        
        time.sleep(0.5)
    
    return all_passed

def test_voices(base_url: str) -> bool:
    """Test available voices"""
    print_header("Testing Available Voices")
    
    try:
        response = requests.get(f"{base_url}/voices", timeout=5)
        
        if response.status_code == 200:
            data = response.json()
            voices = data.get('voices', {})
            
            print_info("Available voices by language:")
            for lang, voice_list in voices.items():
                print_success(f"\n{lang.upper()}:")
                for voice in voice_list:
                    print(f"  • {voice['name']} ({voice['gender']}, {voice['quality']})")
            
            return True
        else:
            print_error("Failed to get voices")
            return False
            
    except Exception as e:
        print_error(f"Voice test failed: {e}")
        return False

def generate_report(results: Dict[str, bool]):
    """Generate test report"""
    print_header("Test Report")
    
    total = len(results)
    passed = sum(1 for v in results.values() if v)
    failed = total - passed
    
    print_info(f"Total Tests: {total}")
    print_success(f"Passed: {passed}")
    if failed > 0:
        print_error(f"Failed: {failed}")
    
    print("\nDetailed Results:")
    for test_name, result in results.items():
        if result:
            print_success(f"  {test_name}")
        else:
            print_error(f"  {test_name}")
    
    success_rate = (passed / total) * 100
    print(f"\n{Colors.BOLD}Success Rate: {success_rate:.1f}%{Colors.END}")
    
    if success_rate == 100:
        print(f"\n{Colors.GREEN}{Colors.BOLD}🎉 All tests passed! System is fully operational.{Colors.END}")
    elif success_rate >= 75:
        print(f"\n{Colors.YELLOW}{Colors.BOLD}⚠️  Most tests passed. Some features may be limited.{Colors.END}")
    else:
        print(f"\n{Colors.RED}{Colors.BOLD}❌ Multiple tests failed. Please check the setup.{Colors.END}")

def main():
    print_header("Healix Multilingual AI Backend Test Suite")
    
    # Find backend
    base_url = find_backend()
    if not base_url:
        return
    
    # Run tests
    results = {}
    
    results["Health Check"] = test_health(base_url)
    time.sleep(1)
    
    results["Multilingual Chat"] = test_chat_multilingual(base_url)
    time.sleep(1)
    
    results["Emotion Detection"] = test_emotion_detection(base_url)
    time.sleep(1)
    
    results["Translation"] = test_translation(base_url)
    time.sleep(1)
    
    results["Voice Support"] = test_voices(base_url)
    
    # Generate report
    generate_report(results)
    
    print(f"\n{Colors.BLUE}Backend URL for frontend: {base_url}{Colors.END}")
    print(f"{Colors.BLUE}Update your .env.local with: PYTHON_BACKEND_URL={base_url}{Colors.END}")

if __name__ == "__main__":
    main()

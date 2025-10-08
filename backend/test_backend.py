#!/usr/bin/env python3
"""
Test script for Healix backend
"""

import requests
import json

def test_backend():
    """Test the backend endpoints"""
    base_urls = [
        "http://localhost:8000",
        "http://localhost:8001", 
        "http://localhost:8002",
        "http://localhost:8003"
    ]
    
    working_url = None
    
    # Find which port the backend is running on
    for url in base_urls:
        try:
            response = requests.get(f"{url}/health", timeout=5)
            if response.status_code == 200:
                working_url = url
                print(f"✅ Backend found at: {url}")
                break
        except requests.exceptions.RequestException:
            continue
    
    if not working_url:
        print("❌ Backend not found on any port")
        return
    
    # Test health endpoint
    try:
        response = requests.get(f"{working_url}/health")
        health_data = response.json()
        print(f"\n🏥 Health Check:")
        print(f"   Status: {health_data['status']}")
        print(f"   Models Loaded:")
        for model, loaded in health_data['models_loaded'].items():
            status = "✅" if loaded else "❌"
            print(f"     {status} {model}")
        print(f"   Available Features:")
        for feature, available in health_data['available_features'].items():
            status = "✅" if available else "❌"
            print(f"     {status} {feature}")
    except Exception as e:
        print(f"❌ Health check failed: {e}")
    
    # Test chat endpoint
    try:
        chat_data = {
            "userPrompt": "Hello, how are you?",
            "language": "en",
            "context": "general"
        }
        response = requests.post(f"{working_url}/chat", json=chat_data, timeout=10)
        if response.status_code == 200:
            chat_response = response.json()
            print(f"\n💬 Chat Test:")
            print(f"   Input: {chat_data['userPrompt']}")
            print(f"   Response: {chat_response.get('text', 'No response')[:100]}...")
        else:
            print(f"❌ Chat test failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Chat test failed: {e}")
    
    print(f"\n🎯 Backend URL for frontend: {working_url}")
    print(f"📝 Update your frontend to use: NEXT_PUBLIC_BACKEND_URL={working_url}")

if __name__ == "__main__":
    test_backend()

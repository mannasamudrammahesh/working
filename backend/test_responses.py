"""
Test script to verify backend responses are mental health focused
"""

import requests
import json

def test_chat(text, language="en", session_id="test"):
    """Test chat endpoint"""
    url = "http://localhost:8000/chat"
    data = {
        "text": text,
        "session_id": session_id,
        "language": language
    }
    
    try:
        response = requests.post(url, json=data, timeout=10)
        if response.status_code == 200:
            result = response.json()
            return result.get('reply', 'No reply')
        else:
            return f"Error: {response.status_code}"
    except Exception as e:
        return f"Error: {e}"

def main():
    print("=" * 70)
    print("Testing Healix Backend Responses")
    print("=" * 70)
    
    test_cases = [
        ("I feel stressed and anxious", "en"),
        ("I'm feeling depressed", "en"),
        ("I can't sleep at night", "en"),
        ("I'm worried about everything", "en"),
        ("मुझे तनाव महसूस हो रहा है", "hi"),
        ("నాకు ఆందోళన ఉంది", "te"),
    ]
    
    for text, lang in test_cases:
        print(f"\nInput ({lang}): {text}")
        response = test_chat(text, lang)
        print(f"Response: {response}")
        print("-" * 70)
    
    print("\n" + "=" * 70)
    print("Test Complete!")
    print("=" * 70)

if __name__ == "__main__":
    main()

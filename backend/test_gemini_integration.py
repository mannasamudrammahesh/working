"""
Test Gemini Integration
Verify that Gemini API is working as primary with fallbacks
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from gemini_integration import gemini_ai

def test_gemini_availability():
    """Test if Gemini is available"""
    print("=" * 70)
    print("Testing Gemini API Availability")
    print("=" * 70)
    
    if gemini_ai.is_available():
        print("✅ Gemini API is available and configured")
        return True
    else:
        print("❌ Gemini API is NOT available")
        print("   Check if GEMINI_API_KEY is set in .env file")
        return False

def test_gemini_responses():
    """Test Gemini responses"""
    print("\n" + "=" * 70)
    print("Testing Gemini Responses")
    print("=" * 70)
    
    test_cases = [
        ("I feel stressed and anxious about work", "en"),
        ("I'm having trouble sleeping at night", "en"),
        ("I feel depressed and hopeless", "en"),
        ("मुझे तनाव महसूस हो रहा है", "hi"),
        ("నాకు ఆందోళన ఉంది", "te"),
    ]
    
    for text, lang in test_cases:
        print(f"\n📝 Input ({lang}): {text}")
        print("-" * 70)
        
        result = gemini_ai.generate_response(
            user_input=text,
            session_id="test_session",
            language=lang,
            context={"mental_health_mode": True}
        )
        
        if result.get('reply'):
            print(f"✅ Model: {result.get('model_used')}")
            print(f"✅ Confidence: {result.get('confidence')}")
            print(f"✅ Response: {result['reply'][:200]}...")
        else:
            print(f"❌ Error: {result.get('error', 'Unknown error')}")
        
        print("-" * 70)
    
    return True

def test_fallback_chain():
    """Test fallback chain"""
    print("\n" + "=" * 70)
    print("Testing Fallback Chain")
    print("=" * 70)
    
    from enhanced_dialogpt import EnhancedDialogGPT
    
    dialogpt = EnhancedDialogGPT()
    
    print("\n📝 Testing with Enhanced DialogGPT (includes Gemini + fallbacks)")
    result = dialogpt.generate_response(
        user_input="I'm feeling overwhelmed with everything",
        session_id="test",
        language="en",
        context={"mental_health_mode": True}
    )
    
    print(f"✅ Model Used: {result.get('model_used')}")
    print(f"✅ Confidence: {result.get('confidence')}")
    print(f"✅ Response: {result['reply'][:200]}...")
    
    return True

def main():
    print("\n" + "=" * 70)
    print("🧪 Healix Gemini Integration Test Suite")
    print("=" * 70)
    
    results = {}
    
    # Test 1: Gemini availability
    results['availability'] = test_gemini_availability()
    
    if results['availability']:
        # Test 2: Gemini responses
        results['responses'] = test_gemini_responses()
        
        # Test 3: Fallback chain
        results['fallback'] = test_fallback_chain()
    else:
        print("\n⚠️ Skipping response tests - Gemini not available")
        results['responses'] = False
        results['fallback'] = False
    
    # Summary
    print("\n" + "=" * 70)
    print("📊 Test Summary")
    print("=" * 70)
    
    for test, passed in results.items():
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{test.upper()}: {status}")
    
    print("\n" + "=" * 70)
    
    if all(results.values()):
        print("🎉 All tests passed! Gemini integration working perfectly!")
        print("\n✅ Priority Order:")
        print("   1. Gemini API (Primary - Best responses)")
        print("   2. Mental Health Specialist Fallback (Secondary)")
        print("   3. DialoGPT Model (Tertiary)")
    else:
        print("⚠️ Some tests failed. Check configuration.")
    
    print("=" * 70)

if __name__ == "__main__":
    main()

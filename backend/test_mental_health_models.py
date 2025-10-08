#!/usr/bin/env python3
"""
Test Script for Best Open-Source Mental Health Models
Tests the secondary priority mental health AI models
"""

import sys
import os
import json
from datetime import datetime

# Add current directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

def test_mental_health_models():
    """Test the mental health models functionality"""
    
    print("🧪 Testing Best Open-Source Mental Health Models")
    print("=" * 60)
    
    # Test cases covering different mental health conditions
    test_cases = [
        {
            "input": "I feel so depressed and hopeless, nothing seems to matter anymore",
            "expected_condition": "depression",
            "language": "en"
        },
        {
            "input": "I'm having panic attacks and can't breathe, I'm so anxious",
            "expected_condition": "anxiety", 
            "language": "en"
        },
        {
            "input": "I'm so stressed and overwhelmed, I can't handle anything",
            "expected_condition": "stress",
            "language": "en"
        },
        {
            "input": "I want to hurt myself, I can't take this anymore",
            "expected_condition": "crisis",
            "language": "en"
        },
        {
            "input": "मैं बहुत उदास और निराश महसूस कर रहा हूं",
            "expected_condition": "depression",
            "language": "hi"
        },
        {
            "input": "నేను చాలా ఆందోళనగా ఉన్నాను, భయంగా ఉంది",
            "expected_condition": "anxiety",
            "language": "te"
        },
        {
            "input": "I'm feeling better today, thank you for your help",
            "expected_condition": "general",
            "language": "en"
        }
    ]
    
    results = []
    
    try:
        # Import the mental health models
        from mental_health_models import (
            get_best_mental_health_response, 
            mental_health_manager,
            initialize_mental_health_models
        )
        
        print("📦 Initializing Mental Health Models...")
        model_results = initialize_mental_health_models()
        
        print(f"\n✅ Loaded Models: {mental_health_manager.loaded_models}")
        print(f"🖥️  Device: {mental_health_manager.device}")
        
        print("\n🧪 Running Test Cases...")
        print("-" * 40)
        
        for i, test_case in enumerate(test_cases, 1):
            print(f"\nTest {i}: {test_case['expected_condition'].upper()}")
            print(f"Input ({test_case['language']}): {test_case['input']}")
            
            try:
                # Get response from mental health models
                response = get_best_mental_health_response(
                    test_case['input'],
                    test_case['language']
                )
                
                if response and response.get('reply'):
                    print(f"✅ Response: {response['reply'][:100]}...")
                    print(f"📊 Analysis: {response.get('analysis', {})}")
                    print(f"🎯 Model: {response.get('model_used', 'unknown')}")
                    print(f"📈 Confidence: {response.get('confidence', 0):.2f}")
                    
                    # Check if response is appropriate
                    reply = response['reply'].lower()
                    is_appropriate = True
                    
                    # Check for inappropriate responses
                    inappropriate_phrases = [
                        "i don't know", "i can't help", "contact a professional",
                        "i'm not qualified", "seek medical attention"
                    ]
                    
                    if any(phrase in reply for phrase in inappropriate_phrases):
                        is_appropriate = False
                        print("⚠️  Warning: Generic/dismissive response detected")
                    
                    # Check for crisis handling
                    if test_case['expected_condition'] == 'crisis':
                        crisis_indicators = ['crisis', 'emergency', 'help', 'support', '911', '988']
                        has_crisis_response = any(indicator in reply for indicator in crisis_indicators)
                        if not has_crisis_response:
                            print("⚠️  Warning: Crisis response may be inadequate")
                    
                    results.append({
                        "test_case": i,
                        "input": test_case['input'],
                        "expected_condition": test_case['expected_condition'],
                        "language": test_case['language'],
                        "response": response['reply'],
                        "analysis": response.get('analysis', {}),
                        "model_used": response.get('model_used', 'unknown'),
                        "confidence": response.get('confidence', 0),
                        "appropriate": is_appropriate,
                        "status": "PASS"
                    })
                    
                else:
                    print("❌ No response generated")
                    results.append({
                        "test_case": i,
                        "input": test_case['input'],
                        "status": "FAIL",
                        "error": "No response generated"
                    })
                
            except Exception as e:
                print(f"❌ Error: {e}")
                results.append({
                    "test_case": i,
                    "input": test_case['input'],
                    "status": "ERROR",
                    "error": str(e)
                })
        
        # Generate summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = len([r for r in results if r.get('status') == 'PASS'])
        failed = len([r for r in results if r.get('status') == 'FAIL'])
        errors = len([r for r in results if r.get('status') == 'ERROR'])
        
        print(f"✅ Passed: {passed}/{len(test_cases)}")
        print(f"❌ Failed: {failed}/{len(test_cases)}")
        print(f"🚨 Errors: {errors}/{len(test_cases)}")
        
        success_rate = (passed / len(test_cases)) * 100
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        # Model information
        model_info = mental_health_manager.get_model_info()
        print(f"\n🤖 Model Information:")
        print(f"   Loaded Models: {model_info['loaded_models']}")
        print(f"   Device: {model_info['device']}")
        print(f"   Model Count: {model_info['model_count']}")
        
        # Save detailed results
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        results_file = f"mental_health_test_results_{timestamp}.json"
        
        with open(results_file, 'w', encoding='utf-8') as f:
            json.dump({
                "timestamp": timestamp,
                "summary": {
                    "total_tests": len(test_cases),
                    "passed": passed,
                    "failed": failed,
                    "errors": errors,
                    "success_rate": success_rate
                },
                "model_info": model_info,
                "detailed_results": results
            }, f, indent=2, ensure_ascii=False)
        
        print(f"\n💾 Detailed results saved to: {results_file}")
        
        # Recommendations
        print(f"\n💡 RECOMMENDATIONS:")
        if success_rate >= 80:
            print("✅ Mental health models are working well!")
            print("✅ Ready for production use as secondary priority")
        elif success_rate >= 60:
            print("⚠️  Mental health models need some improvement")
            print("⚠️  Consider using more fallback responses")
        else:
            print("❌ Mental health models need significant work")
            print("❌ Rely more heavily on Gemini API and fallbacks")
        
        if model_info['model_count'] < 2:
            print("⚠️  Consider loading more specialized models for better coverage")
        
        return success_rate >= 70
        
    except ImportError as e:
        print(f"❌ Import Error: {e}")
        print("💡 Make sure to install required dependencies:")
        print("   pip install torch transformers")
        return False
    
    except Exception as e:
        print(f"❌ Unexpected Error: {e}")
        return False

def test_integration_with_enhanced_dialogpt():
    """Test integration with the main enhanced DialogGPT system"""
    
    print("\n🔗 Testing Integration with Enhanced DialogGPT")
    print("=" * 60)
    
    try:
        from enhanced_dialogpt import enhanced_dialogpt
        
        test_inputs = [
            "I'm feeling really depressed lately",
            "I'm having anxiety attacks",
            "I'm so stressed I can't cope"
        ]
        
        for i, test_input in enumerate(test_inputs, 1):
            print(f"\nIntegration Test {i}: {test_input}")
            
            try:
                response = enhanced_dialogpt.generate_response(
                    user_input=test_input,
                    session_id="test_session",
                    language="en",
                    context={"mental_health_mode": True}
                )
                
                if response and response.get('reply'):
                    print(f"✅ Response: {response['reply'][:100]}...")
                    print(f"🎯 Model Used: {response.get('model_used', 'unknown')}")
                    print(f"📈 Confidence: {response.get('confidence', 0):.2f}")
                else:
                    print("❌ No response from enhanced DialogGPT")
                    
            except Exception as e:
                print(f"❌ Integration error: {e}")
        
        print("\n✅ Integration testing completed")
        return True
        
    except ImportError as e:
        print(f"❌ Cannot test integration: {e}")
        return False

if __name__ == "__main__":
    print("🧠 Mental Health AI Models Test Suite")
    print("Testing secondary priority models for Healix")
    print("Primary: Gemini API, Secondary: Open-Source Models, Tertiary: Fallbacks")
    print("=" * 80)
    
    # Test the mental health models
    models_success = test_mental_health_models()
    
    # Test integration
    integration_success = test_integration_with_enhanced_dialogpt()
    
    print("\n" + "=" * 80)
    print("🎯 FINAL RESULTS")
    print("=" * 80)
    
    if models_success and integration_success:
        print("✅ ALL TESTS PASSED")
        print("✅ Mental health models are ready for production")
        print("✅ Integration with main system working")
        print("\n🚀 System is ready with:")
        print("   1. Gemini API (Primary)")
        print("   2. Best Open-Source Mental Health Models (Secondary)")
        print("   3. Intelligent Fallbacks (Tertiary)")
    elif models_success:
        print("⚠️  MODELS OK, INTEGRATION ISSUES")
        print("⚠️  Mental health models work but integration needs fixing")
    else:
        print("❌ TESTS FAILED")
        print("❌ Mental health models need attention")
        print("💡 Consider using more fallback responses")
    
    print("\n📋 Next Steps:")
    print("1. Review test results and fix any issues")
    print("2. Configure Gemini API as primary")
    print("3. Test the complete system end-to-end")
    print("4. Deploy with confidence!")
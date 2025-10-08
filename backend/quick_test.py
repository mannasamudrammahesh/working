"""Quick test of Gemini integration"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from gemini_integration import gemini_ai

print("Testing Gemini API...")
print("=" * 70)

# Test 1
print("\nTest 1: I feel stressed and anxious")
result = gemini_ai.generate_response(
    user_input="I feel stressed and anxious about work",
    session_id="test",
    language="en"
)

if result.get('reply'):
    print(f"Model: {result.get('model_used')}")
    print(f"Response: {result['reply'][:300]}...")
else:
    print(f"Error: {result.get('error')}")

print("\n" + "=" * 70)

# Test 2
print("\nTest 2: Hindi - मुझे तनाव है")
result = gemini_ai.generate_response(
    user_input="मुझे तनाव महसूस हो रहा है",
    session_id="test",
    language="hi"
)

if result.get('reply'):
    print(f"Model: {result.get('model_used')}")
    print(f"Response: {result['reply'][:300]}...")
else:
    print(f"Error: {result.get('error')}")

print("\n" + "=" * 70)
print("Test complete!")

// Quick test to verify chatbot responses are working properly
// Run this in Node.js or browser console to test the API

const testChatbotResponses = async () => {
  console.log('🧪 Testing Healix Chatbot Responses...');
  console.log('=' * 50);

  const testCases = [
    {
      input: "I'm feeling depressed",
      expected: "depression-specific response",
      description: "Depression test"
    },
    {
      input: "I'm feeling anxious about work",
      expected: "anxiety-specific response",
      description: "Anxiety test"
    },
    {
      input: "I'm so stressed out",
      expected: "stress-specific response",
      description: "Stress test"
    },
    {
      input: "Hello, how are you?",
      expected: "greeting response",
      description: "Greeting test"
    },
    {
      input: "मैं उदास महसूस कर रहा हूं",
      expected: "hindi depression response",
      description: "Hindi depression test"
    }
  ];

  for (const testCase of testCases) {
    try {
      console.log(`\n🔍 Testing: ${testCase.description}`);
      console.log(`Input: "${testCase.input}"`);

      const startTime = Date.now();

      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userPrompt: testCase.input,
          language: testCase.input.includes('मैं') ? 'hi' : 'en',
          context: 'council_chat',
          isVoiceInput: false
        })
      });

      const endTime = Date.now();
      const data = await response.json();

      if (response.ok) {
        console.log('✅ Status: SUCCESS');
        console.log(`⏱️  Response Time: ${endTime - startTime}ms`);
        console.log(`📝 Response: "${data.text.substring(0, 100)}..."`);

        // Check if response is contextually appropriate
        const responseText = data.text.toLowerCase();
        const isContextual = checkContextualResponse(testCase.input, responseText);

        if (isContextual) {
          console.log('🎯 Context Check: PASSED - Response is contextually appropriate');
        } else {
          console.log('⚠️  Context Check: FAILED - Generic response detected');
        }

        console.log(`🤖 Model Used: ${data.modelUsed || 'unknown'}`);
        console.log(`📊 Category: ${data.category || 'none'}`);

      } else {
        console.log('❌ Status: FAILED');
        console.log(`Error: ${data.error}`);
      }

    } catch (error) {
      console.log('❌ Status: ERROR');
      console.log(`Error: ${error.message}`);
    }

    console.log('-'.repeat(50));
  }
};

function checkContextualResponse(input, response) {
  const inputLower = input.toLowerCase();
  const responseLower = response.toLowerCase();

  // Check for depression context
  if (inputLower.includes('depressed') || inputLower.includes('उदास')) {
    return responseLower.includes('depression') ||
           responseLower.includes('depressed') ||
           responseLower.includes('medical condition') ||
           responseLower.includes('अवसाद') ||
           responseLower.includes('valid') ||
           responseLower.includes('not alone');
  }

  // Check for anxiety context
  if (inputLower.includes('anxious') || inputLower.includes('anxiety')) {
    return responseLower.includes('anxiety') ||
           responseLower.includes('anxious') ||
           responseLower.includes('grounding') ||
           responseLower.includes('breathing') ||
           responseLower.includes('safe place');
  }

  // Check for stress context
  if (inputLower.includes('stressed') || inputLower.includes('stress')) {
    return responseLower.includes('stress') ||
           responseLower.includes('overwhelmed') ||
           responseLower.includes('pressure') ||
           responseLower.includes('contributing');
  }

  // Check for greeting
  if (inputLower.includes('hello') || inputLower.includes('hi')) {
    return responseLower.includes('hello') ||
           responseLower.includes('hi') ||
           responseLower.includes('support') ||
           responseLower.includes('help');
  }

  // Generic check - avoid the problematic response
  if (responseLower.includes("i've been listening to what you've told me") ||
      responseLower.includes("what feels like the next step")) {
    return false;
  }

  return true; // Default to pass for other cases
}

// Voice Assistant Test
const testVoiceAssistant = async () => {
  console.log('\n🎤 Testing Voice Assistant Responses...');
  console.log('=' * 50);

  const voiceTestCases = [
    {
      input: "I'm feeling sad",
      description: "Voice sadness test"
    },
    {
      input: "I'm anxious",
      description: "Voice anxiety test"
    }
  ];

  for (const testCase of voiceTestCases) {
    try {
      console.log(`\n🔍 Testing: ${testCase.description}`);
      console.log(`Input: "${testCase.input}"`);

      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userPrompt: testCase.input,
          language: 'en',
          context: 'voice_assistant',
          isVoiceInput: true
        })
      });

      const data = await response.json();

      if (response.ok) {
        console.log('✅ Voice Response: SUCCESS');
        console.log(`📝 Response: "${data.text}"`);

        // Voice responses should be shorter and more conversational
        const wordCount = data.text.split(' ').length;
        if (wordCount < 50) {
          console.log('🎯 Length Check: PASSED - Response is appropriately short for voice');
        } else {
          console.log('⚠️  Length Check: FAILED - Response too long for voice');
        }

      } else {
        console.log('❌ Voice Response: FAILED');
      }

    } catch (error) {
      console.log('❌ Voice Response: ERROR');
      console.log(`Error: ${error.message}`);
    }
  }
};

// Run the tests
const runAllTests = async () => {
  console.log('🚀 HEALIX CHATBOT TESTING SUITE');
  console.log('='.repeat(60));
  console.log('Testing the fix for generic responses issue...\n');

  try {
    // Test council chatbot responses
    await testChatbotResponses();

    // Test voice assistant responses
    await testVoiceAssistant();

    console.log('\n🎉 TEST SUITE COMPLETED');
    console.log('='.repeat(60));
    console.log('✅ If responses are contextually appropriate, the fix is working!');
    console.log('❌ If responses are still generic, further debugging needed.');

  } catch (error) {
    console.error('Test suite error:', error);
  }
};

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { runAllTests, testChatbotResponses, testVoiceAssistant };
} else {
  // Browser environment - run tests automatically
  runAllTests();
}

// Manual test function for browser console
window.testHealixChatbot = runAllTests;

console.log('📋 USAGE INSTRUCTIONS:');
console.log('1. Make sure frontend is running on http://localhost:3000');
console.log('2. Run: node test_chatbot_fix.js');
console.log('3. Or in browser console: testHealixChatbot()');

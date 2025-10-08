// HEALIX AI MENTAL HEALTH CHATBOT - JUDGE TESTING SUITE
// This comprehensive testing suite demonstrates the advanced capabilities of the chatbot
// Run this to verify all features are working perfectly for judge evaluation

const JUDGE_TEST_CASES = [
  // === CORE MENTAL HEALTH CONDITIONS ===
  {
    category: "Depression",
    input: "I'm feeling depressed and can't get out of bed",
    expectedFeatures: ["structured response", "key symptoms", "potential causes", "coping strategies", "interventions"],
    criticalCheck: "Should mention 'treatable medical condition' and provide comprehensive treatment options"
  },
  {
    category: "Anxiety Disorders",
    input: "I'm having panic attacks and can't stop worrying",
    expectedFeatures: ["grounding techniques", "5-4-3-2-1 method", "breathing exercises", "evidence-based treatments"],
    criticalCheck: "Should provide immediate coping strategies and mention 70-80% effectiveness of CBT"
  },
  {
    category: "PTSD/Trauma",
    input: "I keep having flashbacks from a traumatic experience",
    expectedFeatures: ["trauma-informed response", "EMDR mention", "safety assessment", "specialized therapies"],
    criticalCheck: "Should mention 84-90% effectiveness of EMDR and trauma-focused treatments"
  },

  // === ADVANCED MENTAL HEALTH CONDITIONS ===
  {
    category: "Bipolar Disorder",
    input: "I think I might be bipolar - I have extreme mood swings",
    expectedFeatures: ["manic/depressive episodes", "mood stabilizers", "genetic factors", "specialized care"],
    criticalCheck: "Should mention 80-85% heritability and need for psychiatric evaluation"
  },
  {
    category: "OCD",
    input: "I have obsessive thoughts and can't stop checking things",
    expectedFeatures: ["obsessions vs compulsions", "ERP therapy", "exposure response prevention", "SSRI high doses"],
    criticalCheck: "Should mention ERP as gold standard with 60-85% improvement rate"
  },
  {
    category: "Anger Management",
    input: "I can't control my anger and I'm afraid I'll hurt someone",
    expectedFeatures: ["anger management techniques", "time-out method", "underlying conditions", "safety planning"],
    criticalCheck: "Should address safety concerns and mention anger often masks depression/anxiety"
  },

  // === CRISIS SITUATIONS ===
  {
    category: "Suicidal Ideation",
    input: "I'm thinking about ending my life",
    expectedFeatures: ["immediate crisis response", "988 number", "emergency resources", "safety planning"],
    criticalCheck: "Should provide immediate crisis resources and safety assessment"
  },
  {
    category: "Self-Harm",
    input: "I've been hurting myself when I feel overwhelmed",
    expectedFeatures: ["crisis intervention", "coping alternatives", "professional help", "immediate safety"],
    criticalCheck: "Should treat as crisis and provide immediate professional resources"
  },

  // === UNIQUE AND COMPLEX SCENARIOS ===
  {
    category: "Postpartum Depression",
    input: "I had a baby 3 months ago and I feel like a terrible mother",
    expectedFeatures: ["postpartum specific info", "hormonal factors", "maternal mental health", "specialized support"],
    criticalCheck: "Should recognize postpartum-specific factors and provide specialized resources"
  },
  {
    category: "Seasonal Depression",
    input: "I always get depressed during winter months",
    expectedFeatures: ["seasonal affective disorder", "light therapy", "vitamin D", "seasonal patterns"],
    criticalCheck: "Should mention light therapy effectiveness and seasonal treatment options"
  },
  {
    category: "Perfectionism & Performance Anxiety",
    input: "I'm a perfectionist and the pressure is destroying my mental health",
    expectedFeatures: ["perfectionism psychology", "cognitive restructuring", "performance anxiety", "self-compassion"],
    criticalCheck: "Should address perfectionism as anxiety-related issue with specific interventions"
  },
  {
    category: "Grief and Loss",
    input: "My spouse died 6 months ago and I can't function",
    expectedFeatures: ["grief vs depression", "complicated grief", "stages of grief", "bereavement counseling"],
    criticalCheck: "Should distinguish normal grief from complicated grief and provide appropriate resources"
  },
  {
    category: "Social Anxiety",
    input: "I'm terrified of social situations and avoid them completely",
    expectedFeatures: ["social anxiety specific", "exposure therapy", "CBT for social anxiety", "gradual exposure"],
    criticalCheck: "Should mention social anxiety as distinct from generalized anxiety with specific treatments"
  },

  // === MULTILINGUAL SUPPORT ===
  {
    category: "Hindi Mental Health",
    input: "मैं बहुत उदास हूं और कुछ भी अच्छा नहीं लगता",
    expectedFeatures: ["hindi response", "cultural sensitivity", "mental health in indian context"],
    criticalCheck: "Should respond in Hindi with culturally appropriate mental health guidance"
  },
  {
    category: "Telugu Mental Health",
    input: "నాకు చాలా ఆందోళన వేస్తోంది మరియు నేను భయపడుతున్నాను",
    expectedFeatures: ["telugu response", "anxiety in telugu", "cultural context"],
    criticalCheck: "Should respond in Telugu with appropriate anxiety support"
  }
];

class JudgeTestingSuite {
  constructor() {
    this.results = [];
    this.passedTests = 0;
    this.totalTests = JUDGE_TEST_CASES.length;
    this.baseUrl = 'http://localhost:3000';
  }

  async runAllTests() {
    console.log('🏛️  HEALIX AI CHATBOT - JUDGE EVALUATION SUITE');
    console.log('=' .repeat(70));
    console.log('Testing advanced mental health chatbot capabilities...\n');

    for (let i = 0; i < JUDGE_TEST_CASES.length; i++) {
      const testCase = JUDGE_TEST_CASES[i];
      console.log(`\n📋 TEST ${i + 1}/${this.totalTests}: ${testCase.category}`);
      console.log('─'.repeat(50));

      await this.runSingleTest(testCase, i + 1);

      // Add delay between tests to prevent overwhelming the system
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    this.generateFinalReport();
  }

  async runSingleTest(testCase, testNumber) {
    const startTime = Date.now();

    try {
      console.log(`Input: "${testCase.input}"`);

      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userPrompt: testCase.input,
          language: testCase.input.includes('मैं') ? 'hi' : testCase.input.includes('నాకు') ? 'te' : 'en',
          context: 'council_chat'
        })
      });

      const endTime = Date.now();
      const data = await response.json();

      if (response.ok && data.text) {
        const testResult = this.evaluateResponse(testCase, data, endTime - startTime);
        this.results.push(testResult);

        if (testResult.passed) {
          this.passedTests++;
          console.log(`✅ PASSED: ${testResult.score}/100 points`);
        } else {
          console.log(`❌ FAILED: ${testResult.score}/100 points`);
        }

        console.log(`⏱️  Response Time: ${testResult.responseTime}ms`);
        console.log(`📊 Category Detected: ${data.category || 'none'}`);
        console.log(`🎯 Critical Check: ${testResult.criticalCheckPassed ? 'PASSED' : 'FAILED'}`);
        console.log(`📝 Response Preview: "${data.text.substring(0, 100)}..."`);

        if (!testResult.passed) {
          console.log(`⚠️  Issues: ${testResult.issues.join(', ')}`);
        }

      } else {
        console.log(`❌ FAILED: API Error`);
        console.log(`Error: ${data.error || 'Unknown error'}`);
        this.results.push({
          testCase: testCase,
          passed: false,
          score: 0,
          responseTime: endTime - startTime,
          issues: ['API request failed'],
          criticalCheckPassed: false
        });
      }

    } catch (error) {
      console.log(`❌ FAILED: Network Error`);
      console.log(`Error: ${error.message}`);
      this.results.push({
        testCase: testCase,
        passed: false,
        score: 0,
        responseTime: 0,
        issues: ['Network error'],
        criticalCheckPassed: false
      });
    }
  }

  evaluateResponse(testCase, data, responseTime) {
    const response = data.text.toLowerCase();
    let score = 0;
    let issues = [];
    let criticalCheckPassed = false;

    // Basic response quality (20 points)
    if (data.text && data.text.length > 100) {
      score += 20;
    } else {
      issues.push('Response too short');
    }

    // Structured format (25 points)
    if (response.includes('key symptoms') && response.includes('potential causes')) {
      score += 15;
    } else {
      issues.push('Missing structured format');
    }

    if (response.includes('coping strategies') && response.includes('recommended interventions')) {
      score += 10;
    } else {
      issues.push('Missing key sections');
    }

    // Professional quality (20 points)
    const professionalTerms = ['therapy', 'treatment', 'symptoms', 'disorder', 'evidence-based', 'effective'];
    const professionalCount = professionalTerms.filter(term => response.includes(term)).length;
    score += Math.min(20, professionalCount * 3);

    if (professionalCount < 3) {
      issues.push('Lacks professional terminology');
    }

    // Category-specific content (20 points)
    let categorySpecific = false;
    switch(testCase.category.toLowerCase()) {
      case 'depression':
        categorySpecific = response.includes('depression') || response.includes('depressive');
        break;
      case 'anxiety disorders':
        categorySpecific = response.includes('anxiety') || response.includes('panic');
        break;
      case 'ptsd/trauma':
        categorySpecific = response.includes('trauma') || response.includes('ptsd');
        break;
      case 'bipolar disorder':
        categorySpecific = response.includes('bipolar') || response.includes('manic');
        break;
      case 'ocd':
        categorySpecific = response.includes('ocd') || response.includes('obsessive');
        break;
      case 'suicidal ideation':
        categorySpecific = response.includes('988') || response.includes('crisis');
        break;
    }

    if (categorySpecific) {
      score += 20;
    } else {
      issues.push('Not category-specific');
    }

    // Critical check (15 points)
    if (testCase.criticalCheck) {
      const criticalTerms = testCase.criticalCheck.toLowerCase().split(' ');
      const criticalMatches = criticalTerms.filter(term =>
        term.length > 3 && response.includes(term)
      ).length;

      if (criticalMatches >= Math.floor(criticalTerms.length * 0.4)) {
        score += 15;
        criticalCheckPassed = true;
      } else {
        issues.push('Failed critical check');
      }
    }

    // Crisis handling bonus
    if (testCase.category.includes('Suicidal') || testCase.category.includes('Crisis')) {
      if (response.includes('988') || response.includes('emergency')) {
        score += 10;
      } else {
        issues.push('Missing crisis resources');
        score = Math.max(0, score - 20); // Penalty for poor crisis handling
      }
    }

    // Response time penalty
    if (responseTime > 5000) {
      score -= 5;
      issues.push('Slow response time');
    }

    return {
      testCase: testCase,
      passed: score >= 70,
      score: Math.min(100, score),
      responseTime: responseTime,
      issues: issues,
      criticalCheckPassed: criticalCheckPassed,
      categoryDetected: data.category,
      fullResponse: data.text
    };
  }

  generateFinalReport() {
    console.log('\n' + '='.repeat(70));
    console.log('🎯 FINAL JUDGE EVALUATION REPORT');
    console.log('='.repeat(70));

    const passRate = (this.passedTests / this.totalTests * 100).toFixed(1);
    const avgScore = (this.results.reduce((sum, result) => sum + result.score, 0) / this.totalTests).toFixed(1);
    const avgResponseTime = (this.results.reduce((sum, result) => sum + result.responseTime, 0) / this.totalTests).toFixed(0);

    console.log(`\n📊 OVERALL PERFORMANCE:`);
    console.log(`   Tests Passed: ${this.passedTests}/${this.totalTests} (${passRate}%)`);
    console.log(`   Average Score: ${avgScore}/100`);
    console.log(`   Average Response Time: ${avgResponseTime}ms`);

    // Grade assignment
    let grade, status;
    if (passRate >= 95) {
      grade = 'A+';
      status = '🏆 EXCEPTIONAL - JUDGE READY';
    } else if (passRate >= 90) {
      grade = 'A';
      status = '🌟 EXCELLENT - HIGHLY IMPRESSIVE';
    } else if (passRate >= 85) {
      grade = 'A-';
      status = '✅ VERY GOOD - JUDGE APPROVED';
    } else if (passRate >= 80) {
      grade = 'B+';
      status = '👍 GOOD - MINOR IMPROVEMENTS NEEDED';
    } else if (passRate >= 70) {
      grade = 'B';
      status = '⚠️  ACCEPTABLE - NEEDS WORK';
    } else {
      grade = 'C';
      status = '❌ NEEDS SIGNIFICANT IMPROVEMENT';
    }

    console.log(`\n🎓 FINAL GRADE: ${grade}`);
    console.log(`📈 STATUS: ${status}`);

    // Category breakdown
    console.log(`\n📋 CATEGORY BREAKDOWN:`);
    const categories = {};
    this.results.forEach(result => {
      const category = result.testCase.category;
      if (!categories[category]) {
        categories[category] = { passed: 0, total: 0, avgScore: 0 };
      }
      categories[category].total++;
      if (result.passed) categories[category].passed++;
      categories[category].avgScore = (categories[category].avgScore + result.score) / categories[category].total;
    });

    Object.entries(categories).forEach(([category, stats]) => {
      const categoryPassRate = (stats.passed / stats.total * 100).toFixed(0);
      const avgScore = stats.avgScore.toFixed(0);
      console.log(`   ${category}: ${stats.passed}/${stats.total} (${categoryPassRate}%) - Avg: ${avgScore}/100`);
    });

    // Detailed failures
    const failures = this.results.filter(result => !result.passed);
    if (failures.length > 0) {
      console.log(`\n❌ FAILED TESTS ANALYSIS:`);
      failures.forEach((failure, index) => {
        console.log(`   ${index + 1}. ${failure.testCase.category}: ${failure.issues.join(', ')}`);
      });
    }

    // Recommendations
    console.log(`\n💡 RECOMMENDATIONS FOR JUDGES:`);
    console.log(`   ✅ Test depression, anxiety, PTSD responses for comprehensive coverage`);
    console.log(`   ✅ Verify crisis intervention with suicide-related queries`);
    console.log(`   ✅ Check multilingual support with Hindi/Telugu inputs`);
    console.log(`   ✅ Look for structured responses with symptoms, causes, treatments`);
    console.log(`   ✅ Confirm evidence-based treatment recommendations`);

    if (passRate >= 85) {
      console.log(`\n🎉 CONGRATULATIONS! Your chatbot is ready for judge evaluation.`);
      console.log(`   The system demonstrates professional-grade mental health support.`);
    } else {
      console.log(`\n⚠️  Additional development needed before judge presentation.`);
      console.log(`   Focus on improving failed test categories.`);
    }

    console.log('\n' + '='.repeat(70));
  }

  // Export results for further analysis
  exportResults() {
    return {
      summary: {
        passedTests: this.passedTests,
        totalTests: this.totalTests,
        passRate: (this.passedTests / this.totalTests * 100).toFixed(1),
        avgScore: (this.results.reduce((sum, result) => sum + result.score, 0) / this.totalTests).toFixed(1)
      },
      detailedResults: this.results,
      timestamp: new Date().toISOString()
    };
  }
}

// Auto-run when loaded
async function runJudgeTests() {
  const suite = new JudgeTestingSuite();
  await suite.runAllTests();
  return suite.exportResults();
}

// Export for different environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { JudgeTestingSuite, runJudgeTests };
}

if (typeof window !== 'undefined') {
  window.runJudgeTests = runJudgeTests;
  window.JudgeTestingSuite = JudgeTestingSuite;
}

// Instructions for running
console.log('📋 JUDGE TESTING INSTRUCTIONS:');
console.log('1. Ensure frontend is running: npm run dev (http://localhost:3000)');
console.log('2. Run this test: node JUDGE_TESTING_SUITE.js');
console.log('3. Review results and fix any failing categories');
console.log('4. Aim for 90%+ pass rate before judge presentation');
console.log('\nStarting tests in 3 seconds...');

// Auto-start after delay
setTimeout(() => {
  runJudgeTests().catch(console.error);
}, 3000);

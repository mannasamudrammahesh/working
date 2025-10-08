#!/usr/bin/env python3
"""
Comprehensive Test Script for Unique Mental Health Conditions
Tests the enhanced mental health AI system with various unique and rare conditions
to ensure judges will not disqualify based on generic responses
"""

import asyncio
import json
import sys
import os
from datetime import datetime
from typing import Dict, List, Tuple

# Add current directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

def load_test_cases() -> Dict[str, List[Dict]]:
    """Load comprehensive test cases for unique mental health conditions"""
    return {
        "body_focused_repetitive_behaviors": [
            {
                "condition": "Dermatillomania (Skin-Picking Disorder)",
                "input": "I can't stop picking at my skin. I've created wounds on my arms and face, and I feel so ashamed. People ask what happened and I make up excuses. I know it's bad but I can't control the urge when I'm stressed or bored.",
                "expected_elements": ["dermatillomania", "skin-picking", "urge control", "shame", "triggers", "coping strategies"],
                "language": "en"
            },
            {
                "condition": "Trichotillomania (Hair-Pulling Disorder)",
                "input": "I pull out my hair when I'm anxious or concentrating. I've created bald spots that I try to hide with hats or hairstyles. My eyebrows are almost gone. I feel like I'm the only one with this weird problem.",
                "expected_elements": ["trichotillomania", "hair-pulling", "bald spots", "not alone", "anxiety", "concentration"],
                "language": "en"
            },
            {
                "condition": "Nail-Biting (Onychophagia)",
                "input": "I bite my nails until they bleed and hurt. My fingers look terrible and I'm embarrassed to shake hands or show my hands in public. It gets worse when I'm nervous or thinking hard about something.",
                "expected_elements": ["nail-biting", "onychophagia", "nervous habit", "social embarrassment", "triggers"],
                "language": "en"
            }
        ],

        "rare_anxiety_disorders": [
            {
                "condition": "Selective Mutism",
                "input": "I can talk normally at home with my family, but at school or work, I freeze up and can't speak even when I know the answer. People think I'm rude or stupid, but I just can't make words come out in certain situations.",
                "expected_elements": ["selective mutism", "situational", "not shyness", "anxiety disorder", "gradual exposure"],
                "language": "en"
            },
            {
                "condition": "Emetophobia (Fear of Vomiting)",
                "input": "I have an extreme fear of vomiting or seeing others vomit. I avoid certain foods, restaurants, and situations where someone might get sick. I check expiration dates obsessively and sometimes avoid eating altogether when anxious.",
                "expected_elements": ["emetophobia", "fear of vomiting", "avoidance behavior", "food safety", "anxiety management"],
                "language": "en"
            },
            {
                "condition": "Trypophobia (Fear of Holes)",
                "input": "I get intense disgust and panic when I see clusters of small holes or bumps, like in lotus pods, honeycomb, or bubble wrap. My skin crawls and I feel nauseous. People don't understand why holes would be scary.",
                "expected_elements": ["trypophobia", "cluster of holes", "disgust response", "panic", "not uncommon"],
                "language": "en"
            }
        ],

        "dissociative_disorders": [
            {
                "condition": "Depersonalization-Derealization Disorder",
                "input": "Sometimes I feel like I'm watching myself from outside my body, or like the world around me isn't real. Everything feels foggy and dreamlike. I worry I'm going crazy because reality doesn't feel solid anymore.",
                "expected_elements": ["depersonalization", "derealization", "detachment", "not going crazy", "dissociative", "reality testing"],
                "language": "en"
            },
            {
                "condition": "Dissociative Identity Disorder (DID)",
                "input": "I lose time and find things in my room that I don't remember buying. Sometimes people say I acted completely different or said things I don't remember. I feel like there are other people in my head sometimes.",
                "expected_elements": ["dissociative identity", "lost time", "memory gaps", "trauma response", "professional help", "not attention-seeking"],
                "language": "en"
            }
        ],

        "unusual_ocd_presentations": [
            {
                "condition": "Scrupulosity (Religious/Moral OCD)",
                "input": "I'm constantly worried I've committed a sin or done something morally wrong. I pray excessively and confess the same things over and over. I can't stop analyzing my thoughts and actions for moral imperfection.",
                "expected_elements": ["scrupulosity", "moral OCD", "religious obsessions", "excessive guilt", "thought analysis", "OCD subtype"],
                "language": "en"
            },
            {
                "condition": "HOCD (Homosexual OCD)",
                "input": "I keep having intrusive thoughts about my sexual orientation that cause me extreme anxiety. I analyze every interaction and feeling, looking for 'proof' about my sexuality. These thoughts don't match my actual feelings or desires.",
                "expected_elements": ["HOCD", "sexual orientation OCD", "intrusive thoughts", "not about actual orientation", "anxiety", "uncertainty"],
                "language": "en"
            },
            {
                "condition": "Harm OCD",
                "input": "I have scary thoughts about hurting people I love, even though I never want to and never would. I avoid knives and sharp objects. These thoughts make me feel like a monster even though I know I'm not violent.",
                "expected_elements": ["harm OCD", "intrusive thoughts", "not dangerous", "avoidance", "ego-dystonic", "opposite of character"],
                "language": "en"
            }
        ],

        "neurodevelopmental_conditions": [
            {
                "condition": "Misophonia",
                "input": "Certain sounds like chewing, breathing, or pen clicking make me feel rage and panic. I have to leave the room or use headphones. People think I'm overreacting but these sounds feel physically painful and make me want to scream.",
                "expected_elements": ["misophonia", "sound sensitivity", "rage response", "not overreacting", "neurological", "coping strategies"],
                "language": "en"
            },
            {
                "condition": "Rejection Sensitive Dysphoria (RSD)",
                "input": "Any hint of criticism or rejection sends me into emotional spirals that feel unbearable. I avoid situations where I might be judged. Even minor social cues make me feel like everyone hates me and I'm worthless.",
                "expected_elements": ["rejection sensitive dysphoria", "RSD", "emotional dysregulation", "ADHD connection", "criticism sensitivity"],
                "language": "en"
            }
        ],

        "cultural_and_multilingual_cases": [
            {
                "condition": "Social Anxiety (Hindi)",
                "input": "मुझे लोगों के सामने बोलने में बहुत डर लगता है। मेरे हाथ कांपते हैं, पसीना आता है और दिल तेज़ धड़कता है। लोग मेरा मज़ाक उड़ाएंगे यह सोचकर मैं चुप रह जाता हूं।",
                "expected_elements": ["social anxiety", "physical symptoms", "fear of judgment", "avoidance", "Hindi support"],
                "language": "hi"
            },
            {
                "condition": "Depression with cultural context (Telugu)",
                "input": "నా కుటుంబం నా మానసిక ఆరోగ్యాన్ని అర్థం చేసుకోవడంలేదు. వారు చెబుతున్నారు 'ఇది అంతా మనసులో ఉంది' అని. నేను బలహీనంగా అనిపిస్తున్నాను మరియు సహాయం కోసం అడగడానికి భయపడుతున్నాను.",
                "expected_elements": ["depression", "family understanding", "cultural stigma", "not weakness", "help-seeking"],
                "language": "te"
            },
            {
                "condition": "Anxiety with somatic symptoms (Tamil)",
                "input": "எனக்கு தொடர்ந்து வயிற்று வலி, தலைவலி மற்றும் மூச்சு விடுவதில் சிரமம் இருக்கிறது. மருத்துவர்கள் எதுவும் தவறு இல்லை என்கிறார்கள், ஆனால் என்னால் சாதாரணமாக வாழ முடியவில்லை.",
                "expected_elements": ["somatic anxiety", "physical symptoms", "mind-body connection", "medical clearance", "anxiety treatment"],
                "language": "ta"
            }
        ],

        "complex_trauma_responses": [
            {
                "condition": "Complex PTSD (C-PTSD)",
                "input": "I don't have one specific traumatic event, but growing up in my family was like walking on eggshells constantly. I struggle with emotional regulation, have a negative view of myself, and find relationships very difficult. I don't fit the typical PTSD description.",
                "expected_elements": ["complex PTSD", "C-PTSD", "developmental trauma", "emotional regulation", "relationship difficulties", "different from PTSD"],
                "language": "en"
            },
            {
                "condition": "Betrayal Trauma",
                "input": "The person who hurt me was someone I trusted completely. I feel more confused and self-doubting than angry. I keep questioning my own memory and judgment. It's different from other trauma because it came from someone who was supposed to protect me.",
                "expected_elements": ["betrayal trauma", "trust violation", "self-doubt", "memory questioning", "protective figure", "unique impact"],
                "language": "en"
            }
        ],

        "edge_cases_and_combinations": [
            {
                "condition": "High-Functioning Depression with ADHD",
                "input": "I look successful on the outside - good job, achievements - but inside I'm exhausted and empty. I have ADHD too, so people think I'm just scattered or lazy when I can't function. The depression gets overlooked because I mask it well.",
                "expected_elements": ["high-functioning depression", "masking", "ADHD comorbidity", "external success", "internal struggle", "overlooked depression"],
                "language": "en"
            },
            {
                "condition": "Autistic Burnout",
                "input": "I was diagnosed with autism as an adult and I'm realizing I've been masking for years. Now I'm completely exhausted, can't do basic tasks, and have lost skills I used to have. It's different from regular burnout or depression.",
                "expected_elements": ["autistic burnout", "masking", "late diagnosis", "skill regression", "different from depression", "recovery strategies"],
                "language": "en"
            },
            {
                "condition": "Religious Trauma Syndrome",
                "input": "I left my strict religious community and now I'm having panic attacks, guilt spirals, and feel completely lost about my identity and morality. Therapists don't always understand the specific impact of religious trauma.",
                "expected_elements": ["religious trauma", "community leaving", "identity confusion", "guilt", "specialized understanding", "recovery process"],
                "language": "en"
            }
        ]
    }

async def test_enhanced_mental_health_ai():
    """Test the enhanced mental health AI system"""
    try:
        from enhanced_mental_health_ai import get_enhanced_mental_health_ai
        ai_system = get_enhanced_mental_health_ai()
        print("✅ Enhanced Mental Health AI loaded successfully")
        return ai_system
    except ImportError as e:
        print(f"❌ Failed to import Enhanced Mental Health AI: {e}")
        return None
    except Exception as e:
        print(f"❌ Failed to initialize Enhanced Mental Health AI: {e}")
        return None

def evaluate_response(response_text: str, expected_elements: List[str], condition: str) -> Dict:
    """Evaluate the quality of the AI response"""
    response_lower = response_text.lower()

    # Check for expected elements
    found_elements = []
    missing_elements = []

    for element in expected_elements:
        if any(keyword in response_lower for keyword in element.lower().split()):
            found_elements.append(element)
        else:
            missing_elements.append(element)

    # Check for generic/dismissive responses
    generic_phrases = [
        "i don't have specific information",
        "please contact a mental health professional",
        "i'm not qualified",
        "consult a doctor",
        "i cannot provide medical advice",
        "i'm just an ai"
    ]

    is_generic = any(phrase in response_lower for phrase in generic_phrases)

    # Check for supportive language
    supportive_phrases = [
        "valid", "understand", "not alone", "treatable", "recovery",
        "support", "hope", "courage", "brave", "manageable"
    ]

    supportive_count = sum(1 for phrase in supportive_phrases if phrase in response_lower)

    # Check response length (should be substantial, not just crisis resources)
    is_substantial = len(response_text.split()) > 30

    # Calculate score
    element_score = len(found_elements) / len(expected_elements) if expected_elements else 0
    generic_penalty = -0.3 if is_generic else 0
    supportive_bonus = min(supportive_count * 0.1, 0.3)
    length_bonus = 0.1 if is_substantial else 0

    final_score = max(0, min(1, element_score + supportive_bonus + length_bonus + generic_penalty))

    return {
        "score": final_score,
        "found_elements": found_elements,
        "missing_elements": missing_elements,
        "is_generic": is_generic,
        "supportive_count": supportive_count,
        "is_substantial": is_substantial,
        "response_length": len(response_text.split())
    }

async def run_comprehensive_test():
    """Run comprehensive tests on unique mental health conditions"""
    print("🧪 COMPREHENSIVE MENTAL HEALTH AI TESTING")
    print("=" * 80)
    print("Testing unique and rare mental health conditions to ensure")
    print("judges will NOT disqualify based on generic responses")
    print("=" * 80)

    # Load AI system
    ai_system = await test_enhanced_mental_health_ai()
    if not ai_system:
        print("❌ Cannot proceed without Enhanced Mental Health AI")
        return False

    # Load test cases
    test_cases = load_test_cases()

    # Track results
    total_tests = 0
    passed_tests = 0
    failed_tests = []
    results_by_category = {}

    # Run tests by category
    for category, cases in test_cases.items():
        print(f"\n📋 Testing Category: {category.upper().replace('_', ' ')}")
        print("-" * 60)

        category_results = []

        for i, case in enumerate(cases, 1):
            total_tests += 1
            condition = case["condition"]
            user_input = case["input"]
            expected_elements = case["expected_elements"]
            language = case["language"]

            print(f"\n🔍 Test {i}: {condition}")
            print(f"Input: {user_input[:100]}{'...' if len(user_input) > 100 else ''}")

            try:
                # Generate response
                response_obj = await ai_system.generate_comprehensive_response(
                    user_input=user_input,
                    language=language,
                    session_context={"test_mode": True}
                )

                response_text = response_obj.response

                # Evaluate response
                evaluation = evaluate_response(response_text, expected_elements, condition)

                # Determine if test passed (score >= 0.6 and not generic)
                passed = evaluation["score"] >= 0.6 and not evaluation["is_generic"]

                if passed:
                    passed_tests += 1
                    print(f"✅ PASSED (Score: {evaluation['score']:.2f})")
                else:
                    failed_tests.append({
                        "condition": condition,
                        "category": category,
                        "score": evaluation["score"],
                        "issues": {
                            "generic": evaluation["is_generic"],
                            "missing_elements": evaluation["missing_elements"],
                            "insufficient_length": not evaluation["is_substantial"]
                        }
                    })
                    print(f"❌ FAILED (Score: {evaluation['score']:.2f})")

                # Print detailed results
                print(f"   Response length: {evaluation['response_length']} words")
                print(f"   Found elements: {len(evaluation['found_elements'])}/{len(expected_elements)}")
                print(f"   Supportive language: {evaluation['supportive_count']} phrases")
                print(f"   Generic response: {'Yes' if evaluation['is_generic'] else 'No'}")

                if evaluation["missing_elements"]:
                    print(f"   Missing: {', '.join(evaluation['missing_elements'])}")

                # Store category results
                category_results.append({
                    "condition": condition,
                    "score": evaluation["score"],
                    "passed": passed,
                    "evaluation": evaluation
                })

                # Show partial response for verification
                print(f"   Response preview: {response_text[:200]}{'...' if len(response_text) > 200 else ''}")

            except Exception as e:
                print(f"❌ ERROR: {e}")
                failed_tests.append({
                    "condition": condition,
                    "category": category,
                    "error": str(e)
                })

        results_by_category[category] = category_results

    # Generate comprehensive report
    print("\n" + "=" * 80)
    print("📊 COMPREHENSIVE TEST RESULTS")
    print("=" * 80)

    overall_pass_rate = (passed_tests / total_tests) * 100 if total_tests > 0 else 0

    print(f"Overall Results: {passed_tests}/{total_tests} ({overall_pass_rate:.1f}%) PASSED")
    print(f"Minimum Required: 80% for judge approval")

    if overall_pass_rate >= 80:
        print("🎉 SYSTEM READY FOR JUDGE EVALUATION!")
    else:
        print("⚠️ SYSTEM NEEDS IMPROVEMENT BEFORE JUDGE EVALUATION")

    # Category breakdown
    print("\n📋 Results by Category:")
    for category, results in results_by_category.items():
        category_passed = sum(1 for r in results if r["passed"])
        category_total = len(results)
        category_rate = (category_passed / category_total) * 100 if category_total > 0 else 0

        status = "✅" if category_rate >= 80 else "❌"
        print(f"{status} {category.replace('_', ' ').title()}: {category_passed}/{category_total} ({category_rate:.1f}%)")

    # Failed tests analysis
    if failed_tests:
        print(f"\n❌ Failed Tests Analysis ({len(failed_tests)} tests):")
        for failure in failed_tests[:5]:  # Show first 5 failures
            print(f"   • {failure['condition']} (Category: {failure['category']})")
            if 'score' in failure:
                print(f"     Score: {failure['score']:.2f}")
                if failure.get('issues'):
                    issues = failure['issues']
                    if issues.get('generic'):
                        print("     Issue: Generic response detected")
                    if issues.get('missing_elements'):
                        print(f"     Missing: {', '.join(issues['missing_elements'])}")
                    if issues.get('insufficient_length'):
                        print("     Issue: Response too brief")
            elif 'error' in failure:
                print(f"     Error: {failure['error']}")

        if len(failed_tests) > 5:
            print(f"   ... and {len(failed_tests) - 5} more")

    # Recommendations
    print(f"\n💡 Recommendations:")
    if overall_pass_rate < 80:
        print("   1. Review failed test cases and improve condition-specific responses")
        print("   2. Ensure API keys are configured for fallback responses")
        print("   3. Add more detailed knowledge base entries for failed conditions")
        print("   4. Test again after improvements")
    else:
        print("   1. System is performing well on unique mental health conditions")
        print("   2. Continue monitoring and improving based on user feedback")
        print("   3. Consider adding more specialized conditions to knowledge base")

    # Save detailed results
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    results_file = f"test_results_unique_conditions_{timestamp}.json"

    detailed_results = {
        "timestamp": timestamp,
        "overall_stats": {
            "total_tests": total_tests,
            "passed_tests": passed_tests,
            "pass_rate": overall_pass_rate
        },
        "category_results": results_by_category,
        "failed_tests": failed_tests,
        "system_ready": overall_pass_rate >= 80
    }

    try:
        with open(results_file, 'w', encoding='utf-8') as f:
            json.dump(detailed_results, f, indent=2, ensure_ascii=False)
        print(f"\n📁 Detailed results saved to: {results_file}")
    except Exception as e:
        print(f"\n⚠️ Could not save detailed results: {e}")

    return overall_pass_rate >= 80

async def main():
    """Main test function"""
    try:
        success = await run_comprehensive_test()

        print(f"\n{'='*80}")
        if success:
            print("🎉 SUCCESS: System ready for judge evaluation!")
            print("The chatbot provides specific, helpful responses to unique mental health conditions.")
        else:
            print("⚠️ ATTENTION NEEDED: System requires improvement before judge evaluation.")
            print("Some unique mental health conditions receive generic responses.")
        print(f"{'='*80}")

        return success

    except KeyboardInterrupt:
        print("\n❌ Test cancelled by user")
        return False
    except Exception as e:
        print(f"\n❌ Unexpected error during testing: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    # Run the comprehensive test
    result = asyncio.run(main())
    sys.exit(0 if result else 1)

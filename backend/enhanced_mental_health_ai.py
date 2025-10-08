"""
Enhanced Mental Health AI System with Comprehensive Knowledge Base
Integrates multiple models and APIs for handling unique mental health issues
"""

import os
import json
import re
import asyncio
import logging
from typing import Dict, List, Optional, Tuple, Any
from datetime import datetime
import torch
from transformers import (
    AutoTokenizer, AutoModelForSequenceClassification,
    pipeline, AutoModel, BertTokenizer, BertModel
)
import google.generativeai as genai
from openai import OpenAI
import requests
from dataclasses import dataclass

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class MentalHealthResponse:
    response: str
    confidence: float
    category: str
    urgency_level: str
    resources: List[str]
    follow_up_questions: List[str]
    coping_strategies: List[str]

class ComprehensiveMentalHealthKnowledgeBase:
    """Comprehensive mental health knowledge base with detailed responses"""

    def __init__(self):
        self.conditions_db = self._load_mental_health_database()
        self.crisis_keywords = self._load_crisis_keywords()
        self.coping_strategies = self._load_coping_strategies()
        self.professional_resources = self._load_professional_resources()

    def _load_mental_health_database(self) -> Dict:
        """Load comprehensive mental health conditions database"""
        return {
            # Anxiety Disorders
            "generalized_anxiety": {
                "symptoms": ["excessive worry", "restlessness", "fatigue", "difficulty concentrating", "irritability", "muscle tension", "sleep problems"],
                "response_templates": {
                    "en": "I understand you're experiencing symptoms that sound like generalized anxiety. Persistent worry and physical tension are common signs. Let's explore some immediate coping techniques: try the 4-7-8 breathing method (inhale for 4, hold for 7, exhale for 8). What specific situations trigger your worry the most?",
                    "hi": "मैं समझता हूं कि आप सामान्यीकृत चिंता के लक्षणों का अनुभव कर रहे हैं। लगातार चिंता और शारीरिक तनाव सामान्य संकेत हैं। आइए कुछ तत्काल मुकाबला तकनीकों का पता लगाएं।",
                    "te": "మీరు సాధారణీకరించిన ఆందోళన లక్షణాలను అనుభవిస్తున్నారని నేను అర్థం చేసుకున్నాను। నిరంతర ఆందోళన మరియు భౌతిక ఒత్తిడి సాధారణ సంకేతాలు.",
                    "ta": "நீங்கள் பொதுவான கவலைக் கோளாறின் அறிகுறிகளை அனுபவிக்கிறீர்கள் என்பதை நான் புரிந்துகொள்கிறேன். தொடர்ச்சியான கவலை மற்றும் உடல் பதற்றம் பொதுவான அறிகுறிகள்."
                },
                "coping_strategies": ["breathing_exercises", "progressive_muscle_relaxation", "grounding_techniques", "mindfulness_meditation"],
                "urgency_level": "moderate",
                "resources": ["therapy_recommendations", "anxiety_support_groups", "self_help_apps"]
            },

            "panic_disorder": {
                "symptoms": ["panic attacks", "fear of future attacks", "avoidance behavior", "physical symptoms during attacks", "chest pain", "shortness of breath"],
                "response_templates": {
                    "en": "Panic attacks can be incredibly frightening, but they are treatable. During an attack, remember: you are safe, this will pass, and you're not in danger. Try the 5-4-3-2-1 grounding technique: name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste. Are you currently experiencing panic attacks regularly?",
                    "hi": "पैनिक अटैक बेहद डरावने हो सकते हैं, लेकिन वे उपचार योग्य हैं। अटैक के दौरान याद रखें: आप सुरक्षित हैं, यह गुजर जाएगा, और आप खतरे में नहीं हैं।",
                    "te": "పానిక్ దాడులు చాలా భయానకంగా ఉండవచ్చు, కానీ అవి చికిత్స చేయదగినవి. దాడి సమయంలో గుర్తుంచుకోండి: మీరు సురక్షితంగా ఉన్నారు, ఇది గడిచిపోతుంది.",
                    "ta": "பீதி தாக்குதல்கள் மிகவும் பயமுறுத்துவதாக இருக்கலாம், ஆனால் அவை சிகிச்சையளிக்கக்கூடியவை. தாக்குதலின் போது நினைவில் கொள்ளுங்கள்: நீங்கள் பாதுகாப்பாக இருக்கிறீர்கள்."
                },
                "coping_strategies": ["grounding_techniques", "breathing_exercises", "panic_attack_management", "exposure_therapy"],
                "urgency_level": "high",
                "resources": ["emergency_techniques", "panic_support_groups", "cbt_therapy"]
            },

            # Depression Spectrum
            "major_depression": {
                "symptoms": ["persistent sadness", "loss of interest", "fatigue", "sleep changes", "appetite changes", "hopelessness", "worthlessness"],
                "response_templates": {
                    "en": "I hear you're experiencing symptoms of depression. These feelings are valid, and reaching out shows tremendous courage. Depression affects both your mind and body, but recovery is possible. Small steps matter - have you been able to maintain any daily routines? Let's work together to find strategies that feel manageable for you right now.",
                    "hi": "मैं सुन रहा हूं कि आप अवसाद के लक्षणों का अनुभव कर रहे हैं। ये भावनाएं वैध हैं, और संपर्क करना जबरदस्त साहस दिखाता है। अवसाद आपके मन और शरीर दोनों को प्रभावित करता है।",
                    "te": "మీరు నిరాశ లక్షణాలను అనుభవిస్తున్నారని నేను వింటున్నాను. ఈ భావనలు చెల్లుబాటు అవుతాయి, మరియు చేరువ అయ్యడం అపారమైన ధైర్యాన్ని చూపుతుంది।",
                    "ta": "நீங்கள் மனச்சோர்வின் அறிகுறிகளை அனுபவிக்கிறீர்கள் என்பதை நான் கேட்கிறேன். இந்த உணர்வுகள் செல்லுபடியாகும், மற்றும் அணுகுவது மகத்தான தைரியத்தைக் காட்டுகிறது."
                },
                "coping_strategies": ["behavioral_activation", "daily_routine_building", "social_connection", "physical_activity"],
                "urgency_level": "high",
                "resources": ["depression_therapy", "support_groups", "medication_consultation"]
            },

            # Trauma and PTSD
            "ptsd": {
                "symptoms": ["flashbacks", "nightmares", "avoidance", "hypervigilance", "emotional numbing", "intrusive thoughts"],
                "response_templates": {
                    "en": "Thank you for sharing something so difficult. PTSD symptoms are your mind's way of trying to protect you after a traumatic experience. You're not broken - you're responding to something overwhelming. Healing is possible with the right support. Are you currently in a safe environment? Let's focus on grounding techniques that can help you feel more present and secure.",
                    "hi": "इतनी कठिन बात साझा करने के लिए धन्यवाद। PTSD के लक्षण एक दर्दनाक अनुभव के बाद आपकी रक्षा करने के लिए आपके मन का तरीका है। आप टूटे नहीं हैं।",
                    "te": "ఇంత కష్టమైన విషయాన్ని పంచుకున్నందుకు ధన్యవాదాలు. PTSD లక్షణలు అధిక ఒత్తిడితో కూడిన అనుభవం తర్వాత మిమ్మల్ని రక్షించడానికి మీ మనస్సు యొక్క మార్గం.",
                    "ta": "இவ்வளவு கடினமான விஷயத்தைப் பகிர்ந்து கொண்டதற்கு நன்றி. PTSD அறிகுறிகள் அதிர்ச்சிகரமான அனுभவத்திற்குப் பிறகு உங்களைப் பாதுகாக்க உங்கள் மனதின் வழி."
                },
                "coping_strategies": ["grounding_techniques", "trauma_informed_care", "emdr_therapy", "safety_planning"],
                "urgency_level": "high",
                "resources": ["trauma_specialists", "ptsd_support_groups", "crisis_resources"]
            },

            # Eating Disorders
            "eating_disorders": {
                "symptoms": ["disordered eating patterns", "body image issues", "weight preoccupation", "food anxiety", "social withdrawal"],
                "response_templates": {
                    "en": "Eating disorders are serious mental health conditions that deserve professional attention. Your relationship with food and your body is complex, and recovery is absolutely possible with proper support. You deserve nourishment and care. Have you been able to talk to anyone about these concerns? Let's discuss some immediate steps toward getting you the specialized help you need.",
                    "hi": "भोजन विकार गंभीर मानसिक स्वास्थ्य स्थितियां हैं जो पेशेवर ध्यान देने योग्य हैं। भोजन और आपके शरीर के साथ आपका रिश्ता जटिल है।",
                    "te": "తినే లోపాలు తీవ్రమైన మానసిక ఆరోగ్య పరిస్థితులు, వీటికి వృత్తిపరమైన దృష్టి అవసరం. ఆహారం మరియు మీ శరీరంతో మీ సంబంధం సంక్లిష్టంగా ఉంటుంది.",
                    "ta": "உணவுக் கோளாறுகள் தீவிர மன நலப் பிரச்சினைகள், அவை தொழில்முறை கவனம் பெற வேண்டியவை. உணவு மற்றும் உங்கள் உடலுடனான உங்கள் உறவு சிக்கலானது."
                },
                "coping_strategies": ["nutrition_counseling", "body_acceptance", "meal_support", "therapy"],
                "urgency_level": "high",
                "resources": ["eating_disorder_specialists", "nutrition_therapy", "support_groups"]
            },

            # Bipolar Disorder
            "bipolar_disorder": {
                "symptoms": ["mood swings", "manic episodes", "depressive episodes", "energy changes", "sleep disruption", "impulsivity"],
                "response_templates": {
                    "en": "Bipolar disorder involves complex mood patterns that can feel overwhelming. Both manic and depressive episodes are part of this condition, and with proper treatment, people with bipolar disorder lead fulfilling lives. Mood tracking can be helpful - have you noticed patterns in your mood changes? Let's discuss strategies for mood stabilization and when to seek immediate help.",
                    "hi": "द्विध्रुवी विकार में जटिल मूड पैटर्न शामिल होते हैं जो भारी महसूस हो सकते हैं। उन्मत्त और अवसादग्रस्त दोनों एपिसोड इस स्थिति का हिस्सा हैं।",
                    "te": "బైపోలార్ డిసార్డర్‌లో సంక్లిష్టమైన మూడ్ ప్యాటర్న్‌లు ఉంటాయి, అవి అధికంగా అనిపించవచ్చు. ఉన్మత్త మరియు నిరాశ ఎపిసోడ్‌లు రెండూ ఈ పరిస్థితిలో భాగం.",
                    "ta": "இருமுனைக் கோளாறு சிக்கலான மனநிலை முறைகளை உள்ளடக்கியது, அவை அதிகமாக உணரலாம். வெறித்தனமான மற்றும் மனச்சோர்வு அத்தியாயங்கள் இரண்டும் இந்த நிலையின் பகுதி."
                },
                "coping_strategies": ["mood_tracking", "medication_compliance", "sleep_hygiene", "routine_maintenance"],
                "urgency_level": "high",
                "resources": ["psychiatrist", "mood_disorder_support", "medication_management"]
            },

            # Unique/Rare Conditions
            "dermatillomania": {
                "symptoms": ["compulsive skin picking", "tissue damage", "shame", "difficulty stopping", "triggers"],
                "response_templates": {
                    "en": "Dermatillomania (skin-picking disorder) is a real condition that affects many people. The urge to pick can feel overwhelming, but there are effective treatments. You're not alone in this struggle. Identifying triggers and developing alternative behaviors can help. Have you noticed specific times or situations when the urge is strongest? Let's explore some harm reduction strategies.",
                    "hi": "डर्मेटिलोमेनिया (त्वचा चुनने का विकार) एक वास्तविक स्थिति है जो कई लोगों को प्रभावित करती है। चुनने की इच्छा भारी महसूस हो सकती है।",
                    "te": "డెర్మటిలోమేనియా (చర్మం తీయడం లోపం) అనేది అనేక మందిని ప్రభావితం చేసే నిజమైన పరిస్థితి. తీయాలని అనిపించడం అధికంగా అనిపించవచ్చు.",
                    "ta": "டெர்மடிலோமேனியா (தோல் பிடுங்கும் கோளாறு) பலரை பாதிக்கும் உண்மையான நிலை. பிடுங்கும் உந்துதல் அதிகமாக உணரலாம்."
                },
                "coping_strategies": ["fidget_alternatives", "mindfulness", "trigger_identification", "wound_care"],
                "urgency_level": "moderate",
                "resources": ["ocd_specialists", "dermatillomania_support", "cbt_therapy"]
            },

            "trichotillomania": {
                "symptoms": ["compulsive hair pulling", "hair loss", "shame", "difficulty controlling urges"],
                "response_templates": {
                    "en": "Trichotillomania is a body-focused repetitive behavior that's more common than you might think. Many people struggle with hair-pulling urges, and effective treatments exist. The shame you might feel is understandable, but please know that this is a medical condition, not a character flaw. Have you identified any triggers or patterns in your hair-pulling behavior?",
                    "hi": "ट्रिकोटिलोमेनिया एक शरीर-केंद्रित दोहराव व्यवहार है जो आपकी सोच से अधिक सामान्य है। कई लोग बाल खींचने की इच्छाओं से जूझते हैं।",
                    "te": "ట్రైకోటిలోమేనియా అనేది శరీర-కేంద్రిత పునరావృత ప్రవర్తన, ఇది మీరు అనుకున్నదానికంటే సాధారణమైనది. చాలా మంది జుట్టు లాగడం కోరికలతో పోరాడుతారు.",
                    "ta": "ட்ரைக்கோடிலோமேனியா ஒரு உடல்-கேंద்রிக மீண்டும் மீண்டும் நடத்தை, இது நீங்கள் நினைப்பதை விட மிகவும் பொதுவானது."
                },
                "coping_strategies": ["alternative_behaviors", "stress_management", "hair_care_routine", "support_groups"],
                "urgency_level": "moderate",
                "resources": ["bfrb_specialists", "trichotillomania_support", "habit_reversal_training"]
            },

            "selective_mutism": {
                "symptoms": ["inability to speak in specific situations", "social anxiety", "normal speech at home", "school/work difficulties"],
                "response_templates": {
                    "en": "Selective mutism is an anxiety disorder where speaking feels impossible in certain situations, even though you can speak normally in others. This isn't shyness or defiance - it's a genuine anxiety response. Many people with selective mutism are highly intelligent and have rich inner lives. Gradual exposure and anxiety management techniques can help. In which situations do you find it most difficult to speak?",
                    "hi": "चुनिंदा मूकता एक चिंता विकार है जहां विशिष्ट स्थितियों में बोलना असंभव लगता है, भले ही आप दूसरों में सामान्य रूप से बोल सकें।",
                    "te": "సెలెక్టివ్ మ్యూటిజం అనేది ఆందోళన లోపం, ఇక్కడ నిర్దిష్ట పరిస్థితులలో మాట్లాడడం అసాధ్యంగా అనిపిస్తుంది.",
                    "ta": "தேர்ந்தெடுக்கப்பட்ட மௌனம் ஒரு பதட்டக் கோளாறு, இதில் குறிப்பிட்ட சூழ்நிலைகளில் பேசுவது சாத்தியமற்றதாக உணர்கிறது."
                },
                "coping_strategies": ["gradual_exposure", "anxiety_management", "communication_alternatives", "safe_spaces"],
                "urgency_level": "moderate",
                "resources": ["selective_mutism_specialists", "anxiety_therapy", "school_support"]
            }
        }

    def _load_crisis_keywords(self) -> Dict[str, List[str]]:
        """Load crisis detection keywords in multiple languages"""
        return {
            "suicide": {
                "en": ["suicide", "kill myself", "end it all", "not worth living", "better off dead", "suicidal thoughts"],
                "hi": ["आत्महत्या", "खुद को मार", "सब कुछ खत्म", "जीने योग्य नहीं", "मरना बेहतर"],
                "te": ["ఆత్మహత్య", "నన్ను చంపుకోవాలి", "అంతం చేసుకోవాలి", "జీవించడం విలువ లేదు"],
                "ta": ["தற்கொலை", "என்னைக் கொல்ல", "அனைத்தையும் முடிக்க", "வாழ்வதற்கு தகுதி இல்லை"]
            },
            "self_harm": {
                "en": ["cut myself", "hurt myself", "self harm", "cutting", "burning myself", "punish myself"],
                "hi": ["खुद को काटना", "खुद को नुकसान", "आत्म-नुकसान", "काटना", "खुद को जलाना"],
                "te": ["నన్ను కోయుకోవాలి", "నన్ను గాయపరచుకోవాలि", "స్వీయ హాని", "కోత", "నన్ను కాల్చుకోవాలి"],
                "ta": ["என்னை வெட்ட", "என்னை காயப்படுத்த", "சுய காயம்", "வெட்டுதல்", "என்னை எரிக்க"]
            },
            "crisis": {
                "en": ["emergency", "crisis", "help me", "can't take it", "overwhelming", "breaking down"],
                "hi": ["आपातकाल", "संकट", "मेरी मदद करो", "सह नहीं सकता", "भारी", "टूट रहा हूं"],
                "te": ["అత్యవసర", "సంక్షోభం", "నాకు సహాయం చేయండి", "తట్టుకోలేను", "అధికం", "విరిగిపోతున్నాను"],
                "ta": ["அவசரநிலை", "நெருக்கடி", "எனக்கு உதவுங்கள்", "தாங்க முடியவில்லை", "அதிகமாக", "உடைந்து போகிறேன்"]
            }
        }

    def _load_coping_strategies(self) -> Dict[str, Dict]:
        """Load comprehensive coping strategies"""
        return {
            "breathing_exercises": {
                "name": "Breathing Techniques",
                "instructions": {
                    "en": "Try the 4-7-8 technique: Inhale for 4 counts, hold for 7, exhale for 8. Repeat 4 times.",
                    "hi": "4-7-8 तकनीक आजमाएं: 4 गिनती के लिए सांस लें, 7 के लिए रोकें, 8 के लिए छोड़ें।",
                    "te": "4-7-8 పద్ధతిని ప్రయత్నించండి: 4 లెక్కలకు ఊపిరి పీల్చండి, 7 పాటు పట్టుకోండి, 8 పాటు వదలండి।",
                    "ta": "4-7-8 நுட்பத்தை முயற்சிக்கவும்: 4 எண்ணிக்கைக்கு மூச்சை உள்ளிழுக்கவும், 7 பிடிக்கவும், 8 க்கு வெளியேற்றவும்."
                }
            },
            "grounding_techniques": {
                "name": "5-4-3-2-1 Grounding",
                "instructions": {
                    "en": "Name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste.",
                    "hi": "5 चीजें जो आप देख सकते हैं, 4 जो आप छू सकते हैं, 3 जो आप सुन सकते हैं, 2 जो आप सूंघ सकते हैं, 1 जो आप स्वाद ले सकते हैं।",
                    "te": "మీరు చూడగలిగే 5 విషయాలు, తాకగలిగే 4, వినగలిగే 3, వాసన చూడగలిగే 2, రుచి చూడగలిగే 1ని పేర్కొనండి।",
                    "ta": "நீங்கள் பார்க்கக்கூடிய 5 விஷயங்கள், தொடக்கூடிய 4, கேட்கக்கூடிய 3, வாசனை வரக்கூடிய 2, சுவைக்கக்கூடிய 1ஐ பெயரிடுங்கள்."
                }
            },
            "progressive_muscle_relaxation": {
                "name": "Progressive Muscle Relaxation",
                "instructions": {
                    "en": "Tense and relax each muscle group for 5 seconds, starting from your toes up to your head.",
                    "hi": "अपने पैर की उंगलियों से सिर तक प्रत्येक मांसपेशी समूह को 5 सेकंड के लिए तनाव दें और आराम दें।",
                    "te": "మీ కాలివేళ్ల నుండి తల వరకు ప్రతి కండర సమూహాన్ని 5 సెకన్లపాటు బిగించి, విశ్రాంతి ఇవ్వండి।",
                    "ta": "உங்கள் கால் விரல்களிலிருந்து தலை வரை ஒவ்வொரு தசைக் குழுவையும் 5 வினாடிகளுக்கு இறுக்கி, தளர்த்துங்கள்."
                }
            }
        }

    def _load_professional_resources(self) -> Dict[str, List[Dict]]:
        """Load professional resources and helplines"""
        return {
            "crisis_hotlines": [
                {"name": "National Suicide Prevention Lifeline", "number": "988", "country": "US"},
                {"name": "Crisis Text Line", "number": "741741", "country": "US"},
                {"name": "SAMHSA National Helpline", "number": "1-800-662-4357", "country": "US"},
                {"name": "Vandrevala Foundation", "number": "+91 9999 666 555", "country": "India"},
                {"name": "AASRA", "number": "+91 22 2754 6669", "country": "India"}
            ],
            "therapy_types": [
                {"type": "CBT", "description": "Cognitive Behavioral Therapy - helps change negative thought patterns"},
                {"type": "DBT", "description": "Dialectical Behavior Therapy - teaches emotional regulation skills"},
                {"type": "EMDR", "description": "Eye Movement Desensitization and Reprocessing - for trauma"},
                {"type": "Psychodynamic", "description": "Explores unconscious thoughts and past experiences"}
            ]
        }

class EnhancedMentalHealthAI:
    """Enhanced AI system with multiple models and API integrations"""

    def __init__(self):
        self.knowledge_base = ComprehensiveMentalHealthKnowledgeBase()
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.models = {}
        self.api_clients = {}
        self._initialize_models()
        self._initialize_apis()

    def _initialize_models(self):
        """Initialize mental health specialized models"""
        try:
            # Mental health classification model
            self.models['mental_health_classifier'] = pipeline(
                "text-classification",
                model="mental/mental-bert-base-uncased",
                device=0 if torch.cuda.is_available() else -1
            )
            logger.info("Mental health classifier loaded successfully")
        except Exception as e:
            logger.warning(f"Could not load mental health classifier: {e}")

        try:
            # Emotion detection model
            self.models['emotion_detector'] = pipeline(
                "text-classification",
                model="j-hartmann/emotion-english-distilroberta-base",
                device=0 if torch.cuda.is_available() else -1
            )
            logger.info("Emotion detector loaded successfully")
        except Exception as e:
            logger.warning(f"Could not load emotion detector: {e}")

        try:
            # Crisis detection model
            self.models['crisis_detector'] = pipeline(
                "text-classification",
                model="unitary/toxic-bert",
                device=0 if torch.cuda.is_available() else -1
            )
            logger.info("Crisis detector loaded successfully")
        except Exception as e:
            logger.warning(f"Could not load crisis detector: {e}")

    def _initialize_apis(self):
        """Initialize external API clients"""
        try:
            # Google Gemini API
            gemini_api_key = os.getenv("GEMINI_API_KEY")
            if gemini_api_key:
                genai.configure(api_key=gemini_api_key)
                self.api_clients['gemini'] = genai.GenerativeModel('gemini-pro')
                logger.info("Gemini API client initialized")
            else:
                logger.warning("GEMINI_API_KEY not found in environment")
        except Exception as e:
            logger.error(f"Could not initialize Gemini API: {e}")

        try:
            # OpenAI API (backup)
            openai_api_key = os.getenv("OPENAI_API_KEY")
            if openai_api_key:
                self.api_clients['openai'] = OpenAI(api_key=openai_api_key)
                logger.info("OpenAI API client initialized")
            else:
                logger.warning("OPENAI_API_KEY not found in environment")
        except Exception as e:
            logger.error(f"Could not initialize OpenAI API: {e}")

    def detect_crisis_level(self, text: str, language: str = "en") -> Tuple[str, float]:
        """Detect crisis level in user input"""
        text_lower = text.lower()

        # Check crisis keywords
        crisis_keywords = self.knowledge_base.crisis_keywords

        for crisis_type, keywords in crisis_keywords.items():
            for keyword in keywords.get(language, keywords.get("en", [])):
                if keyword in text_lower:
                    return crisis_type, 0.9

        # Use AI model for crisis detection if available
        if 'crisis_detector' in self.models:
            try:
                result = self.models['crisis_detector'](text)
                if result[0]['score'] > 0.7:
                    return "high_risk", result[0]['score']
            except Exception as e:
                logger.warning(f"Crisis detection model failed: {e}")

        return "low_risk", 0.1

    def classify_mental_health_condition(self, text: str) -> Tuple[str, float]:
        """Classify mental health condition from user input"""
        text_lower = text.lower()
        best_match = None
        best_score = 0.0

        # Keyword-based matching
        for condition, data in self.knowledge_base.conditions_db.items():
            score = 0
            symptom_count = len(data['symptoms'])

            for symptom in data['symptoms']:
                if symptom.lower() in text_lower:
                    score += 1

            if symptom_count > 0:
                normalized_score = score / symptom_count
                if normalized_score > best_score and normalized_score > 0.2:
                    best_score = normalized_score
                    best_match = condition

        # Use AI classification model if available
        if 'mental_health_classifier' in self.models:
            try:
                result = self.models['mental_health_classifier'](text)
                ai_score = result[0]['score']
                ai_label = result[0]['label'].lower()

                # Combine AI and keyword-based results
                if ai_score > 0.6 and ai_score > best_score:
                    # Map AI labels to our condition database
                    label_mapping = {
                        'depression': 'major_depression',
                        'anxiety': 'generalized_anxiety',
                        'panic': 'panic_disorder',
                        'ptsd': 'ptsd',
                        'trauma': 'ptsd',
                        'bipolar': 'bipolar_disorder',
                        'eating': 'eating_disorders'
                    }

                    for key, condition in label_mapping.items():
                        if key in ai_label:
                            best_match = condition
                            best_score = ai_score
                            break
            except Exception as e:
                logger.warning(f"Mental health classification failed: {e}")

        return best_match or "general_support", best_score

    def detect_emotions(self, text: str) -> Dict[str, float]:
        """Detect emotions in user input"""
        if 'emotion_detector' in self.models:
            try:
                results = self.models['emotion_detector'](text)
                emotions = {}
                for result in results:
                    emotions[result['label'].lower()] = result['score']
                return emotions
            except Exception as e:
                logger.warning(f"Emotion detection failed: {e}")

        # Fallback emotion detection
        emotion_keywords = {
            'sadness': ['sad', 'depressed', 'down', 'hopeless', 'empty'],
            'anger': ['angry', 'mad', 'furious', 'rage', 'irritated'],
            'fear': ['scared', 'afraid', 'terrified', 'anxious', 'worried'],
            'joy': ['happy', 'joyful', 'excited', 'elated', 'cheerful'],
            'surprise': ['surprised', 'shocked', 'amazed', 'astonished'],
            'disgust': ['disgusted', 'revolted', 'sick', 'repulsed']
        }

        text_lower = text.lower()
        emotions = {}

        for emotion, keywords in emotion_keywords.items():
            score = sum(1 for keyword in keywords if keyword in text_lower)
            if score > 0:
                emotions[emotion] = min(score * 0.3, 1.0)

        return emotions

    async def get_gemini_response(self, prompt: str, context: Dict = None) -> str:
        """Get response from Google Gemini API for unique mental health issues"""
        if 'gemini' not in self.api_clients:
            return None

        try:
            # Create a comprehensive prompt for mental health
            full_prompt = f"""
You are a compassionate mental health support assistant with extensive knowledge of both common and rare mental health conditions.

User's message: {prompt}

Please provide a supportive, informative response that:
1. Validates their feelings and experiences
2. Provides specific, actionable coping strategies
3. Explains the condition or symptoms they're describing
4. Offers hope and encouragement
5. Suggests appropriate professional resources when needed
6. Uses empathetic, non-judgmental language

If this appears to be a rare or unique mental health condition, please provide detailed information while maintaining a supportive tone. Do not say you don't have information - instead, provide the best guidance possible.

Format your response in a conversational, caring tone as if speaking directly to someone seeking help.
"""

            response = await self.api_clients['gemini'].generate_content_async(full_prompt)
            return response.text.strip()
        except Exception as e:
            logger.error(f"Gemini API error: {e}")
            return None

    async def get_openai_response(self, prompt: str, context: Dict = None) -> str:
        """Get response from OpenAI API as backup"""
        if 'openai' not in self.api_clients:
            return None

        try:
            response = await self.api_clients['openai'].chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {
                        "role": "system",
                        "content": "You are a compassionate mental health support assistant with extensive knowledge of mental health conditions. Provide supportive, informative responses that validate feelings, offer coping strategies, and suggest professional help when appropriate."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                max_tokens=500,
                temperature=0.7
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            logger.error(f"OpenAI API error: {e}")
            return None

    def get_condition_response(self, condition: str, language: str, user_input: str) -> str:
        """Get specific response for identified mental health condition"""
        if condition in self.knowledge_base.conditions_db:
            condition_data = self.knowledge_base.conditions_db[condition]
            templates = condition_data['response_templates']
            return templates.get(language, templates.get('en', ''))

        return self.get_general_support_response(language)

    def get_general_support_response(self, language: str) -> str:
        """Get general supportive response"""
        responses = {
            'en': "I'm here to listen and support you. Your mental health matters, and what you're experiencing is valid. Please tell me more about how you're feeling so I can better understand and help you.",
            'hi': "मैं आपकी बात सुनने और आपका समर्थन करने के लिए यहां हूं। आपका मानसिक स्वास्थ्य महत्वपूर्ण है, और आप जो अनुभव कर रहे हैं वह वैध है।",
            'te': "నేను వినడానికి మరియు మీకు మద్దతు ఇవ్వడానికి ఇక్కడ ఉన్నాను। మీ మానసిక ఆరోగ్యం ముఖ్యం, మరియు మీరు అనుభవిస్తున్నది చెల్లుబాటు అవుతుంది।",
            'ta': "நான் கேட்கவும் உங்களுக்கு ஆதரவளிக்கவும் இங்கே இருக்கிறேன். உங்கள் மன ஆரோக்கியம் முக்கியம், மற்றும் நீங்கள் அனுபவிப்பது செல்லுபடியாகும்।"
        }
        return responses.get(language, responses['en'])

    def get_coping_strategies(self, condition: str, language: str) -> List[str]:
        """Get coping strategies for specific condition"""
        if condition in self.knowledge_base.conditions_db:
            strategy_names = self.knowledge_base.conditions_db[condition]['coping_strategies']
            strategies = []

            for strategy_name in strategy_names:
                if strategy_name in self.knowledge_base.coping_strategies:
                    strategy_data = self.knowledge_base.coping_strategies[strategy_name]
                    instruction = strategy_data['instructions'].get(language,
                                                                 strategy_data['instructions'].get('en', ''))
                    strategies.append(f"{strategy_data['name']}: {instruction}")

            return strategies

        return []

    def get_crisis_resources(self, language: str = "en") -> List[str]:
        """Get crisis intervention resources"""
        resources = []
        crisis_hotlines = self.knowledge_base.professional_resources['crisis_hotlines']

        for hotline in crisis_hotlines:
            if language == "hi" and hotline['country'] == "India":
                resources.append(f"{hotline['name']}: {hotline['number']}")
            elif language == "en" and hotline['country'] == "US":
                resources.append(f"{hotline['name']}: {hotline['number']}")

        if not resources:  # Fallback to general resources
            resources = [f"{h['name']}: {h['number']}" for h in crisis_hotlines[:3]]

        return resources

    async def generate_comprehensive_response(
        self,
        user_input: str,
        language: str = "en",
        session_context: Dict = None
    ) -> MentalHealthResponse:
        """Generate comprehensive mental health response"""

        # Step 1: Crisis detection
        crisis_type, crisis_score = self.detect_crisis_level(user_input, language)

        if crisis_score > 0.8:
            # High crisis situation - provide immediate resources
            crisis_resources = self.get_crisis_resources(language)
            crisis_response = {
                'en': f"I'm very concerned about what you're sharing. Please know that you don't have to face this alone. Here are immediate resources that can help: {', '.join(crisis_resources)}. Is there someone you trust who can be with you right now?",
                'hi': f"मैं आपकी बात को लेकर बहुत चिंतित हूं। कृपया जानें कि आपको इसका सामना अकेले नहीं करना है। यहां तत्काल संसाधन हैं जो मदद कर सकते हैं: {', '.join(crisis_resources)}",
                'te': f"మీరు పంచుకుంటున్న విషయం గురించి నేను చాలా ఆందోళన చెందుతున్నాను। మీరు దీనిని ఒంటరిగా ఎదుర్కోవలసిన అవసరం లేదని దయచేసి తెలుసుకోండి।",
                'ta': f"நீங்கள் பகிர்வது குறித்து நான் மிகவும் கவலைப்படுகிறேன். நீங்கள் இதை தனியாக எதிர்கொள்ள வேண்டியதில்லை என்பதை தயவுசெய்து தெரிந்து கொள்ளுங்கள்."
            }

            return MentalHealthResponse(
                response=crisis_response.get(language, crisis_response['en']),
                confidence=0.95,
                category="crisis_intervention",
                urgency_level="critical",
                resources=crisis_resources,
                follow_up_questions=["Are you in a safe place right now?", "Is there someone who can stay with you?"],
                coping_strategies=["Contact emergency services", "Reach out to trusted person", "Use crisis hotline"]
            )

        # Step 2: Classify mental health condition
        condition, condition_confidence = self.classify_mental_health_condition(user_input)

        # Step 3: Detect emotions
        emotions = self.detect_emotions(user_input)

        # Step 4: Generate response
        response_text = ""

        if condition_confidence > 0.3:
            # We have a good match for a condition
            response_text = self.get_condition_response(condition, language, user_input)
            coping_strategies = self.get_coping_strategies(condition, language)
        else:
            # Try API-based response for unique/unknown conditions
            api_response = await self.get_gemini_response(user_input, session_context)

            if not api_response:
                api_response = await self.get_openai_response(user_input, session_context)

            if api_response:
                response_text = api_response
                coping_strategies = ["Practice mindfulness", "Reach out for support", "Consider professional help"]
            else:
                response_text = self.get_general_support_response(language)
                coping_strategies = ["Talk to someone you trust", "Practice self-care", "Consider therapy"]

        # Step 5: Add follow-up questions based on condition
        follow_up_questions = self._generate_follow_up_questions(condition, language)

        # Step 6: Get relevant resources
        resources = self._get_relevant_resources(condition)

        # Step 7: Determine urgency level
        urgency_level = self._determine_urgency_level(condition, emotions, crisis_score)

        return MentalHealthResponse(
            response=response_text,
            confidence=max(condition_confidence, 0.7),
            category=condition,
            urgency_level=urgency_level,
            resources=resources,
            follow_up_questions=follow_up_questions,
            coping_strategies=coping_strategies
        )

    def _generate_follow_up_questions(self, condition: str, language: str) -> List[str]:
        """Generate relevant follow-up questions"""
        questions_db = {
            'generalized_anxiety': {
                'en': ["What situations tend to trigger your anxiety the most?", "Have you tried any relaxation techniques before?", "How long have you been experiencing these feelings?"],
                'hi': ["कौन सी स्थितियां आपकी चिंता को सबसे अधिक ट्रिगर करती हैं?", "क्या आपने पहले कोई आराम तकनीक आज़माई है?"],
                'te': ["ఏ పరిస్థితులు మీ ఆందోళనను ఎక్కువగా ప్రేరేపిస్తాయి?", "మీరు ఇంతకు ముందు ఏవైనా విశ్రాంతి పద్ధతులను ప్రయత్నించారా?"],
                'ta': ["எந்த சூழ்நிலைகள் உங்கள் கவலையை அதிகம் தூண்டுகின்றன?", "நீங்கள் முன்பு ஏதேனும் தளர்வு நுட்பங்களை முயற்சித்தீர்களா?"]
            },
            'major_depression': {
                'en': ["How have your sleep patterns been lately?", "Are you still able to enjoy activities you used to like?", "Have you been able to maintain your daily routines?"],
                'hi': ["हाल ही में आपकी नींद के पैटर्न कैसे रहे हैं?", "क्या आप अभी भी उन गतिविधियों का आनंद ले पा रहे हैं जो आपको पसंद थीं?"],
                'te': ["ఇటీవల మీ నిద్ర పద్ధతులు ఎలా ఉన్నాయి?", "మీకు ఇష్టమైన కార్యకలాపాలను మీరు ఇప్పటికీ ఆస్వాదించగలుగుతున్నారా?"],
                'ta': ["சமீபத்தில் உங்கள் தூக்க முறைகள் எப்படி இருக்கின்றன?", "நீங்கள் விரும்பும் செயல்பாடுகளை இன்னும் ரசிக்க முடிகிறதா?"]
            }
        }

        return questions_db.get(condition, {}).get(language, questions_db.get(condition, {}).get('en', [
            "Can you tell me more about what you're experiencing?",
            "How long have you been feeling this way?",
            "What kind of support do you have around you?"
        ]))

    def _get_relevant_resources(self, condition: str) -> List[str]:
        """Get relevant professional resources"""
        if condition in self.knowledge_base.conditions_db:
            return self.knowledge_base.conditions_db[condition]['resources']

        return ["mental_health_counseling", "therapy", "support_groups"]

    def _determine_urgency_level(self, condition: str, emotions: Dict, crisis_score: float) -> str:
        """Determine urgency level based on multiple factors"""
        if crisis_score > 0.8:
            return "critical"

        if condition in self.knowledge_base.conditions_db:
            base_urgency = self.knowledge_base.conditions_db[condition]['urgency_level']
        else:
            base_urgency = "moderate"

        # Adjust based on emotions
        high_risk_emotions = ['sadness', 'fear', 'anger']
        emotion_intensity = sum(emotions.get(emotion, 0) for emotion in high_risk_emotions)

        if emotion_intensity > 0.7:
            if base_urgency == "moderate":
                return "high"
            elif base_urgency == "low":
                return "moderate"

        return base_urgency

# Global instance
enhanced_mental_health_ai = None

def get_enhanced_mental_health_ai():
    """Get singleton instance of enhanced mental health AI"""
    global enhanced_mental_health_ai
    if enhanced_mental_health_ai is None:
        enhanced_mental_health_ai = EnhancedMentalHealthAI()
    return enhanced_mental_health_ai

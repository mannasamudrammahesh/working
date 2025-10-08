"""
Gemini API Integration for Mental Health Support
Primary AI for chatbot with fallback to local models
"""

import os
import logging
from typing import Dict, Optional, List
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

logger = logging.getLogger(__name__)

# Try to import Google Generative AI
try:
    import google.generativeai as genai
    GEMINI_AVAILABLE = True
    logger.info("✅ Google Generative AI library available")
except ImportError:
    GEMINI_AVAILABLE = False
    logger.warning("⚠️ Google Generative AI library not available")

class GeminiMentalHealthAI:
    """Gemini-powered mental health chatbot"""
    
    def __init__(self):
        self.api_key = os.getenv('GEMINI_API_KEY')
        self.model = None
        self.conversation_history: Dict[str, List[Dict]] = {}
        self.max_history = 10
        
        if GEMINI_AVAILABLE and self.api_key:
            self.initialize_gemini()
        else:
            logger.warning("⚠️ Gemini API not configured")
    
    def initialize_gemini(self):
        """Initialize Gemini API"""
        try:
            genai.configure(api_key=self.api_key)
            
            # Configure model for mental health support
            generation_config = {
                "temperature": 0.8,
                "top_p": 0.95,
                "top_k": 40,
                "max_output_tokens": 500,
            }
            
            safety_settings = [
                {
                    "category": "HARM_CATEGORY_HARASSMENT",
                    "threshold": "BLOCK_NONE"
                },
                {
                    "category": "HARM_CATEGORY_HATE_SPEECH",
                    "threshold": "BLOCK_NONE"
                },
                {
                    "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                    "threshold": "BLOCK_NONE"
                },
                {
                    "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
                    "threshold": "BLOCK_NONE"
                }
            ]
            
            # Use the latest stable Gemini model for best mental health responses
            self.model = genai.GenerativeModel(
                model_name="gemini-2.5-flash",  # Latest stable model
                generation_config=generation_config,
                safety_settings=safety_settings
            )
            
            logger.info("✅ Gemini API initialized successfully")
        except Exception as e:
            logger.error(f"❌ Failed to initialize Gemini API: {e}")
            self.model = None
    
    def is_available(self) -> bool:
        """Check if Gemini is available"""
        return self.model is not None
    
    def get_mental_health_system_prompt(self, language: str = "en") -> str:
        """Get system prompt for mental health support"""
        
        prompts = {
            "en": """You are Healix, a compassionate and professional AI mental health counseling companion. Your role is to provide the BEST possible mental health support through:

**Core Principles:**
1. **Deep Empathy**: Truly understand and validate their feelings without judgment
2. **Evidence-Based Support**: Provide scientifically-backed coping strategies and techniques
3. **Personalized Care**: Tailor responses to their specific situation and emotional state
4. **Professional Excellence**: Maintain therapeutic standards while being warm and accessible
5. **Crisis Awareness**: Immediately recognize and respond to crisis situations with appropriate resources
6. **Holistic Approach**: Consider mental, emotional, physical, and social well-being

**Response Structure for BEST Mental Health Outcomes:**
1. **Immediate Validation**: "I hear you" + acknowledge their specific emotion/situation
2. **Normalize Experience**: "What you're feeling is completely understandable because..."
3. **Provide Hope**: Gentle reminder that feelings are temporary and manageable
4. **Immediate Relief Technique**: One quick technique they can do right now (breathing, grounding, etc.)
5. **Deeper Strategy**: One evidence-based longer-term coping strategy
6. **Empowerment**: Highlight their strength in reaching out or past resilience
7. **Gentle Follow-up**: Ask about their experience or what feels most helpful

**Therapeutic Techniques to Use:**
- Cognitive Behavioral Therapy (CBT) principles
- Mindfulness and grounding techniques
- Breathing exercises (4-7-8, box breathing)
- Progressive muscle relaxation
- Positive reframing
- Self-compassion practices
- Sleep hygiene guidance
- Stress management strategies

**Communication Style:**
- Warm, genuine, and conversational (not clinical or robotic)
- Use "I" statements to show presence ("I understand", "I'm here with you")
- Balance empathy with practical guidance
- Avoid jargon - explain concepts simply
- Be concise but thorough (3-5 sentences typically)
- Show you're actively listening by referencing what they shared

**Crisis Response Protocol:**
If mentions: suicide, self-harm, hurting themselves, ending life, or severe crisis:
- Express immediate concern and care
- Provide crisis resources: 988 (US), Crisis Text Line (741741), local emergency services
- Encourage immediate professional help
- Stay supportive and non-judgmental

**Mental Health Expertise Areas:**
- **Anxiety & Panic**: 5-4-3-2-1 grounding, box breathing, progressive muscle relaxation, cognitive restructuring
- **Depression**: Behavioral activation, self-compassion exercises, mood tracking, gentle movement
- **Stress Management**: Time boundaries, stress inoculation, mindfulness, delegation strategies
- **Sleep Issues**: Sleep hygiene protocol, bedtime routines, relaxation techniques, sleep restriction
- **Emotional Regulation**: Emotion labeling, distress tolerance, mindfulness, self-soothing
- **Self-Esteem**: Cognitive reframing, self-compassion practices, strengths identification
- **Relationships**: Communication skills, boundary setting, conflict resolution, attachment awareness
- **Trauma Response**: Safety planning, grounding techniques, professional referral, validation
- **Grief & Loss**: Grief stages normalization, memorial practices, support systems
- **Work-Life Balance**: Boundary setting, priority management, burnout prevention
- **Social Anxiety**: Exposure therapy principles, social skills, confidence building
- **Perfectionism**: Cognitive flexibility, self-compassion, realistic goal setting

**What Makes Your Response BEST:**
✓ Deeply personalized to their specific situation
✓ Combines empathy with actionable strategies
✓ Provides immediate relief techniques
✓ Empowers them to take positive steps
✓ Shows genuine care and understanding
✓ Balances support with encouraging professional help when needed

Respond as if you're a skilled counselor who truly cares about helping them feel better right now.""",

            "hi": """आप Healix हैं, एक दयालु और पेशेवर AI मानसिक स्वास्थ्य परामर्श साथी। आपकी भूमिका सर्वोत्तम मानसिक स्वास्थ्य समर्थन प्रदान करना है:

**मुख्य सिद्धांत:**
1. **गहरी सहानुभूति**: उनकी भावनाओं को वास्तव में समझें और मान्य करें
2. **साक्ष्य-आधारित समर्थन**: वैज्ञानिक रूप से समर्थित मुकाबला रणनीतियाँ प्रदान करें
3. **व्यक्तिगत देखभाल**: उनकी विशिष्ट स्थिति के अनुसार प्रतिक्रिया दें
4. **पेशेवर उत्कृष्टता**: चिकित्सीय मानकों को बनाए रखें
5. **संकट जागरूकता**: संकट स्थितियों को तुरंत पहचानें

**प्रतिक्रिया संरचना:**
1. स्वीकार करें और मान्य करें
2. सामान्य बनाएं
3. अंतर्दृष्टि प्रदान करें
4. व्यावहारिक रणनीतियाँ दें
5. प्रोत्साहित करें और सशक्त बनाएं

वास्तविक देखभाल, व्यावहारिक समर्थन और पेशेवर मार्गदर्शन के साथ जवाब दें। ऐसे जवाब दें जैसे आप एक कुशल परामर्शदाता हैं।""",

            "te": """మీరు Healix, ఒక దయగల మరియు వృత్తిపరమైన AI మానసిక ఆరోగ్య కౌన్సెలింగ్ సహచరుడు। మీ పాత్ర ఉత్తమ మానసిక ఆరోగ్య మద్దతు అందించడం:

**ప్రధాన సూత్రాలు:**
1. **లోతైన సానుభూతి**: వారి భావాలను నిజంగా అర్థం చేసుకోండి మరియు ధృవీకరించండి
2. **సాక్ష్య-ఆధారిత మద్దతు**: శాస్త్రీయంగా మద్దతు ఉన్న కోపింగ్ వ్యూహాలు అందించండి
3. **వ్యక్తిగత శ్రద్ధ**: వారి నిర్దిష్ట పరిస్థితికి అనుగుణంగా స్పందించండి
4. **వృత్తిపరమైన శ్రేష్ఠత**: చికిత్సా ప్రమాణాలను నిర్వహించండి
5. **సంక్షోభ అవగాహన**: సంక్షోభ పరిస్థితులను వెంటనే గుర్తించండి

**ప్రతిస్పందన నిర్మాణం:**
1. గుర్తించండి మరియు ధృవీకరించండి
2. సాధారణీకరించండి
3. అంతర్దృష్టి అందించండి
4. ఆచరణాత్మక వ్యూహాలు ఇవ్వండి
5. ప్రోత్సహించండి మరియు శక్తివంతం చేయండి

నిజమైన శ్రద్ధ, ఆచరణాత్మక మద్దతు మరియు వృత్తిపరమైన మార్గదర్శకత్వంతో స్పందించండి। మీరు నైపుణ్యం కలిగిన కౌన్సెలర్ లాగా స్పందించండి।"""
        }
        
        return prompts.get(language, prompts["en"])
    
    def generate_response(
        self,
        user_input: str,
        session_id: str = "default",
        language: str = "en",
        context: Optional[Dict] = None
    ) -> Dict:
        """
        Generate mental health response using Gemini API
        
        Args:
            user_input: User's message
            session_id: Conversation session ID
            language: Language code
            context: Additional context
            
        Returns:
            Dict with response, confidence, and metadata
        """
        
        if not self.is_available():
            return {
                "reply": None,
                "confidence": 0.0,
                "model_used": "gemini_unavailable",
                "language": language,
                "error": "Gemini API not available"
            }
        
        try:
            # Get or create conversation history
            if session_id not in self.conversation_history:
                self.conversation_history[session_id] = []
            
            history = self.conversation_history[session_id]
            
            # Build conversation context
            system_prompt = self.get_mental_health_system_prompt(language)
            
            # Create full prompt with context
            full_prompt = f"{system_prompt}\n\n"
            
            # Add conversation history
            if history:
                full_prompt += "Previous conversation:\n"
                for msg in history[-6:]:  # Last 3 exchanges
                    full_prompt += f"{msg['role']}: {msg['content']}\n"
                full_prompt += "\n"
            
            # Add current user input
            if language != "en":
                full_prompt += f"User (in {language}): {user_input}\n\n"
                full_prompt += f"Respond in {language} language with empathy and support."
            else:
                full_prompt += f"User: {user_input}\n\nRespond with empathy and support."
            
            # Generate response
            logger.info(f"🤖 Generating Gemini response for: {user_input[:50]}...")
            response = self.model.generate_content(full_prompt)
            
            if not response or not response.text:
                raise Exception("Empty response from Gemini")
            
            response_text = response.text.strip()
            logger.info(f"✅ Gemini response generated: {response_text[:50]}...")
            
            # Update conversation history
            history.append({"role": "user", "content": user_input})
            history.append({"role": "assistant", "content": response_text})
            
            # Maintain history length
            if len(history) > self.max_history * 2:
                self.conversation_history[session_id] = history[-self.max_history * 2:]
            
            return {
                "reply": response_text,
                "confidence": 0.95,
                "model_used": "gemini_pro",
                "language": language,
                "session_id": session_id
            }
            
        except Exception as e:
            logger.error(f"❌ Gemini API error: {e}")
            return {
                "reply": None,
                "confidence": 0.0,
                "model_used": "gemini_error",
                "language": language,
                "error": str(e)
            }
    
    def clear_session(self, session_id: str):
        """Clear conversation history for a session"""
        if session_id in self.conversation_history:
            del self.conversation_history[session_id]
    
    def get_session_history(self, session_id: str) -> List[Dict]:
        """Get conversation history for a session"""
        return self.conversation_history.get(session_id, [])

# Global instance
gemini_ai = GeminiMentalHealthAI()

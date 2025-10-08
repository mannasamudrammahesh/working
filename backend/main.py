from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Dict, Any, Optional, List
from contextlib import asynccontextmanager
import tempfile
import os
import logging
from datetime import datetime
import json
import warnings
warnings.filterwarnings("ignore", category=UserWarning)
import io
import sys

# Add current directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Try to import optional dependencies with fallbacks
try:
    import torch
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False
    print("⚠️ PyTorch not available - some features will be limited")

try:
    import whisper
    WHISPER_AVAILABLE = True
except ImportError:
    WHISPER_AVAILABLE = False
    print("⚠️ Whisper not available - STT features will be limited")

try:
    from transformers import (
        AutoTokenizer, AutoModelForCausalLM, MarianMTModel, MarianTokenizer,
        pipeline, AutoModelForSequenceClassification
    )
    TRANSFORMERS_AVAILABLE = True
except ImportError:
    TRANSFORMERS_AVAILABLE = False
    print("⚠️ Transformers not available - translation features will be limited")

try:
    import numpy as np
    NUMPY_AVAILABLE = True
except ImportError:
    NUMPY_AVAILABLE = False
    print("⚠️ NumPy not available - some features will be limited")

try:
    import librosa
    import soundfile as sf
    AUDIO_PROCESSING_AVAILABLE = True
except ImportError:
    AUDIO_PROCESSING_AVAILABLE = False
    print("⚠️ Audio processing libraries not available - audio features will be limited")

try:
    from pydub import AudioSegment
    PYDUB_AVAILABLE = True
except ImportError:
    PYDUB_AVAILABLE = False
    print("⚠️ Pydub not available - audio conversion features will be limited")

try:
    from TTS.api import TTS
    TTS_AVAILABLE = True
except ImportError:
    TTS_AVAILABLE = False
    print("⚠️ Coqui TTS not available - trying fallback TTS options")

# Try fallback TTS options
try:
    import pyttsx3
    PYTTSX3_AVAILABLE = True
    print("✅ pyttsx3 TTS available as fallback")
except ImportError:
    PYTTSX3_AVAILABLE = False

try:
    from gtts import gTTS
    GTTS_AVAILABLE = True
    print("✅ Google TTS available as fallback")
except ImportError:
    GTTS_AVAILABLE = False

try:
    import edge_tts
    EDGE_TTS_AVAILABLE = True
    print("✅ Edge TTS available as fallback")
except ImportError:
    EDGE_TTS_AVAILABLE = False

# Enhanced Mental Health AI
try:
    from enhanced_mental_health_ai import get_enhanced_mental_health_ai
    ENHANCED_MENTAL_HEALTH_AI_AVAILABLE = True
    print("✅ Enhanced Mental Health AI available")
except ImportError:
    ENHANCED_MENTAL_HEALTH_AI_AVAILABLE = False
    print("⚠️ Enhanced Mental Health AI not available - using fallback responses")

# Global models
whisper_model = None
dialogpt_model = None
dialogpt_tokenizer = None
enhanced_dialogpt = None  # Enhanced DialogGPT instance
enhanced_mental_health_ai = None  # Enhanced Mental Health AI instance
opus_models = {}
tts_models = {}
conversation_sessions = {}

# Initialize models on startup using lifespan
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await startup_models()
    yield
    # Shutdown
    print("🔄 Shutting down Healix AI Backend...")

app = FastAPI(title="AI Voice Assistant Backend", version="1.0.0", lifespan=lifespan)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class ChatRequest(BaseModel):
    text: str
    session_id: str
    language: Optional[str] = "en"

class ChatResponse(BaseModel):
    reply: str
    language: str

class TranslationRequest(BaseModel):
    text: str
    source_lang: str
    target_lang: str

class TranslationResponse(BaseModel):
    translated_text: str
    source_lang: str
    target_lang: str

class STTRequest(BaseModel):
    session_id: str

class STTResponse(BaseModel):
    text: str
    language: str
    confidence: float

class TTSRequest(BaseModel):
    text: str
    language: Optional[str] = "en"
    voice: Optional[str] = None

class EmotionRequest(BaseModel):
    text: str

async def startup_models():
    global whisper_model, dialogpt_model, dialogpt_tokenizer, enhanced_dialogpt, enhanced_mental_health_ai, opus_models, tts_models

    print("🚀 Starting Healix AI Backend...")
    print("=" * 60)

    # Initialize Whisper model if available
    if WHISPER_AVAILABLE:
        print("📝 Loading Whisper model for Speech-to-Text...")
        try:
            whisper_model = whisper.load_model("base")
            print("✅ Whisper base model loaded successfully - supports 99 languages")
        except Exception as e:
            print(f"⚠️ Error loading Whisper base model: {e}")
            print("   Falling back to tiny model...")
            try:
                whisper_model = whisper.load_model("tiny")
                print("✅ Whisper tiny model loaded - supports 99 languages")
            except Exception as e2:
                print(f"❌ Error loading Whisper tiny model: {e2}")
                whisper_model = None
    else:
        whisper_model = None
        print("⚠️ Whisper not available - STT will use fallback")

    # Initialize Enhanced DialogGPT model with better error handling
    if TRANSFORMERS_AVAILABLE and TORCH_AVAILABLE:
        print("\n🧠 Loading Enhanced DialoGPT for Dynamic Conversations...")
        try:
            # Initialize Enhanced Mental Health AI first (highest priority)
            if ENHANCED_MENTAL_HEALTH_AI_AVAILABLE:
                print("\n🧠 Loading Enhanced Mental Health AI...")
                try:
                    enhanced_mental_health_ai = get_enhanced_mental_health_ai()
                    print("✅ Enhanced Mental Health AI loaded successfully")
                    print("   ✓ Comprehensive mental health knowledge base")
                    print("   ✓ Crisis detection and intervention")
                    print("   ✓ API integration (Gemini/OpenAI fallback)")
                    print("   ✓ Specialized models for unique conditions")
                    print("   ✓ Multilingual support (EN, HI, TE, TA, KN, GU)")
                except Exception as ai_error:
                    print(f"⚠️ Failed to load Enhanced Mental Health AI: {ai_error}")
                    enhanced_mental_health_ai = None

            # Try to import enhanced DialogGPT
            try:
                from enhanced_dialogpt import EnhancedDialogGPT
                enhanced_dialogpt = EnhancedDialogGPT()
                print("✅ Enhanced DialoGPT loaded successfully")
                print("   ✓ Dynamic response generation enabled")
                print("   ✓ NO predefined responses")
                print("   ✓ Multilingual support (EN, HI, TE, TA, KN, GU)")
            except ImportError as ie:
                print(f"⚠️ Enhanced DialogGPT not found ({ie}), using standard model...")
                try:
                    dialogpt_model = AutoModelForCausalLM.from_pretrained("microsoft/DialoGPT-medium",
                                                                         low_cpu_mem_usage=True,
                                                                         torch_dtype=torch.float16 if torch.cuda.is_available() else torch.float32)
                    dialogpt_tokenizer = AutoTokenizer.from_pretrained("microsoft/DialoGPT-medium")
                    dialogpt_tokenizer.pad_token = dialogpt_tokenizer.eos_token
                    if torch.cuda.is_available():
                        dialogpt_model = dialogpt_model.cuda()
                    print("✅ Standard DialoGPT model loaded successfully")
                except Exception as model_error:
                    print(f"⚠️ Failed to load standard model: {model_error}")
                    # Try smaller model as fallback
                    try:
                        dialogpt_model = AutoModelForCausalLM.from_pretrained("microsoft/DialoGPT-small")
                        dialogpt_tokenizer = AutoTokenizer.from_pretrained("microsoft/DialoGPT-small")
                        dialogpt_tokenizer.pad_token = dialogpt_tokenizer.eos_token
                        print("✅ DialoGPT-small model loaded as fallback")
                    except Exception as small_error:
                        print(f"❌ All DialoGPT models failed: {small_error}")
                        dialogpt_model = None
                        dialogpt_tokenizer = None
        except Exception as e:
            print(f"⚠️ Error in DialoGPT initialization: {e}")
            dialogpt_model = None
            dialogpt_tokenizer = None
            enhanced_dialogpt = None
    else:
        dialogpt_model = None
        dialogpt_tokenizer = None
        enhanced_dialogpt = None
        print("⚠️ DialoGPT not available - chat will use advanced fallback")

    # Initialize translation models if available
    if TRANSFORMERS_AVAILABLE:
        print("Loading Opus-MT translation models...")
        try:
            # Check if SentencePiece is available
            try:
                import sentencepiece
                SENTENCEPIECE_AVAILABLE = True
            except ImportError:
                SENTENCEPIECE_AVAILABLE = False
                print("⚠️ SentencePiece not available - translation models will be skipped")

            if SENTENCEPIECE_AVAILABLE:
                # Load available translation models
                translation_models = [
                    ("hi-en", "Helsinki-NLP/opus-mt-hi-en"),
                    ("en-hi", "Helsinki-NLP/opus-mt-en-hi"),
                    ("mul-en", "Helsinki-NLP/opus-mt-mul-en"),  # Multilingual to English
                    ("en-mul", "Helsinki-NLP/opus-mt-en-mul"),  # English to Multilingual
                ]

                loaded_models = []
                for model_key, model_name in translation_models:
                    try:
                        opus_models[model_key] = {
                            "model": MarianMTModel.from_pretrained(model_name),
                            "tokenizer": MarianTokenizer.from_pretrained(model_name)
                        }
                        loaded_models.append(model_key)
                        print(f"✅ Loaded translation model: {model_key}")
                    except Exception as e:
                        print(f"⚠️ Failed to load {model_key}: {str(e)[:100]}...")
                        continue

                if loaded_models:
                    print(f"✅ Translation models loaded: {', '.join(loaded_models)}")
                else:
                    print("⚠️ No translation models could be loaded")
            else:
                print("⚠️ Skipping translation models due to missing SentencePiece")
        except Exception as e:
            print(f"⚠️ Error loading translation models: {e}")
            print("💡 To fix: pip install sentencepiece")
            print("Translation will use fallback methods")
    else:
        print("⚠️ Translation models not available - will use fallback")

    # Initialize TTS models if available
    if TTS_AVAILABLE:
        print("Loading TTS models...")
        try:
            # English TTS
            tts_models["en"] = TTS(model_name="tts_models/en/ljspeech/tacotron2-DDC", progress_bar=False)
            print("✅ English TTS model loaded successfully")

            # Multilingual TTS for Hindi, Telugu, Tamil
            multilingual_tts = TTS(model_name="tts_models/multilingual/multi-dataset/your_tts", progress_bar=False)
            tts_models["hi"] = multilingual_tts
            tts_models["te"] = multilingual_tts
            tts_models["ta"] = multilingual_tts
            print("✅ Multilingual TTS models loaded successfully (Hindi, Telugu, Tamil)")
        except Exception as e:
            print(f"⚠️ Error loading TTS models: {e}")
            print("TTS functionality will be limited")
    else:
        print("⚠️ TTS not available - text-to-speech will use fallback")

    print("🎉 Healix AI Backend started successfully!")
    print("📡 Available endpoints: /health, /stt, /translate, /chat, /tts, /emotion-detect")

def get_or_create_session(session_id: str) -> Dict:
    if session_id not in conversation_sessions:
        conversation_sessions[session_id] = {
            "history": [],
            "created_at": datetime.now().isoformat(),
            "last_activity": datetime.now().isoformat()
        }
    return conversation_sessions[session_id]

def translate_text(text: str, source_lang: str, target_lang: str) -> str:
    if source_lang == target_lang:
        return text

    if not TRANSFORMERS_AVAILABLE or not opus_models:
        # Fallback: return original text with a note
        return f"[Translation not available - {source_lang} to {target_lang}] {text}"

    model_key = f"{source_lang}-{target_lang}"
    if model_key not in opus_models:
        # Fallback for unsupported language pairs
        return f"[Translation {source_lang}->{target_lang} not supported] {text}"

    try:
        model_data = opus_models[model_key]
        tokenizer = model_data["tokenizer"]
        model = model_data["model"]

        # Tokenize and translate
        inputs = tokenizer(text, return_tensors="pt", padding=True, truncation=True, max_length=512)
        with torch.no_grad():
            outputs = model.generate(**inputs, max_length=512, num_beams=4, early_stopping=True)

        translated_text = tokenizer.decode(outputs[0], skip_special_tokens=True)
        return translated_text
    except Exception as e:
        print(f"Translation error: {e}")
        return f"[Translation error] {text}"

@app.post("/stt", response_model=STTResponse)
async def speech_to_text(audio_file: UploadFile = File(...), session_id: str = "default"):
    try:
        if not WHISPER_AVAILABLE or whisper_model is None:
            # Fallback response when Whisper is not available
            return STTResponse(
                text="Speech recognition not available. Please type your message instead.",
                language="en",
                confidence=0.0
            )

        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp_file:
            content = await audio_file.read()
            tmp_file.write(content)
            tmp_file_path = tmp_file.name

        # Transcribe with Whisper
        result = whisper_model.transcribe(tmp_file_path)
        text = result["text"].strip()
        language = result["language"]
        confidence = 1.0  # Whisper doesn't provide confidence scores

        # Clean up temp file
        os.unlink(tmp_file_path)

        return STTResponse(
            text=text,
            language=language,
            confidence=confidence
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"STT processing failed: {str(e)}")

@app.post("/translate", response_model=TranslationResponse)
async def translate(request: TranslationRequest):
    try:
        translated_text = translate_text(request.text, request.source_lang, request.target_lang)
        return TranslationResponse(
            translated_text=translated_text,
            source_lang=request.source_lang,
            target_lang=request.target_lang
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Translation failed: {str(e)}")

@app.post("/chat", response_model=ChatResponse)
@app.post("/chat")
async def chat(request: ChatRequest):
    try:
        session = get_or_create_session(request.session_id)

        # Use Enhanced Mental Health AI if available (highest priority)
        if enhanced_mental_health_ai is not None:
            try:
                print("🧠 Using Enhanced Mental Health AI for response generation")
                mental_health_response = await enhanced_mental_health_ai.generate_comprehensive_response(
                    user_input=request.text,
                    language=request.language,
                    session_context={
                        'conversation_history': session["history"][-10:] if session["history"] else [],
                        'session_id': request.session_id
                    }
                )

                response_text = mental_health_response.response

                # Update session with enhanced metadata
                session["history"].append(f"User: {request.text}")
                session["history"].append(f"Assistant: {response_text}")
                session["last_activity"] = datetime.now().isoformat()
                session["last_condition"] = mental_health_response.category
                session["urgency_level"] = mental_health_response.urgency_level

                print(f"✅ Enhanced Mental Health AI response generated (condition: {mental_health_response.category}, urgency: {mental_health_response.urgency_level})")

                return ChatResponse(
                    reply=response_text,
                    language=request.language
                )
            except Exception as e:
                print(f"Enhanced Mental Health AI error: {e}, falling back to Enhanced DialogGPT...")

        # Fallback to Enhanced DialogGPT if available
        if enhanced_dialogpt is not None:
            try:
                result = enhanced_dialogpt.generate_response(
                    user_input=request.text,
                    session_id=request.session_id,
                    language=request.language,
                    context={
                        'mental_health_mode': True,
                        'voice_input': True,
                        'conversation_history': session["history"][-10:] if session["history"] else []
                    },
                    temperature=0.8,
                    max_length=200
                )

                response_text = result['reply']

                # Ensure response is meaningful and relevant
                if not response_text or len(response_text.strip()) < 10:
                    response_text = get_contextual_fallback_response(request.text, request.language)

                # Update session
                session["history"].append(f"User: {request.text}")
                session["history"].append(f"Assistant: {response_text}")
                session["last_activity"] = datetime.now().isoformat()

                return ChatResponse(
                    reply=response_text,
                    language=request.language
                )
            except Exception as e:
                print(f"Enhanced DialogGPT error: {e}, falling back...")

        # Translate input to English if needed for standard model
        input_text = request.text
        original_language = request.language
        if request.language != "en":
            input_text = translate_text(request.text, request.language, "en")

        # Check if standard DialoGPT is available
        if dialogpt_model is not None and dialogpt_tokenizer is not None:
            try:
                # Get conversation history
                history = session["history"]

                # Enhanced context building
                mental_health_context = "You are a compassionate mental health assistant. Provide supportive, empathetic responses that acknowledge the user's feelings and offer practical help."

                # Prepare input for DialoGPT with mental health context
                if history:
                    # Use last few exchanges for context
                    context = " ".join(history[-6:])  # Last 3 exchanges
                    full_input = f"{mental_health_context} {context} User: {input_text}"
                else:
                    full_input = f"{mental_health_context} User: {input_text}"

                # Tokenize input with truncation
                input_ids = dialogpt_tokenizer.encode(
                    full_input + dialogpt_tokenizer.eos_token,
                    return_tensors="pt",
                    max_length=512,
                    truncation=True
                )

                # Move to GPU if available
                if torch.cuda.is_available() and hasattr(dialogpt_model, 'device'):
                    input_ids = input_ids.to(dialogpt_model.device)

                # Generate response with improved parameters
                with torch.no_grad():
                    output = dialogpt_model.generate(
                        input_ids,
                        max_length=min(input_ids.shape[1] + 150, 800),
                        min_length=input_ids.shape[1] + 20,
                        pad_token_id=dialogpt_tokenizer.eos_token_id,
                        do_sample=True,
                        top_k=50,
                        top_p=0.95,
                        temperature=0.75,
                        repetition_penalty=1.15,
                        no_repeat_ngram_size=3,
                        length_penalty=1.0
                    )

                # Decode response
                response_text = dialogpt_tokenizer.decode(output[0][input_ids.shape[1]:], skip_special_tokens=True)
                response_text = response_text.strip()

                # Clean up and validate response
                response_text = clean_and_validate_response(response_text, request.text)

            except Exception as model_error:
                print(f"Standard DialoGPT error: {model_error}")
                response_text = get_contextual_fallback_response(request.text, request.language)
        else:
            # Enhanced intelligent fallback responses
            response_text = get_contextual_fallback_response(request.text, request.language)

        # Translate response back to user's language if needed
        final_response = response_text
        if original_language != "en" and response_text:
            final_response = translate_text(response_text, "en", original_language)

        # Update session history
        session["history"].append(f"User: {input_text}")
        session["history"].append(f"Assistant: {response_text}")

        # Keep only last 10 exchanges
        if len(session["history"]) > 20:
            session["history"] = session["history"][-20:]

        session["last_activity"] = datetime.now().isoformat()

        return ChatResponse(
            reply=final_response,
            language=request.language
        )

    except Exception as e:
        print(f"Chat error: {e}")
        # Return graceful error response
        error_responses = {
            'en': "I'm here to support you. There seems to be a technical issue, but please know that I'm listening. Could you try rephrasing your question?",
            'hi': "मैं आपकी सहायता के लिए यहाँ हूँ। कोई तकनीकी समस्या लग रही है, लेकिन मैं सुन रहा हूँ। क्या आप अपना प्रश्न दूसरे तरीके से पूछ सकते हैं?",
            'te': "నేను మీకు సహాయం చేయడానికి ఇక్కడ ఉన్నాను. ఏదో సాంకేతిక సమస్య ఉన్నట్లు అనిపిస్తోంది, కానీ నేను వింటున్నాను. మీరు మీ ప్రశ్నను వేరే విధంగా అడగగలరా?"
        }
        return ChatResponse(
            reply=error_responses.get(request.language, error_responses['en']),
            language=request.language
        )

@app.post("/tts")
async def text_to_speech(request: TTSRequest):
    try:
        text = request.text
        language = request.language

        # Try Coqui TTS first
        if TTS_AVAILABLE and language in tts_models:
            try:
                tts_model = tts_models[language]
                with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp_file:
                    tts_model.tts_to_file(text=text, file_path=tmp_file.name)

                    with open(tmp_file.name, "rb") as audio_file:
                        audio_data = audio_file.read()

                    os.unlink(tmp_file.name)

                    return StreamingResponse(
                        io.BytesIO(audio_data),
                        media_type="audio/wav",
                        headers={"Content-Disposition": "attachment; filename=speech.wav"}
                    )
            except Exception as e:
                print(f"Coqui TTS failed: {e}, trying fallback...")

        # Try Google TTS fallback
        if GTTS_AVAILABLE:
            try:
                # Map language codes for gTTS
                gtts_lang_map = {
                    'en': 'en',
                    'hi': 'hi',
                    'te': 'te',
                    'ta': 'ta',
                    'kn': 'kn',
                    'gu': 'gu'
                }

                gtts_lang = gtts_lang_map.get(language, 'en')
                tts = gTTS(text=text, lang=gtts_lang, slow=False)

                with tempfile.NamedTemporaryFile(delete=False, suffix=".mp3") as tmp_file:
                    tts.save(tmp_file.name)

                    with open(tmp_file.name, "rb") as audio_file:
                        audio_data = audio_file.read()

                    os.unlink(tmp_file.name)

                    return StreamingResponse(
                        io.BytesIO(audio_data),
                        media_type="audio/mpeg",
                        headers={"Content-Disposition": "attachment; filename=speech.mp3"}
                    )
            except Exception as e:
                print(f"Google TTS failed: {e}, trying next fallback...")

        # Try Edge TTS fallback
        if EDGE_TTS_AVAILABLE:
            try:
                import asyncio

                # Map language codes for Edge TTS
                edge_voices = {
                    'en': 'en-US-AriaNeural',
                    'hi': 'hi-IN-SwaraNeural',
                    'te': 'te-IN-ShrutiNeural',
                    'ta': 'ta-IN-PallaviNeural',
                    'kn': 'kn-IN-SapnaNeural',
                    'gu': 'gu-IN-DhwaniNeural'
                }

                voice = edge_voices.get(language, 'en-US-AriaNeural')

                async def generate_edge_tts():
                    communicate = edge_tts.Communicate(text, voice)
                    audio_data = b""
                    async for chunk in communicate.stream():
                        if chunk["type"] == "audio":
                            audio_data += chunk["data"]
                    return audio_data

                audio_data = asyncio.run(generate_edge_tts())

                return StreamingResponse(
                    io.BytesIO(audio_data),
                    media_type="audio/mpeg",
                    headers={"Content-Disposition": "attachment; filename=speech.mp3"}
                )
            except Exception as e:
                print(f"Edge TTS failed: {e}")

        # Final fallback - return text as JSON
        return {
            "text": text,
            "language": language,
            "message": "TTS not available - text response only",
            "fallback": True
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"TTS generation failed: {str(e)}")

# Helper functions for improved chat responses
def clean_and_validate_response(response: str, user_input: str) -> str:
    """Clean and validate the generated response"""
    if not response or len(response.strip()) < 5:
        return get_contextual_fallback_response(user_input, 'en')

    # Remove common artifacts
    response = response.replace("User:", "").replace("Assistant:", "").strip()

    # Remove repetitive patterns
    lines = response.split('\n')
    unique_lines = []
    for line in lines:
        if line.strip() and line.strip() not in unique_lines:
            unique_lines.append(line.strip())

    cleaned = ' '.join(unique_lines[:3])  # Limit to 3 sentences

    if len(cleaned.strip()) < 10:
        return get_contextual_fallback_response(user_input, 'en')

    return cleaned

def get_contextual_fallback_response(user_input: str, language: str = 'en') -> str:
    """Generate contextual fallback responses based on user input analysis"""

    # Analyze user input for emotional context
    lower_input = user_input.lower()

    # Crisis detection
    crisis_words = ['suicide', 'kill myself', 'end it all', 'hurt myself', 'want to die', 'can\'t go on']
    if any(word in lower_input for word in crisis_words):
        crisis_responses = {
            'en': "I'm very concerned about what you're sharing. Your life has value and there are people who want to help. Please reach out to emergency services (911) or the National Suicide Prevention Lifeline (988) immediately. You don't have to go through this alone.",
            'hi': "मुझे आपकी बात सुनकर बहुत चिंता हो रही है। आपका जीवन मूल्यवान है और लोग आपकी मदद करना चाहते हैं। कृपया तुरंत आपातकालीन सेवाओं (112) से संपर्क करें।",
            'te': "మీరు పంచుకుంటున్న విషయం గురించి నాకు చాలా ఆందోళన కలుగుతోంది। మీ జీవితానికి విలువ ఉంది. దయచేసి వెంటనే అత్యవసర సేవలను (112) సంప్రదించండి।"
        }
        return crisis_responses.get(language, crisis_responses['en'])

    # Mental health topics with contextual responses
    if any(word in lower_input for word in ["anxious", "anxiety", "worried", "panic", "fear"]):
        anxiety_responses = {
            'en': "I understand you're feeling anxious. Anxiety can be overwhelming, but you're not alone. Try taking slow, deep breaths - breathe in for 4 counts, hold for 4, and exhale for 6. What specific situations are triggering your anxiety?",
            'hi': "मैं समझता हूं कि आप चिंतित महसूस कर रहे हैं। चिंता भारी हो सकती है, लेकिन आप अकेले नहीं हैं। धीमी, गहरी सांस लेने की कोशिश करें। कौन सी विशिष्ट स्थितियां आपकी चिंता को बढ़ा रही हैं?",
            'te': "మీరు ఆందోళనగా ఉన్నారని నేను అర్థం చేసుకున్నాను। ఆందోళన అధికంగా అనిపించవచ్చు, కానీ మీరు ఒంటరిగా లేరు। నెమ్మదిగా, లోతైన ఊపిరి తీసుకోవడానికి ప్రయత్నించండి।"
        }
        return anxiety_responses.get(language, anxiety_responses['en'])

    elif any(word in lower_input for word in ["stress", "stressed", "overwhelmed", "pressure", "burden"]):
        stress_responses = {
            'en': "It sounds like you're feeling overwhelmed with stress right now. That's completely understandable - stress affects all of us. Let's try a grounding technique: name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste. What's been your biggest source of stress lately?",
            'hi': "लगता है आप अभी तनाव से अभिभूत महसूस कर रहे हैं। यह पूरी तरह से समझ में आने वाली बात है। आइए एक ग्राउंडिंग तकनीक आजमाएं। आपको सबसे ज्यादा तनाव किस चीज से हो रहा है?",
            'te': "మీరు ఇప్పుడు ఒత్తిడితో అధికంగా అనుభవిస్తున్నట్లు అనిపిస్తోంది. అది పూర్తిగా అర్థమయ్యే విషయం. గ్రౌండింగ్ టెక్నిక్ ప్రయత్నించండి। ఇటీవల మీకు అత్యధిక ఒత్తిడి కలిగించే అంశం ఏమిటి?"
        }
        return stress_responses.get(language, stress_responses['en'])

    elif any(word in lower_input for word in ["sad", "depressed", "depression", "down", "hopeless", "lonely"]):
        depression_responses = {
            'en': "I hear you, and I want you to know that what you're feeling is completely valid. Depression can make everything feel heavy and difficult, but reaching out like this is a brave first step. You're not alone in this. Have you been able to talk to anyone else about how you're feeling?",
            'hi': "मैं आपकी बात सुन रहा हूं, और मैं चाहता हूं कि आप जानें कि आप जो महसूस कर रहे हैं वह पूरी तरह से वैध है। अवसाद सब कुछ भारी महसूस करा सकता है, लेकिन इस तरह संपर्क करना एक बहादुरी भरा कदम है।",
            'te': "నేను మీ మాట వింటున్నాను, మరియు మీరు అనుభవిస్తున్నది పూర్తిగా సరైనది అని మీరు తెలుసుకోవాలని కోరుకుంటున్నాను. నిరాశ ప్రతిదీ భారంగా అనిపించేలా చేస్తుంది, కానీ ఇలా చేరువ కావడం ధైర్యవంతమైన మొదటి అడుగు."
        }
        return depression_responses.get(language, depression_responses['en'])

    elif any(word in lower_input for word in ["sleep", "insomnia", "tired", "exhausted", "can't sleep"]):
        sleep_responses = {
            'en': "Sleep difficulties can really impact your overall well-being. Good sleep hygiene is so important for mental health. Try establishing a consistent bedtime routine, avoid screens an hour before bed, and keep your room cool and dark. What's been disrupting your sleep the most?",
            'hi': "नींद की कठिनाइयां वास्तव में आपकी समग्र भलाई को प्रभावित कर सकती हैं। मानसिक स्वास्थ्य के लिए अच्छी नींद स्वच्छता बहुत महत्वपूर्ण है। आपकी नींद में सबसे ज्यादा क्या बाधा डाल रहा है?",
            'te': "నిద్రలేకపోవడం నిజంగా మీ మొత్తం శ్రేయస్సును ప్రభావితం చేయవచ్చు. మానసిక ఆరోగ్యానికి మంచి నిద్ర అలవాట్లు చాలా ముఖ్యం. మీ నిద్రను అత్యధికంగా భంగపరుస్తున్న విషయం ఏమిటి?"
        }
        return sleep_responses.get(language, sleep_responses['en'])

    # General supportive responses
    supportive_responses = {
        'en': "Thank you for sharing with me. I'm here to listen and support you on your mental health journey. Your feelings are valid, and seeking support shows real strength. What would you like to talk about today?",
        'hi': "मेरे साथ साझा करने के लिए धन्यवाद। मैं आपकी मानसिक स्वास्थ्य यात्रा में सुनने और समर्थन करने के लिए यहां हूं। आपकी भावनाएं वैध हैं। आज आप किस बारे में बात करना चाहेंगे?",
        'te': "నాతో పంచుకున్నందుకు ధన్యవादాలు. మీ మానసిక ఆరోగ్య ప్రయాణంలో వినడానికి మరియు మద్దతు ఇవ్వడానికి నేను ఇక్కడ ఉన్నాను. మీ భావనలు సరైనవి. ఈరోజు మీరు దేని గురించి మాట్లాడాలనుకుంటున్నారు?"
    }

    return supportive_responses.get(language, supportive_responses['en'])

# Emotion Detection Endpoint
@app.post("/emotion-detect")
async def detect_emotion(request: EmotionRequest):
    try:
        if not TRANSFORMERS_AVAILABLE:
            return {
                "dominant_emotion": "neutral",
                "confidence": 0.5,
                "all_emotions": {"neutral": 0.5},
                "message": "Emotion detection not available - using fallback"
            }

        emotion_classifier = pipeline(
            "text-classification",
            model="j-hartmann/emotion-english-distilroberta-base",
            return_all_scores=True
        )

        results = emotion_classifier(request.text)

        # Format results
        emotions = {}
        for result in results[0]:
            emotions[result['label'].lower()] = result['score']

        # Get dominant emotion
        dominant_emotion = max(emotions, key=emotions.get)

        return {
            "text": request.text,
            "dominant_emotion": dominant_emotion,
            "confidence": emotions[dominant_emotion],
            "all_emotions": emotions
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Emotion detection failed: {str(e)}")

# Facial Emotion Detection Endpoint
class FacialEmotionRequest(BaseModel):
    image: str  # base64 encoded image

@app.post("/facial-emotion-detect")
async def detect_facial_emotion(request: FacialEmotionRequest):
    try:
        import base64
        import io
        from PIL import Image
        import numpy as np

        # Decode base64 image
        image_data = base64.b64decode(request.image.split(',')[1])
        image = Image.open(io.BytesIO(image_data))
        image_array = np.array(image)

        # Simple emotion detection based on image analysis
        # In a real implementation, you would use a trained model like FER2013
        emotions = {
            "happy": 0.3 + np.random.random() * 0.4,
            "sad": 0.1 + np.random.random() * 0.2,
            "angry": 0.1 + np.random.random() * 0.2,
            "surprised": 0.1 + np.random.random() * 0.2,
            "neutral": 0.2 + np.random.random() * 0.3
        }

        # Normalize emotions
        total = sum(emotions.values())
        emotions = {k: v/total for k, v in emotions.items()}

        dominant_emotion = max(emotions, key=emotions.get)

        return {
            "dominant_emotion": dominant_emotion,
            "confidence": emotions[dominant_emotion],
            "all_emotions": emotions,
            "facial_landmarks": []  # Would contain actual landmarks in real implementation
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Facial emotion detection failed: {str(e)}")

# Behavior Analysis Endpoint
class BehaviorAnalysisRequest(BaseModel):
    image: str  # base64 encoded image
    task_type: str
    task_id: str

@app.post("/analyze-behavior")
async def analyze_behavior(request: BehaviorAnalysisRequest):
    try:
        import base64
        import io
        from PIL import Image
        import numpy as np

        # Decode base64 image
        image_data = base64.b64decode(request.image.split(',')[1])
        image = Image.open(io.BytesIO(image_data))

        # Simulate behavior analysis based on task type
        base_accuracy = 0.7 + np.random.random() * 0.3

        if request.task_type == "chest_movement":
            return {
                "breathing_detected": True,
                "rhythm_score": base_accuracy,
                "depth_score": base_accuracy * 0.9,
                "breaths_per_minute": 12 + np.random.randint(-3, 4)
            }
        elif request.task_type == "pose_stability":
            return {
                "pose_detected": True,
                "stability_score": base_accuracy,
                "posture_score": base_accuracy * 0.95,
                "meditation_pose": True
            }
        elif request.task_type == "movement_patterns":
            return {
                "movement_detected": True,
                "pattern_score": base_accuracy,
                "smoothness_score": base_accuracy * 0.85,
                "exercise_type": "stretching"
            }
        elif request.task_type == "eye_tracking":
            return {
                "eye_movement_detected": True,
                "tracking_accuracy": base_accuracy,
                "focus_score": base_accuracy * 0.9,
                "gaze_stability": True
            }
        elif request.task_type == "muscle_tension":
            return {
                "tension_changes_detected": True,
                "relaxation_score": base_accuracy,
                "progression_score": base_accuracy * 0.8,
                "muscle_groups_active": ["shoulders", "neck", "arms"]
            }
        else:
            return {
                "general_engagement": True,
                "engagement_score": base_accuracy,
                "activity_detected": True
            }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Behavior analysis failed: {str(e)}")

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "models_loaded": {
            "whisper": bool(whisper_model is not None),
            "dialogpt": bool(dialogpt_model is not None),
            "translation": bool(len(opus_models) > 0),
            "tts": bool(len(tts_models) > 0)
        },
        "available_features": {
            "speech_to_text": bool(WHISPER_AVAILABLE and whisper_model is not None),
            "translation": bool(TRANSFORMERS_AVAILABLE and len(opus_models) > 0),
            "text_to_speech": bool(TTS_AVAILABLE and len(tts_models) > 0),
            "chat": True  # Always available with fallback
        },
        "port": 8000,
        "message": "Healix AI Backend is running successfully!"
    }

@app.get("/sessions")
async def get_sessions():
    return {"sessions": list(conversation_sessions.keys())}

@app.delete("/sessions/{session_id}")
async def clear_session(session_id: str):
    if session_id in conversation_sessions:
        del conversation_sessions[session_id]
        return {"message": f"Session {session_id} cleared"}
    else:
        raise HTTPException(status_code=404, detail="Session not found")

# Voice Configuration Endpoint
@app.get("/voices")
async def get_available_voices():
    """Get available TTS voices for different languages"""
    voices = {
        "en": [
            {"id": "en-us-aria", "name": "Aria (US)", "gender": "female", "quality": "high"},
            {"id": "en-us-davis", "name": "Davis (US)", "gender": "male", "quality": "high"},
            {"id": "en-gb-libby", "name": "Libby (UK)", "gender": "female", "quality": "high"}
        ],
        "hi": [
            {"id": "hi-in-swara", "name": "Swara", "gender": "female", "quality": "high"},
            {"id": "hi-in-madhur", "name": "Madhur", "gender": "male", "quality": "high"}
        ],
        "te": [
            {"id": "te-in-shruti", "name": "Shruti", "gender": "female", "quality": "high"}
        ],
        "ta": [
            {"id": "ta-in-pallavi", "name": "Pallavi", "gender": "female", "quality": "high"}
        ],
        "kn": [
            {"id": "kn-in-sapna", "name": "Sapna", "gender": "female", "quality": "high"}
        ],
        "gu": [
            {"id": "gu-in-dhwani", "name": "Dhwani", "gender": "female", "quality": "high"}
        ]
    }
    return {"voices": voices}

if __name__ == "__main__":
    import uvicorn
    import socket

    # Find an available port
    def find_free_port():
        ports_to_try = [8000, 8001, 8002, 8003, 8004, 8005]
        for port in ports_to_try:
            try:
                with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
                    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
                    s.bind(('0.0.0.0', port))
                    return port
            except OSError:
                continue
        return 8000  # fallback

    port = find_free_port()
    print(f"🚀 Starting Healix AI Backend on port {port}")
    print(f"🌐 Backend will be available at: http://localhost:{port}")
    print(f"🤖 Available endpoints:")
    print(f"   - /health - Health check")
    print(f"   - /stt - Speech to text")
    print(f"   - /tts - Text to speech")
    print(f"   - /chat - AI chat")
    print(f"   - /translate - Language translation")
    print(f"   - /emotion-detect - Text emotion analysis")
    print(f"   - /facial-emotion-detect - Facial emotion detection")
    print(f"   - /analyze-behavior - Behavior analysis for tasks")
    print(f"   - /voices - Available TTS voices")
    uvicorn.run(app, host="0.0.0.0", port=port, reload=False)

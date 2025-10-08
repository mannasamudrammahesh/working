# 🚀 Healix Complete Setup & Fix Guide

## 📋 Overview
This guide will help you set up and fix all issues in the Healix project, including:
- ✅ Backend AI models (DialogGPT, Whisper, TTS)
- ✅ Multilingual voice assistant (English, Hindi, Telugu)
- ✅ Dynamic AI responses (NO predefined data)
- ✅ Proper model integration

---

## 🔧 Step 1: Install Backend Dependencies

### Windows (PowerShell):
```powershell
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Upgrade pip
python -m pip install --upgrade pip

# Install core dependencies
pip install fastapi uvicorn python-multipart aiofiles python-dotenv requests

# Install AI/ML dependencies
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu
pip install transformers numpy scipy

# Install speech dependencies
pip install openai-whisper librosa soundfile pydub

# Install TTS engines
pip install TTS gtts edge-tts pyttsx3

# Install translation dependencies
pip install sentencepiece sacremoses

# Install additional utilities
pip install pillow opencv-python-headless

# Verify installation
python -c "import torch; import transformers; import whisper; print('✅ All dependencies installed successfully!')"
```

---

## 🔧 Step 2: Configure Environment Variables

### Update `Healix-main/.env.local`:
```env
# Google Gemini API Key (already configured)
GOOGLE_API_KEY=AIzaSyCW6F8RTJ2Xz0fn_62M9DhMQY8UoRmy2A4
GEMINI_API_KEY=AIzaSyCW6F8RTJ2Xz0fn_62M9DhMQY8UoRmy2A4

# Python Backend URL for AI Models
PYTHON_BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000

# Next.js Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 🚀 Step 3: Start the Backend Server

### Terminal 1 - Backend:
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python main.py
```

**Expected Output:**
```
🚀 Starting Healix AI Backend...
============================================================
📝 Loading Whisper model for Speech-to-Text...
✅ Whisper base model loaded successfully - supports 99 languages
🧠 Loading Enhanced DialoGPT for Dynamic Conversations...
✅ Enhanced DialoGPT loaded successfully
   ✓ Dynamic response generation enabled
   ✓ NO predefined responses
   ✓ Multilingual support (EN, HI, TE, TA, KN, GU)
🗣️ Loading TTS models...
✅ Multilingual TTS models loaded successfully
🎉 Healix AI Backend started successfully!
📡 Available endpoints: /health, /stt, /translate, /chat, /tts
INFO:     Uvicorn running on http://0.0.0.0:8000
```

---

## 🚀 Step 4: Start the Frontend

### Terminal 2 - Frontend:
```powershell
cd Healix-main
npm install
npm run dev
```

**Expected Output:**
```
ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

---

## 🧪 Step 5: Test the System

### Test Backend Health:
```powershell
# In a new terminal
curl http://localhost:8000/health
```

**Expected Response:**
```json
{
  "status": "healthy",
  "models_loaded": {
    "whisper": true,
    "dialogpt": true,
    "translation": true,
    "tts": true
  },
  "available_features": {
    "speech_to_text": true,
    "translation": true,
    "text_to_speech": true,
    "chat": true
  }
}
```

### Test Multilingual Voice Assistant:

1. **Open Browser:** http://localhost:3000
2. **Navigate to Settings:** Click on Settings icon
3. **Select Language:** Choose Hindi (हिंदी) or Telugu (తెలుగు)
4. **Test Wake Word:**
   - For English: Say "Hey Healix" or "Hello Healix"
   - For Hindi: Say "हे हीलिक्स" or "हैलो हीलिक्स"
   - For Telugu: Say "హే హీలిక్స్" or "హలో హీలిక్స్"
5. **Speak Your Query:** The assistant should respond in the selected language

---

## 🔍 Step 6: Verify Model Integration

### Check DialogGPT Integration:
```powershell
# Test chat endpoint
curl -X POST http://localhost:8000/chat `
  -H "Content-Type: application/json" `
  -d '{\"text\": \"I am feeling stressed\", \"session_id\": \"test123\", \"language\": \"en\"}'
```

**Expected:** Dynamic AI response (NOT predefined text)

### Check Multilingual Support:
```powershell
# Test Hindi
curl -X POST http://localhost:8000/chat `
  -H "Content-Type: application/json" `
  -d '{\"text\": \"मैं तनाव में हूं\", \"session_id\": \"test123\", \"language\": \"hi\"}'

# Test Telugu
curl -X POST http://localhost:8000/chat `
  -H "Content-Type: application/json" `
  -d '{\"text\": \"నేను ఒత్తిడిలో ఉన్నాను\", \"session_id\": \"test123\", \"language\": \"te\"}'
```

---

## 🐛 Troubleshooting

### Issue 1: Backend Not Starting
**Solution:**
```powershell
# Check Python version (should be 3.8+)
python --version

# Reinstall dependencies
pip install --upgrade -r requirements.txt

# Try alternative port
python main.py  # Will auto-find available port
```

### Issue 2: Voice Assistant Not Responding
**Solution:**
1. Check browser console for errors (F12)
2. Ensure microphone permissions are granted
3. Test with English first, then other languages
4. Clear browser cache and reload

### Issue 3: Models Not Loading
**Solution:**
```powershell
# Check if models are downloaded
python -c "from transformers import AutoModel; AutoModel.from_pretrained('microsoft/DialoGPT-medium')"

# If fails, manually download:
python -c "from transformers import AutoTokenizer, AutoModelForCausalLM; AutoTokenizer.from_pretrained('microsoft/DialoGPT-medium'); AutoModelForCausalLM.from_pretrained('microsoft/DialoGPT-medium')"
```

### Issue 4: Multilingual Wake Word Not Working
**Solution:**
1. Open `Healix-main/contexts/UserSettingsContext.tsx`
2. Verify `voiceLanguage` is set correctly
3. Test wake words from `multilingualVoiceAssistant.ts`
4. Check browser speech recognition support:
   ```javascript
   console.log('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
   ```

### Issue 5: TTS Not Working in Other Languages
**Solution:**
```powershell
# Install additional TTS engines
pip install gtts edge-tts

# Test TTS
python -c "from gtts import gTTS; tts = gTTS('नमस्ते', lang='hi'); tts.save('test.mp3'); print('✅ TTS working')"
```

---

## 📊 Performance Optimization

### For Better Model Performance:

1. **Use GPU if available:**
   ```powershell
   # Install CUDA-enabled PyTorch
   pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
   ```

2. **Increase model size for better responses:**
   ```python
   # In backend/enhanced_dialogpt.py, change:
   # "microsoft/DialoGPT-medium" → "microsoft/DialoGPT-large"
   ```

3. **Optimize conversation history:**
   ```python
   # In enhanced_dialogpt.py, adjust:
   self.max_history = 20  # Increase for better context
   ```

---

## ✅ Verification Checklist

- [ ] Backend running on port 8000
- [ ] Frontend running on port 3000
- [ ] `/health` endpoint returns all models as `true`
- [ ] English wake word "Hey Healix" activates assistant
- [ ] Hindi wake word "हे हीलिक्स" activates assistant
- [ ] Telugu wake word "హే హీలిక్స్" activates assistant
- [ ] Voice input is transcribed correctly
- [ ] AI responds dynamically (not predefined text)
- [ ] TTS speaks response in selected language
- [ ] Chat interface works in all languages
- [ ] No console errors in browser

---

## 🎯 Key Features Implemented

### 1. **Dynamic AI Responses**
- ✅ NO predefined responses
- ✅ Uses actual DialogGPT model
- ✅ Context-aware conversations
- ✅ Emotional intelligence

### 2. **Multilingual Support**
- ✅ English (en-US)
- ✅ Hindi (hi-IN)
- ✅ Telugu (te-IN)
- ✅ Tamil (ta-IN)
- ✅ Kannada (kn-IN)
- ✅ Gujarati (gu-IN)

### 3. **Voice Assistant Features**
- ✅ Wake word detection in all languages
- ✅ Speech-to-text (99 languages via Whisper)
- ✅ Text-to-speech in multiple languages
- ✅ Real-time conversation
- ✅ Session management

### 4. **Model Integration**
- ✅ Enhanced DialogGPT for chat
- ✅ Whisper for STT
- ✅ Multiple TTS engines (Coqui, gTTS, Edge TTS)
- ✅ Opus-MT for translation
- ✅ Emotion detection

---

## 📞 Support

If you encounter any issues:

1. Check the console logs (both backend and frontend)
2. Verify all dependencies are installed
3. Ensure environment variables are set correctly
4. Test each component individually
5. Check browser compatibility (Chrome/Edge recommended)

---

## 🎉 Success Indicators

When everything is working correctly, you should see:

1. **Backend Console:**
   - All models loaded successfully
   - No error messages
   - Requests being processed

2. **Frontend:**
   - Voice assistant icon visible
   - Microphone permission granted
   - Wake word activates assistant
   - Responses in selected language

3. **Browser Console:**
   - No red errors
   - Speech recognition active
   - TTS playing audio

---

**Last Updated:** 2025-01-04
**Version:** 2.0 - Enhanced Multilingual Support

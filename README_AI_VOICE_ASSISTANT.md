# AI Voice Assistant System - Complete Documentation

A comprehensive multilingual AI voice assistant system built with React, Node.js, and Python, featuring speech-to-text, translation, conversational AI, and text-to-speech capabilities.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend │    │  Node.js Gateway │    │ Python Backend  │
│                 │    │                 │    │                 │
│ • Voice UI      │◄──►│ • Express API   │◄──►│ • FastAPI       │
│ • STT/TTS       │    │ • CORS/Proxy    │    │ • Whisper STT   │
│ • Chat Interface│    │ • Error Handling│    │ • Opus-MT Trans │
│ • Multilingual  │    │ • File Upload   │    │ • DialoGPT Chat │
└─────────────────┘    └─────────────────┘    │ • Coqui TTS     │
                                              └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.8+ and pip
- **Git** for cloning the repository

### 1. Backend Setup (Python + FastAPI)

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the backend server
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Backend will be available at:** `http://localhost:8000`

### 2. Gateway Setup (Node.js + TypeScript)

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Start the gateway server
npm run dev
```

**Gateway will be available at:** `http://localhost:3001`

### 3. Frontend Setup (React + Next.js)

```bash
# Navigate to main project directory
cd Healix-main

# Install dependencies
npm install

# Start the development server
npm run dev
```

**Frontend will be available at:** `http://localhost:3000`

## 📁 Project Structure

```
Healix-main/
├── backend/                    # Python FastAPI Backend
│   ├── main.py                # Main FastAPI application
│   ├── requirements.txt       # Python dependencies
│   └── README.md             # Backend documentation
├── server/                    # Node.js Gateway
│   ├── server.ts             # Express gateway server
│   ├── package.json          # Node.js dependencies
│   ├── tsconfig.json         # TypeScript configuration
│   └── env.example           # Environment variables template
├── components/                # React Components
│   ├── AIVoiceAssistant.tsx  # Main voice assistant UI
│   └── VoiceAssistantWidget.tsx # Compact voice widget
├── hooks/                     # React Hooks
│   ├── useAIVoiceAssistant.ts # Voice assistant logic
│   └── useVoiceAssistant.ts   # Original voice assistant
├── app/                       # Next.js App Router
│   ├── ai-chat/              # AI Chat page
│   ├── settings/             # Settings page
│   └── ...                   # Other pages
└── contexts/                  # React Contexts
    └── UserSettingsContext.tsx # User settings management
```

## 🎤 Features

### Core Capabilities

1. **Speech-to-Text (STT)**
   - Powered by OpenAI Whisper
   - Supports 10+ languages including English, Hindi, Telugu
   - Real-time audio processing
   - High accuracy transcription

2. **Real-time Translation**
   - Helsinki-NLP Opus-MT models
   - Bidirectional translation (Hindi/Telugu ↔ English)
   - Seamless language switching
   - Context-aware translations

3. **Conversational AI**
   - Microsoft DialoGPT-medium model
   - Context-aware responses
   - Session-based conversation history
   - Natural dialogue flow

4. **Text-to-Speech (TTS)**
   - Coqui TTS engine
   - Multiple language support
   - Natural voice synthesis
   - Adjustable speech parameters

### User Interface

- **Compact Mode**: Floating microphone button
- **Full Mode**: Complete chat interface with message history
- **Multilingual Support**: Language selection dropdown
- **Real-time Status**: Visual feedback for listening/processing states
- **Audio Playback**: Replay assistant responses
- **Settings Integration**: Customizable voice preferences

## 🔧 API Endpoints

### Backend (Python FastAPI) - Port 8000

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/stt` | POST | Speech-to-text conversion |
| `/translate` | POST | Text translation between languages |
| `/chat` | POST | Conversational AI responses |
| `/tts` | POST | Text-to-speech generation |
| `/health` | GET | Health check |
| `/sessions` | GET | List active sessions |
| `/sessions/{id}` | DELETE | Clear session history |

### Gateway (Node.js) - Port 3001

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/stt` | POST | Proxy to Python STT |
| `/api/translate` | POST | Proxy to Python translation |
| `/api/chat` | POST | Proxy to Python chat |
| `/api/tts` | POST | Proxy to Python TTS |
| `/health` | GET | Gateway health check |

## 🎯 Usage Examples

### Basic Voice Conversation

```typescript
import { useAIVoiceAssistant } from '@/hooks/useAIVoiceAssistant';

function MyComponent() {
  const {
    isListening,
    isProcessing,
    messages,
    toggleRecording,
    sendTextMessage
  } = useAIVoiceAssistant({
    sessionId: 'user-session-123',
    language: 'en',
    autoPlay: true
  });

  return (
    <div>
      <button onClick={toggleRecording}>
        {isListening ? 'Stop' : 'Start'} Listening
      </button>
      {messages.map(msg => (
        <div key={msg.id}>
          {msg.role}: {msg.text}
        </div>
      ))}
    </div>
  );
}
```

### Multilingual Support

```typescript
// User speaks in Hindi
const sttResult = await speechToText(audioBlob);
// Result: { text: "नमस्ते", language: "hi" }

// Translate to English for processing
const englishText = await translate("नमस्ते", "hi", "en");
// Result: "Hello"

// Generate response in English
const response = await chat(englishText, "hi");
// Result: { reply: "Hello! How can I help you today?", language: "hi" }

// Translate response back to Hindi
const hindiResponse = await translate(response.reply, "en", "hi");
// Result: "नमस्ते! मैं आज आपकी कैसे मदद कर सकता हूं?"
```

## 🌐 Supported Languages

| Language | Code | STT | Translation | TTS |
|----------|------|-----|-------------|-----|
| English | en | ✅ | ✅ | ✅ |
| Hindi | hi | ✅ | ✅ | ✅ |
| Telugu | te | ✅ | ✅ | ✅ |
| Tamil | ta | ✅ | ✅ | ✅ |
| Kannada | kn | ✅ | ✅ | ✅ |
| Malayalam | ml | ✅ | ✅ | ✅ |
| Marathi | mr | ✅ | ✅ | ✅ |
| Bengali | bn | ✅ | ✅ | ✅ |
| Gujarati | gu | ✅ | ✅ | ✅ |
| Punjabi | pa | ✅ | ✅ | ✅ |

## ⚙️ Configuration

### Environment Variables

Create `.env` files in the respective directories:

**server/.env:**
```env
PORT=3001
NODE_ENV=development
PYTHON_BACKEND_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000
```

**backend/.env:**
```env
# Optional: Add any backend-specific environment variables
```

### Voice Assistant Settings

Access settings through the React context:

```typescript
const { settings, updateSettings } = useUserSettings();

// Update voice language
updateSettings({ voiceLanguage: 'hi-IN' });

// Update assistant name
updateSettings({ assistantName: 'Alexa' });

// Update wake word
updateSettings({ wakeWord: 'hey alexa' });
```

## 🔧 Customization

### Adding New Languages

1. **Backend (Python):**
   ```python
   # Add new Opus-MT model in main.py
   opus_models["new-en"] = {
       "model": MarianMTModel.from_pretrained("Helsinki-NLP/opus-mt-new-en"),
       "tokenizer": MarianTokenizer.from_pretrained("Helsinki-NLP/opus-mt-new-en")
   }
   ```

2. **Frontend (React):**
   ```typescript
   // Add to languageNames in AIVoiceAssistant.tsx
   const languageNames: Record<string, string> = {
     // ... existing languages
     new: 'New Language',
   };
   ```

### Custom Voice Commands

Extend the intent detection system:

```typescript
// In useVoiceAssistant.ts
const customIntents = {
  'custom action': () => {
    // Your custom logic here
    console.log('Custom action triggered!');
  }
};
```

## 🐛 Troubleshooting

### Common Issues

1. **Backend not starting:**
   ```bash
   # Check Python version
   python --version  # Should be 3.8+
   
   # Reinstall dependencies
   pip install -r requirements.txt --force-reinstall
   ```

2. **Gateway connection errors:**
   ```bash
   # Check if backend is running
   curl http://localhost:8000/health
   
   # Check gateway logs
   npm run dev
   ```

3. **Microphone not working:**
   - Ensure browser permissions are granted
   - Check if HTTPS is required (some browsers)
   - Test with different browsers

4. **Audio playback issues:**
   - Check browser audio settings
   - Ensure TTS service is running
   - Verify audio file generation

### Performance Optimization

1. **Reduce latency:**
   - Use smaller Whisper models for faster STT
   - Implement response caching
   - Optimize model loading

2. **Memory management:**
   - Clear old conversation sessions
   - Implement session cleanup
   - Monitor memory usage

## 📊 Monitoring & Logs

### Backend Logs
```bash
# View FastAPI logs
uvicorn main:app --log-level debug
```

### Gateway Logs
```bash
# View Express logs
npm run dev
```

### Frontend Logs
```bash
# View Next.js logs
npm run dev
```

## 🔒 Security Considerations

1. **API Security:**
   - Implement rate limiting
   - Add authentication tokens
   - Validate input data

2. **Privacy:**
   - Clear audio data after processing
   - Implement session timeouts
   - Add data encryption

3. **CORS Configuration:**
   - Restrict allowed origins
   - Configure proper headers
   - Validate requests

## 🚀 Deployment

### Production Setup

1. **Backend:**
   ```bash
   # Use production WSGI server
   gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
   ```

2. **Gateway:**
   ```bash
   # Build and run
   npm run build
   npm start
   ```

3. **Frontend:**
   ```bash
   # Build for production
   npm run build
   npm start
   ```

### Docker Deployment

```dockerfile
# Backend Dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

## 📈 Future Enhancements

1. **Advanced Features:**
   - Emotion detection in speech
   - Voice cloning capabilities
   - Real-time language switching

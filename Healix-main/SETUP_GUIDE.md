# Healix AI Mental Health Companion - Setup Guide

## Quick Start

### 1. API Key Configuration
1. Copy `.env.example` to `.env.local`
2. Get your Google Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
3. Add your API key to `.env.local`:
```
GOOGLE_API_KEY=your_actual_api_key_here
GEMINI_API_KEY=your_actual_api_key_here
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run the Application
```bash
npm run dev
```

## Features Fixed

### ✅ Stress Relief Music Player
- **Issue**: Music player not displaying when requested
- **Fix**: Enhanced keyword detection and automatic triggering
- **Usage**: Say "play music", "I'm stressed", or "I need to relax"

### ✅ AI Voice Assistant Multi-Language Support
- **Issue**: Voice assistant only working in English
- **Fix**: Integrated with main Healix chat API for proper multilingual support
- **Supported Languages**: English, Hindi, Telugu, Tamil, and more

### ✅ Healix Logo Integration
- **Issue**: Missing logos on Therapy and Zen Garden pages
- **Fix**: Added consistent HealixLogo component across all pages
- **Result**: Uniform branding throughout the application

### ✅ Chatbot AI Responses
- **Issue**: Generic demo responses instead of AI-powered answers
- **Fix**: Proper API integration with Google Gemini
- **Result**: Intelligent, contextual mental health support

### ✅ Voice Command Integration
- **Issue**: Voice commands not triggering appropriate actions
- **Fix**: Enhanced voice processing with custom event system
- **Features**: Music requests, stress relief, mental health queries

## Architecture

### Frontend (Next.js)
- **Chat Interface**: `/app/Chat/page.tsx`
- **Therapy Hub**: `/app/Therapy/page.tsx`
- **Zen Garden**: `/app/zen-garden/page.tsx`
- **Voice Assistant**: `/hooks/useAIVoiceAssistant.ts`
- **Music Player**: `/components/StressReliefPlayer.tsx`

### Backend APIs
- **Main Chat API**: `/app/api/chat/route.ts` (Google Gemini integration)
- **Voice Gateway**: `/server/server.ts` (Node.js Express)
- **AI Models**: `/backend/main.py` (Python FastAPI with Whisper, DialoGPT, TTS)

### Key Components
- **HealixLogo**: Consistent branding component
- **StressReliefPlayer**: Curated music for mental wellness
- **VoiceAssistant**: Multi-language voice interaction
- **ChatDialo**: Main chat interface with AI integration

## Troubleshooting

### No AI Responses
- Ensure `GOOGLE_API_KEY` is set in `.env.local`
- Check browser console for API errors
- Verify internet connection

### Voice Assistant Not Working
- Grant microphone permissions in browser
- Check if backend services are running
- Ensure proper API endpoints are accessible

### Music Player Not Showing
- Try keywords like "play music", "stressed", "anxious"
- Check browser console for JavaScript errors
- Verify StressReliefPlayer component is imported

## Development Notes

### Multi-Language Support
The voice assistant now properly handles:
- Speech-to-text in multiple languages
- Translation between languages
- Text-to-speech in user's preferred language
- Culturally appropriate responses

### Mental Health Focus
All AI responses are optimized for:
- Evidence-based mental health support
- Crisis intervention awareness
- Professional resource recommendations
- Immediate coping strategies

## Next Steps

1. **Backend Services**: Start Python backend for full voice functionality
2. **API Keys**: Configure Google Gemini API for AI responses
3. **Testing**: Test all features across different languages
4. **Deployment**: Deploy to production environment

## Support

For issues or questions, check:
1. Browser console for errors
2. Network tab for failed API calls
3. Environment variables configuration
4. Component import statements

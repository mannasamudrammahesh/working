# Healix AI Mental Health Companion - Comprehensive Documentation

## 🌟 Project Overview

Healix is an advanced AI-powered mental health companion that provides comprehensive support through multiple interactive features. The platform combines cutting-edge AI models, computer vision, voice recognition, and 3D graphics to create an immersive mental health support experience.

## 🏗️ Architecture Overview

### Multi-Tier Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Gateway       │    │   Backend       │
│   (Next.js)     │◄──►│   (Node.js)     │◄──►│   (FastAPI)     │
│                 │    │                 │    │                 │
│ - React/TSX     │    │ - Express.js    │    │ - Python        │
│ - Tailwind CSS  │    │ - Proxy/Router  │    │ - AI Models     │
│ - 3D Graphics   │    │ - File Upload   │    │ - ML Pipeline   │
│ - Voice UI      │    │ - CORS/Security │    │ - TTS/STT       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🎯 Core Features

### 1. AI Voice Assistant (Multi-Language)
**Purpose**: Provides hands-free mental health support in multiple languages

**How it Works**:
- **Wake Word Detection**: Responds to "Healix", "Hey Healix", or custom wake words in multiple languages
- **Speech Recognition**: Uses browser Web Speech API with fallback to Whisper model
- **Language Support**: English, Hindi, Telugu, Tamil, Kannada, Gujarati
- **Voice Synthesis**: Multiple TTS engines (Coqui TTS, Google TTS, Edge TTS, browser TTS)

**Components Used**:
- `VoiceAssistantDialo.tsx` - Main voice interface
- `useAIVoiceAssistant.ts` - Voice processing hook
- `voiceSelection.ts` - Voice profile management
- Backend: `/stt`, `/tts`, `/chat` endpoints

**User Journey**:
1. User says wake word in any supported language
2. Assistant activates and provides audio feedback
3. User speaks their concern or question
4. System processes speech → translates if needed → generates response → speaks back
5. Continuous conversation with 5-minute auto-timeout

### 2. Advanced Chatbot with Latest Mental Health Research
**Purpose**: Provides evidence-based mental health support with 2024 research

**How it Works**:
- **Context Detection**: Analyzes user input for anxiety, depression, stress, sleep issues
- **Response Generation**: Uses DialogGPT model with comprehensive mental health knowledge
- **Research Integration**: Includes latest 2024 findings and treatment approaches
- **Multi-Modal**: Supports text and voice input

**Components Used**:
- `ChatDialo.tsx` - Chat interface
- `useDialogpt.ts` - Chat processing hook
- `dialogpt.ts` - Mental health knowledge base
- Backend: `/chat`, `/emotion-detect` endpoints

**Knowledge Base Includes**:
- Anxiety: CBT techniques, exposure therapy, mindfulness
- Depression: Behavioral activation, medication options, therapy types
- Stress: Time management, relaxation techniques, lifestyle changes
- Sleep: Sleep hygiene, CBT-I, environmental factors

### 3. Boss Battle Game with Behavior Detection
**Purpose**: Gamifies mental health tasks with real-time performance monitoring

**How it Works**:
- **Task Selection**: Choose from 5 mental health exercises
- **Computer Vision**: Monitors user behavior via webcam
- **Performance Scoring**: Real-time accuracy assessment
- **Combat System**: Task completion reduces enemy health

**Available Tasks**:
1. **Deep Breathing**: Monitors chest movement and breathing rhythm
2. **Meditation Pose**: Detects posture stability and meditation position
3. **Gentle Stretching**: Tracks movement patterns and exercise form
4. **Eye Exercises**: Monitors eye movement and focus
5. **Progressive Relaxation**: Detects muscle tension changes

**Components Used**:
- `BossBattleGame.tsx` - Game interface
- `behaviorDetection.ts` - Behavior analysis service
- Backend: `/analyze-behavior` endpoint

**Scoring System**:
- Accuracy: 0-100% based on correct task execution
- Duration: Bonus for completing full task duration
- Consistency: Rewards steady performance
- Final Score: Weighted combination of all factors

### 4. MoodPet Companion with Emotion Detection
**Purpose**: 3D animated characters that react to user emotions

**How it Works**:
- **Facial Emotion Detection**: Uses computer vision to analyze facial expressions
- **3D Character Animation**: Talking Tom-like characters with realistic expressions
- **Emotion Mirroring**: Characters display emotions matching user's state
- **Interactive Responses**: Characters provide comfort and encouragement

**Components Used**:
- `MoodPetCompanion.tsx` - 3D character interface
- `emotionDetection.ts` - Emotion analysis service
- `Pet3DAvatar.tsx` - 3D character rendering
- Backend: `/facial-emotion-detect` endpoint

**Supported Emotions**:
- Joy: Bright expressions, celebratory animations
- Sadness: Comforting gestures, gentle movements
- Anger: Calming presence, soothing animations
- Fear: Protective stance, reassuring expressions
- Surprise: Curious expressions, engaging animations
- Neutral: Friendly, approachable demeanor

### 5. Voice Selection System
**Purpose**: Allows users to choose and test different AI voices

**How it Works**:
- **Voice Profiles**: Multiple voice options optimized for stress relief
- **Multi-Language Support**: Voices available for all supported languages
- **Test Functionality**: Preview voices before selection
- **Backend Integration**: Uses advanced TTS engines for quality voices

**Voice Categories**:
- **Female Voices**: Warm, Gentle, Soft, Caring, Melodic (optimized for stress relief)
- **Male Voices**: Calm, Friendly, Wise, Gentle, Confident

**Components Used**:
- `voiceSelection.ts` - Voice management system
- Settings panel in `VoiceAssistantDialo.tsx`
- Backend: `/tts`, `/voices` endpoints

## 🔧 Technical Implementation

### Frontend (Next.js 14)
**Core Technologies**:
- **React 18**: Component-based UI
- **TypeScript 5**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Framer Motion**: Smooth animations

**3D Graphics Stack**:
- **Three.js**: 3D rendering engine
- **@react-three/fiber**: React integration for Three.js
- **@react-three/drei**: Useful Three.js helpers
- **@react-three/postprocessing**: Visual effects

**AI/ML Integration**:
- **@google/generative-ai**: Google Gemini API
- **@mediapipe/tasks-vision**: Computer vision tasks
- **react-speech-kit**: Browser speech APIs

### Backend (Python FastAPI)
**Core Framework**:
- **FastAPI**: Modern, fast web framework
- **Uvicorn**: ASGI server
- **Pydantic**: Data validation

**AI/ML Models**:
- **Whisper**: Speech-to-text (99 languages)
- **DialoGPT**: Conversational AI
- **Transformers**: Hugging Face model hub
- **TTS Models**: Multiple text-to-speech engines

**Computer Vision**:
- **OpenCV**: Image processing
- **MediaPipe**: Pose estimation and face detection
- **Face Recognition**: Facial analysis
- **PIL/Pillow**: Image manipulation

**Audio Processing**:
- **librosa**: Audio analysis
- **soundfile**: Audio I/O
- **pydub**: Audio manipulation

### Gateway Server (Node.js)
**Purpose**: Proxy layer between frontend and backend
- **Express.js**: Web framework
- **Multer**: File upload handling
- **CORS**: Cross-origin request handling
- **Helmet**: Security headers

## 🌐 API Endpoints

### Backend Endpoints (FastAPI)
```
GET  /health                 - Health check and model status
POST /stt                    - Speech to text conversion
POST /tts                    - Text to speech synthesis
POST /chat                   - AI chat conversation
POST /translate              - Language translation
POST /emotion-detect         - Text-based emotion analysis
POST /facial-emotion-detect  - Facial emotion detection
POST /analyze-behavior       - Behavior analysis for tasks
GET  /voices                 - Available TTS voices
GET  /sessions               - Active chat sessions
DELETE /sessions/{id}        - Clear chat session
```

### Gateway Endpoints (Node.js)
```
All backend endpoints proxied through /api/ prefix
POST /api/stt               - Proxied speech-to-text
POST /api/tts               - Proxied text-to-speech
POST /api/chat              - Proxied chat
... (all other endpoints)
```

## 🎮 User Interaction Flows

### Voice Assistant Activation Flow
```
1. User says wake word ("Healix" in any supported language)
   ↓
2. Speech recognition detects wake word with fuzzy matching
   ↓
3. Assistant activates with audio confirmation
   ↓
4. User speaks their concern
   ↓
5. Speech → Text conversion (Whisper or browser API)
   ↓
6. Language detection and translation if needed
   ↓
7. AI processes request using mental health knowledge base
   ↓
8. Response generation with evidence-based advice
   ↓
9. Text → Speech conversion in user's language
   ↓
10. Audio response played to user
```

### Boss Battle Task Flow
```
1. User selects mental health issue (anxiety, stress, etc.)
   ↓
2. Game presents 5 randomized tasks (no repeats)
   ↓
3. User selects a task to perform
   ↓
4. Camera initializes for behavior monitoring
   ↓
5. Task instructions displayed with visual guidance
   ↓
6. Real-time behavior analysis begins
   ↓
7. Performance feedback during task execution
   ↓
8. Task completion scoring based on accuracy
   ↓
9. Combat animation - attacks reduce enemy health
   ↓
10. Victory celebration with dancing animals (if successful)
```

### MoodPet Interaction Flow
```
1. User allows camera access
   ↓
2. Facial emotion detection initializes
   ↓
3. 3D character loads with neutral expression
   ↓
4. Continuous emotion analysis (every 2 seconds)
   ↓
5. Character expression updates to match user emotion
   ↓
6. Character provides appropriate responses:
   - Happy: Celebratory animations
   - Sad: Comforting gestures
   - Angry: Calming presence
   - Anxious: Reassuring expressions
   ↓
7. Interactive dialogue based on detected emotions
```

## 🔍 Multi-Language Support Details

### Supported Languages
1. **English (en-US, en-GB)**: Primary language with full feature support
2. **Hindi (hi-IN)**: Complete voice and text support
3. **Telugu (te-IN)**: Full integration with regional TTS
4. **Tamil (ta-IN)**: Native voice synthesis
5. **Kannada (kn-IN)**: Regional language support
6. **Gujarati (gu-IN)**: Complete voice assistant functionality

### Language-Specific Features
- **Wake Words**: Localized wake words for each language
- **Voice Profiles**: Native speakers for each language
- **Mental Health Terminology**: Culturally appropriate responses
- **Fallback System**: English fallback for unsupported features

## 🧠 AI Models Integration

### Speech Processing
- **Primary**: OpenAI Whisper (supports 99 languages)
- **Fallback**: Browser Web Speech API
- **Quality**: High accuracy with noise reduction

### Text-to-Speech
- **Primary**: Coqui TTS (neural voices)
- **Secondary**: Google Text-to-Speech
- **Tertiary**: Microsoft Edge TTS
- **Fallback**: Browser Speech Synthesis

### Conversational AI
- **Primary**: Custom DialoGPT with mental health knowledge
- **Enhancement**: Google Gemini API integration
- **Knowledge Base**: 2024 mental health research and best practices

### Computer Vision
- **Emotion Detection**: Hugging Face emotion models
- **Pose Estimation**: MediaPipe pose detection
- **Face Analysis**: Face recognition libraries
- **Behavior Analysis**: Custom algorithms for task monitoring

## 🛠️ Development Setup

### Prerequisites
```bash
# Node.js 18+ for frontend and gateway
# Python 3.8+ for backend
# Git for version control
```

### Installation Steps
```bash
# 1. Clone repository
git clone <repository-url>
cd Team-Healix

# 2. Install frontend dependencies
cd Healix-main
npm install

# 3. Install backend dependencies
cd ../backend
pip install -r requirements.txt

# 4. Install gateway dependencies
cd ../server
npm install

# 5. Start all services
# Backend: python main.py
# Gateway: npm start
# Frontend: npm run dev
```

### Environment Variables
```bash
# Frontend (.env.local)
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_GATEWAY_URL=http://localhost:3003
GOOGLE_GEMINI_API_KEY=your_api_key

# Backend (.env)
ENVIRONMENT=development
LOG_LEVEL=info
```

## 🔒 Security Features

### Data Privacy
- **Local Processing**: Most AI processing happens locally
- **No Data Storage**: Conversations not permanently stored
- **Secure Transmission**: HTTPS encryption for all API calls
- **Camera Privacy**: Video processing happens locally, not uploaded

### Authentication
- **Clerk Integration**: Secure user authentication
- **Session Management**: Temporary session tokens
- **CORS Protection**: Configured for secure cross-origin requests

## 🚀 Performance Optimizations

### Frontend Optimizations
- **Code Splitting**: Dynamic imports for large components
- **Image Optimization**: Next.js automatic image optimization
- **Caching**: Service worker for offline functionality
- **Bundle Analysis**: Optimized dependency loading

### Backend Optimizations
- **Model Caching**: AI models loaded once and cached
- **Async Processing**: Non-blocking request handling
- **Connection Pooling**: Efficient database connections
- **Memory Management**: Garbage collection optimization

## 📊 Monitoring and Analytics

### Health Monitoring
- **Backend Health**: `/health` endpoint with model status
- **Performance Metrics**: Response time tracking
- **Error Logging**: Comprehensive error reporting
- **Resource Usage**: Memory and CPU monitoring

### User Analytics
- **Usage Patterns**: Feature usage statistics
- **Performance Metrics**: Task completion rates
- **Feedback Collection**: User satisfaction surveys
- **A/B Testing**: Feature effectiveness testing

## 🔧 Troubleshooting Guide

### Common Issues

#### Voice Assistant Not Responding
**Symptoms**: Wake word not detected, no voice activation
**Solutions**:
1. Check microphone permissions
2. Verify browser supports Web Speech API
3. Try different wake words or languages
4. Check backend connectivity

#### Multi-Language Issues
**Symptoms**: Voice only works in English
**Solutions**:
1. Verify language setting in voice assistant settings
2. Check TTS engine availability for target language
3. Ensure backend has required language models
4. Test with browser fallback TTS

#### Camera Not Working
**Symptoms**: Emotion detection or behavior monitoring fails
**Solutions**:
1. Grant camera permissions
2. Check camera is not used by other applications
3. Verify browser supports getUserMedia API
4. Test with different browsers

#### Backend Connection Issues
**Symptoms**: API calls failing, features not working
**Solutions**:
1. Verify backend is running on correct port
2. Check CORS configuration
3. Ensure all dependencies are installed
4. Review backend logs for errors

## 🎯 Future Enhancements

### Planned Features
1. **Advanced Emotion Recognition**: More sophisticated facial analysis
2. **Personalized Therapy Plans**: AI-generated treatment recommendations
3. **Group Therapy Sessions**: Multi-user virtual sessions
4. **Wearable Integration**: Heart rate and stress monitoring
5. **Professional Dashboard**: Tools for mental health professionals

### Technical Improvements
1. **Edge Computing**: Local AI model deployment
2. **Real-time Collaboration**: WebRTC for group sessions
3. **Advanced Analytics**: Predictive mental health insights
4. **Mobile App**: Native iOS and Android applications
5. **Offline Mode**: Full functionality without internet

## 📞 Support and Contact

### Technical Support
- **Documentation**: This comprehensive guide
- **Issue Tracking**: GitHub issues for bug reports
- **Community**: Discord server for discussions
- **Professional Support**: Email support for enterprise users

### Contributing
- **Code Contributions**: Pull requests welcome
- **Bug Reports**: Detailed issue descriptions
- **Feature Requests**: Community voting on new features
- **Documentation**: Help improve this guide

---

## 🎉 Conclusion

Healix represents the cutting edge of AI-powered mental health support, combining multiple advanced technologies to provide comprehensive, accessible, and effective mental health care. The platform's multi-modal approach ensures users can access support through their preferred interaction method, whether that's voice, text, visual, or gamified experiences.

The system's robust architecture, comprehensive feature set, and focus on user privacy make it a powerful tool for both individual users seeking mental health support and professionals looking to enhance their practice with AI-powered insights.

**Key Strengths**:
- ✅ Multi-language voice assistant with advanced wake word detection
- ✅ Evidence-based mental health responses with latest research
- ✅ Real-time behavior monitoring and task completion scoring
- ✅ Emotion-responsive 3D characters for engaging interactions
- ✅ Comprehensive voice selection with testing capabilities
- ✅ Robust backend with multiple AI model integrations
- ✅ Privacy-focused design with local processing
- ✅ Scalable architecture supporting future enhancements

This documentation serves as both a user guide and technical reference, ensuring that anyone can understand and effectively use the Healix platform, regardless of their technical background.

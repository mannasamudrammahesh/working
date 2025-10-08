# Team Healix - Frontend Documentation

## 🎯 Project Overview
Team Healix is an AI-powered mental health companion web application built with modern React technologies. The frontend provides an intuitive interface for users to interact with AI chatbots, voice assistants, emotion detection systems, and therapeutic games.

## 🏗️ Architecture Overview

### Core Framework
- **Next.js 14** - React framework with App Router
- **React 18** - Component-based UI library
- **TypeScript 5** - Type-safe JavaScript
- **Tailwind CSS 3.3** - Utility-first CSS framework

### Project Structure
```
Healix-main/
├── app/                    # Next.js App Router pages
│   ├── Chat/              # Chat interface pages
│   ├── Contact/           # Contact pages
│   ├── Courses/           # Course/therapy pages
│   ├── Guide-Eval/        # Mental health evaluation
│   ├── Home/              # Homepage
│   ├── Therapy/           # Therapy sessions
│   ├── api/               # API routes
│   ├── insights/          # Analytics pages
│   ├── music/             # Music therapy
│   ├── settings/          # User settings
│   └── voice-demo/        # Voice assistant demos
├── components/            # Reusable React components
├── lib/                   # Utility libraries and services
├── hooks/                 # Custom React hooks
├── contexts/              # React context providers
├── public/                # Static assets
└── styles/                # Global styles
```

## 📚 Core Libraries & Technologies

### UI Framework & Styling
| Library | Version | Purpose |
|---------|---------|---------|
| `next` | ^14.0.3 | React framework with SSR/SSG |
| `react` | ^18.3.1 | Component-based UI library |
| `react-dom` | ^18.3.1 | React DOM renderer |
| `tailwindcss` | ^3.3.0 | Utility-first CSS framework |
| `tailwind-merge` | ^2.1.0 | Merge Tailwind classes |
| `tailwindcss-animate` | ^1.0.7 | Animation utilities |
| `class-variance-authority` | ^0.7.1 | Component variant management |
| `clsx` | ^2.0.0 | Conditional class names |

### UI Components
| Library | Version | Purpose |
|---------|---------|---------|
| `@radix-ui/react-dropdown-menu` | ^2.0.6 | Accessible dropdown menus |
| `@radix-ui/react-label` | ^2.0.2 | Form labels |
| `@radix-ui/react-progress` | ^1.0.3 | Progress bars |
| `@radix-ui/react-radio-group` | ^1.1.3 | Radio button groups |
| `@radix-ui/react-select` | ^2.0.0 | Select dropdowns |
| `@radix-ui/react-slot` | ^1.0.2 | Component composition |
| `@radix-ui/react-tabs` | ^1.1.12 | Tab navigation |
| `@radix-ui/react-textarea` | ^1.0.0 | Text areas |
| `@radix-ui/react-toggle` | ^1.0.3 | Toggle buttons |
| `lucide-react` | ^0.295.0 | Icon library |

### Animation & 3D Graphics
| Library | Version | Purpose |
|---------|---------|---------|
| `framer-motion` | ^11.18.0 | Animation library |
| `three` | ^0.158.0 | 3D graphics library |
| `@react-three/fiber` | ^8.15.0 | React renderer for Three.js |
| `@react-three/drei` | ^9.88.0 | Three.js helpers |
| `@react-three/postprocessing` | ^2.15.0 | Post-processing effects |
| `@react-three/xr` | ^5.7.0 | WebXR support |
| `three-mesh-bvh` | ^0.6.0 | Mesh collision detection |
| `troika-three-text` | ^0.49.0 | 3D text rendering |
| `@theatre/core` | ^0.5.1 | Animation sequencing |
| `@theatre/studio` | ^0.5.1 | Animation editor |
| `react-spring` | ^9.7.3 | Spring animations |
| `gsap` | ^3.12.2 | Professional animations |
| `lamina` | ^1.1.23 | Shader materials |
| `maath` | ^0.10.7 | Math utilities for 3D |

### AI & Machine Learning
| Library | Version | Purpose |
|---------|---------|---------|
| `@google/generative-ai` | ^0.21.0 | Google Gemini AI integration |
| `@mediapipe/tasks-vision` | ^0.10.8 | Computer vision tasks |
| `replicate` | ^0.25.2 | AI model hosting |

### Voice & Audio
| Library | Version | Purpose |
|---------|---------|---------|
| `react-speech-kit` | ^3.0.1 | Browser speech APIs |
| `@google-cloud/text-to-speech` | ^5.8.1 | Google TTS service |

### Game Development
| Library | Version | Purpose |
|---------|---------|---------|
| `phaser` | ^3.70.0 | 2D game framework |
| `@rive-app/react-canvas` | ^3.0.57 | Rive animations |
| `rive-react` | ^4.6.2 | Rive React integration |

### Utilities & Helpers
| Library | Version | Purpose |
|---------|---------|---------|
| `axios` | ^1.8.1 | HTTP client |
| `react-hot-toast` | ^2.4.1 | Toast notifications |
| `react-markdown` | ^9.0.1 | Markdown rendering |
| `react-simple-typewriter` | ^5.0.1 | Typewriter effect |
| `react-spinners` | ^0.13.8 | Loading spinners |
| `react-canvas-confetti` | ^1.4.0 | Confetti animations |
| `recharts` | ^2.8.0 | Data visualization |
| `leva` | ^0.9.35 | GUI controls for development |
| `tunnel-rat` | ^0.1.2 | Component portals |

### Authentication & Backend
| Library | Version | Purpose |
|---------|---------|---------|
| `@clerk/nextjs` | ^4.28.1 | Authentication service |
| `next-auth` | ^4.24.11 | Authentication library |
| `mongoose` | ^8.15.2 | MongoDB ODM |
| `@uploadthing/react` | ^6.13.3 | File upload service |
| `uploadthing` | ^6.13.3 | File upload backend |

### Communication & Email
| Library | Version | Purpose |
|---------|---------|---------|
| `@emailjs/browser` | ^3.11.0 | Email service |
| `emailjs` | ^4.0.3 | Email utilities |
| `resend` | ^2.1.0 | Email API service |

## 🎮 Feature-Specific Libraries

### 1. Chat Interface (`ChatDialo.tsx`)
**Primary Libraries:**
- `@google/generative-ai` - Google Gemini AI integration
- `react-speech-kit` - Voice input/output
- `react-hot-toast` - User notifications
- `framer-motion` - UI animations
- `lucide-react` - Icons

**Features:**
- Real-time AI chat with Google Gemini
- Voice input and speech synthesis
- File upload support
- Conversation history
- Multi-language support

### 2. Voice Assistant (`VoiceAssistantDialo.tsx`, `EnhancedVoiceAssistant.tsx`)
**Primary Libraries:**
- `react-speech-kit` - Browser Speech Recognition/Synthesis APIs
- `@google-cloud/text-to-speech` - Advanced TTS
- `framer-motion` - Voice visualization animations
- `lucide-react` - UI icons

**Features:**
- Multi-language voice recognition (Hindi, Telugu, Tamil, Kannada, Gujarati)
- Intent detection and command processing
- Wake word detection
- Voice synthesis with multiple engines
- Real-time voice visualization

### 3. MindQuest Game (`BossBattleGame.tsx` - renamed to MindQuest)
**Primary Libraries:**
- `three` + `@react-three/fiber` - 3D graphics
- `@react-three/drei` - 3D helpers and controls
- `framer-motion` - Combat animations
- `@mediapipe/tasks-vision` - Webcam behavior detection
- `react-canvas-confetti` - Victory celebrations

**Features:**
- 3D challenge arena with Shadow Fight-style combat
- Mental health task challenges (renamed from boss battles)
- Webcam-based behavior monitoring
- Real-time performance scoring
- Victory animations with dancing animals

### 4. MoodPet Companion (`MoodPetGame.tsx`, `MoodPetCompanion.tsx`)
**Primary Libraries:**
- `three` + `@react-three/fiber` - 3D pet rendering
- `@react-three/drei` - 3D animations and controls
- `@mediapipe/tasks-vision` - Facial emotion detection
- `framer-motion` - Pet animations
- `react-spring` - Smooth transitions

**Features:**
- 3D animated pet characters
- Real-time emotion detection via webcam
- Pet mood system based on user emotions
- Interactive pet care (feeding, playing, comforting)
- Emotional support and companionship

### 5. Emotion Detection (`EmotionDetection.tsx`)
**Primary Libraries:**
- `@mediapipe/tasks-vision` - MediaPipe face detection
- `three` + `@react-three/fiber` - 3D emotion visualization
- `framer-motion` - Smooth UI transitions
- `recharts` - Emotion analytics charts

**Features:**
- Real-time facial emotion recognition
- Emotion confidence scoring
- 3D emotion visualization
- Historical emotion tracking
- Mood analytics and insights

### 6. Gesture Control (`MediaPipeGestures.tsx`, `GestureController.tsx`)
**Primary Libraries:**
- `@mediapipe/tasks-vision` - Hand tracking and gesture recognition
- `three` + `@react-three/drei` - 3D gesture visualization
- `framer-motion` - Gesture feedback animations

**Features:**
- Hand tracking and gesture recognition
- Stress relief through gesture-based interactions
- Real-time hand pose detection
- Interactive gesture commands

### 7. Data Visualization (`DataVisualization.tsx`)
**Primary Libraries:**
- `recharts` - Chart components
- `framer-motion` - Chart animations
- `lucide-react` - Chart icons

**Features:**
- Mental health progress tracking
- Interactive charts and graphs
- Mood trend analysis
- Therapy session analytics

### 8. 3D Battle Arena (`Advanced3DBattleArena.tsx`, `BattleArena.tsx`)
**Primary Libraries:**
- `three` + `@react-three/fiber` - Core 3D rendering
- `@react-three/drei` - 3D helpers (OrbitControls, Text, etc.)
- `@react-three/postprocessing` - Visual effects
- `three-mesh-bvh` - Collision detection
- `gsap` - Advanced animations
- `@theatre/core` - Animation sequencing

**Features:**
- Advanced 3D battle environments
- Real-time combat system
- Particle effects and lighting
- Physics-based interactions
- Cinematic camera movements

## 🎨 Animation Systems

### Framer Motion Animations
Used throughout the application for:
- Page transitions
- Component entrance/exit animations
- Hover effects and micro-interactions
- Loading states
- Modal animations

### Three.js 3D Animations
- Character animations in battle games
- Pet movements and expressions
- Environmental effects (particles, lighting)
- Camera movements and transitions

### GSAP Professional Animations
- Complex timeline animations
- High-performance animations
- Scroll-triggered animations
- Morphing and transformation effects

### Rive Animations
**Note:** While `@rive-app/react-canvas` and `rive-react` are included in dependencies, the panda animation you mentioned is likely implemented using Three.js 3D models in the MoodPet system rather than Rive animations. The MoodPet uses 3D animal characters that respond to emotions.

## 🎵 Audio & Music Integration

### Music Therapy System
- Background music for stress relief
- Binaural beats for relaxation
- Nature sounds and ambient music
- Synchronized with therapy sessions

### Voice Processing
- Real-time speech recognition
- Multi-language TTS synthesis
- Voice command processing
- Audio feedback systems

## 📱 Responsive Design

### Tailwind CSS Configuration
- Mobile-first responsive design
- Dark/light theme support via `next-themes`
- Custom color schemes for mental health themes
- Accessibility-focused design patterns

### Component Architecture
- Reusable UI components in `/components/ui/`
- Consistent design system
- Accessible form controls
- Responsive layouts for all screen sizes

## 🔧 Development Tools

### Build & Development
- **Next.js 14** with App Router
- **TypeScript** for type safety
- **ESLint** for code quality
- **PostCSS** for CSS processing
- **Autoprefixer** for browser compatibility

### Deployment
- **Netlify** deployment configuration
- **Docker** containerization support
- Environment variable management
- Production optimization

## 🚀 Performance Optimizations

### Code Splitting
- Automatic code splitting with Next.js
- Dynamic imports for heavy components
- Lazy loading of 3D models and animations

### Asset Optimization
- Image optimization with Next.js Image component
- 3D model compression and LOD (Level of Detail)
- Audio file compression for voice features

### Caching Strategies
- Static generation for content pages
- API route caching
- Browser caching for assets

## 🔐 Security Features

### Authentication
- Clerk authentication integration
- NextAuth.js for additional auth providers
- Secure session management

### Data Protection
- Environment variable security
- API key protection
- Secure file upload handling

## 🌐 Multi-Language Support

### Internationalization
- Multi-language voice recognition
- Localized UI text (planned)
- Cultural adaptation for mental health content
- Regional therapy approaches

## 📊 Analytics & Monitoring

### User Analytics
- Therapy session tracking
- Mood progression monitoring
- Voice interaction analytics
- Game performance metrics

### Error Handling
- React error boundaries
- Toast notification system
- Graceful fallbacks for AI services

## 🎯 Key Features Summary

1. **AI Chat Interface** - Google Gemini-powered mental health conversations
2. **Multi-Language Voice Assistant** - 6+ language support with advanced TTS
3. **3D MindQuest Game** - Shadow Fight-style combat with mental health challenges (renamed from Boss Battle)
4. **MoodPet Companion** - 3D emotional support animals with real-time emotion detection
5. **Gesture-Based Therapy** - Hand tracking for stress relief interactions
6. **Music Therapy Integration** - Synchronized audio therapy sessions
7. **Progress Tracking** - Comprehensive analytics and mood monitoring
8. **Responsive Design** - Mobile-first, accessible interface

This frontend architecture provides a comprehensive, modern, and therapeutic user experience combining cutting-edge web technologies with mental health best practices.

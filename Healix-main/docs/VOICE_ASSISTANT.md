# Healix Voice Assistant System

A comprehensive voice-controlled system for hands-free interaction with mental health features.

## 🎯 Features

- **Speech Recognition**: Web Speech API with hotword detection ("Hey Healix")
- **Intent Detection**: Keyword-based command mapping with extensible architecture
- **Text-to-Speech**: Voice feedback for all commands
- **Game Control**: Voice commands for Mood Pet and Anxiety Battler games
- **AR Integration**: Voice control for breathing exercises
- **Gesture Support**: MediaPipe integration for hand gesture recognition
- **Navigation**: Voice-controlled page navigation

## 🏗️ Architecture

### Core Components

1. **`useVoiceAssistant` Hook** (`hooks/useVoiceAssistant.ts`)
   - Main voice assistant logic
   - Speech recognition and synthesis
   - Intent detection and command execution
   - Event dispatching for feature integration

2. **`VoiceAssistantWidget`** (`components/VoiceAssistantWidget.tsx`)
   - UI component for voice assistant
   - Compact and full modes
   - Real-time status display
   - Command reference

3. **Feature Controllers**
   - `VoiceGameController`: Game command handling
   - `VoiceARController`: AR breathing control
   - `GestureController`: Hand gesture recognition

## 🎤 Voice Commands

### Navigation Commands
- "Go home" → Navigate to home page
- "Open chatbot" → Navigate to chat page
- "Start therapy" → Navigate to therapy page
- "Get started" → Navigate to guide evaluation

### Game Commands
- "Start Mood Pet" / "Play Mood Pet" → Launch Mood Pet game
- "Start Anxiety Battler" / "Play Anxiety Battler" → Launch Anxiety Battler
- "Attack" → Perform attack action
- "Defend" → Perform defend action
- "Heal" → Perform heal action
- "Special" → Use special power

### AR Breathing Commands
- "Start AR breathing" / "Start breathing exercise" → Begin AR breathing
- "Stop breathing" / "End breathing exercise" → Stop AR breathing
- "AR mirror" / "Breathing mirror" → Alternative phrases

### Assistant Control
- "Hey Healix" / "Hi Healix" / "Hello Healix" → Activate assistant
- "Goodbye" / "Bye" / "Stop" → Deactivate assistant
- "Help" / "What can you do" → Show available commands

## 🎮 Integration Examples

### Game Integration

```typescript
// Listen for voice game commands
useEffect(() => {
  const handleGameCommand = (event: CustomEvent) => {
    const { intent, command } = event.detail;
    
    if (intent === 'start_moodpet') {
      startMoodPetGame();
    } else if (intent === 'start_anxiety_battler') {
      startAnxietyBattlerGame();
    }
  };

  const handleGameAction = (event: CustomEvent) => {
    const { intent } = event.detail;
    
    switch (intent) {
      case 'game_attack':
        game.performAttack();
        break;
      case 'game_defend':
        game.performDefend();
        break;
      case 'game_heal':
        game.performHeal();
        break;
    }
  };

  window.addEventListener('voice-game-command', handleGameCommand);
  window.addEventListener('voice-game-action', handleGameAction);

  return () => {
    window.removeEventListener('voice-game-command', handleGameCommand);
    window.removeEventListener('voice-game-action', handleGameAction);
  };
}, []);
```

### AR Breathing Integration

```typescript
// Listen for AR breathing commands
useEffect(() => {
  const handleARCommand = (event: CustomEvent) => {
    const { intent } = event.detail;
    
    if (intent === 'start_ar_breathing') {
      startARBreathing();
    } else if (intent === 'stop_ar_breathing') {
      stopARBreathing();
    }
  };

  window.addEventListener('voice-ar-command', handleARCommand);

  return () => {
    window.removeEventListener('voice-ar-command', handleARCommand);
  };
}, []);
```

### Chatbot Integration

```typescript
// Listen for chat commands
useEffect(() => {
  const handleChatCommand = (event: CustomEvent) => {
    const { intent, command } = event.detail;
    
    if (intent === 'navigate_chat') {
      openChatbot();
    }
  };

  window.addEventListener('voice-chat-command', handleChatCommand);

  return () => {
    window.removeEventListener('voice-chat-command', handleChatCommand);
  };
}, []);
```

## 🤚 Gesture Support

### Gesture Mapping
- ✊ **Fist** → Attack action
- ✋ **Open Palm** → Defend action  
- ✌️ **Two Fingers** → Special power
- 👆 **Point** → Select action

### MediaPipe Integration

```typescript
// Install MediaPipe Hands
npm install @mediapipe/hands

// Example integration
import { Hands } from '@mediapipe/hands';

const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5
});

hands.onResults((results) => {
  if (results.multiHandLandmarks.length > 0) {
    const landmarks = results.multiHandLandmarks[0];
    const gesture = detectGesture(landmarks);
    if (gesture) {
      onGesture(gesture);
    }
  }
});
```

## 🔧 Configuration

### Voice Assistant Config

```typescript
const config: VoiceAssistantConfig = {
  hotword: 'healix',           // Activation word
  continuous: true,            // Continuous listening
  language: 'en-US',          // Speech recognition language
  confidence: 0.7,            // Minimum confidence threshold
  enableTTS: true,            // Enable text-to-speech
  enableGestures: false       // Enable gesture recognition
};
```

### Browser Compatibility

- **Chrome**: Full support
- **Edge**: Full support  
- **Safari**: Full support
- **Firefox**: Limited support (no continuous listening)

## 🚀 Future Enhancements

### Whisper Integration

```typescript
// OpenAI Whisper API integration
const transcribeWithWhisper = async (audioBlob: Blob) => {
  const formData = new FormData();
  formData.append('file', audioBlob);
  formData.append('model', 'whisper-1');
  
  const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: formData
  });
  
  return response.json();
};
```

### Coqui TTS Integration

```typescript
// Coqui TTS for realistic voices
import { TTS } from '@coqui-ai/TTS';

const tts = new TTS({
  model_name: 'tts_models/en/ljspeech/tacotron2-DDC',
  progress_bar: false
});

const speakWithCoqui = async (text: string) => {
  const audio = await tts.tts(text);
  const audioBlob = new Blob([audio], { type: 'audio/wav' });
  const audioUrl = URL.createObjectURL(audioBlob);
  
  const audioElement = new Audio(audioUrl);
  audioElement.play();
};
```

### Hugging Face Intent Classification

```typescript
// Zero-shot intent classification
import { pipeline } from '@huggingface/transformers';

const classifier = await pipeline('zero-shot-classification', 
  'facebook/bart-large-mnli'
);

const classifyIntent = async (text: string) => {
  const intents = [
    'navigate to home page',
    'start a game',
    'begin breathing exercise',
    'open chatbot',
    'attack in game',
    'defend in game'
  ];
  
  const result = await classifier(text, intents);
  return {
    intent: result.labels[0],
    confidence: result.scores[0]
  };
};
```

## 🧪 Testing

### Test Phrases

```typescript
const testPhrases = [
  // Navigation
  'Hey Healix, go home',
  'Open chatbot',
  'Start therapy',
  'Show insights',
  
  // Games
  'Start Mood Pet',
  'Play Anxiety Battler',
  'Attack',
  'Defend',
  'Heal',
  'Special power',
  
  // AR Breathing
  'Start AR breathing',
  'Begin breathing exercise',
  'Stop breathing',
  
  // Assistant Control
  'Help',
  'What can you do',
  'Goodbye'
];
```

### Performance Metrics

- **Latency**: < 2 seconds from speech to action
- **Accuracy**: > 90% command recognition
- **Response Time**: < 500ms for TTS feedback
- **Memory Usage**: < 50MB for voice processing

## 📱 Mobile Support

### PWA Integration

```typescript
// Service worker for offline voice processing
self.addEventListener('message', (event) => {
  if (event.data.type === 'VOICE_PROCESSING') {
    // Process voice commands offline
    processVoiceCommand(event.data.audio);
  }
});
```

### Touch Gestures

```typescript
// Touch-based gesture recognition
const handleTouch = (event: TouchEvent) => {
  const touch = event.touches[0];
  const gesture = detectTouchGesture(touch);
  
  if (gesture) {
    onGesture(gesture);
  }
};
```

## 🔒 Privacy & Security

- **Local Processing**: Voice data processed locally when possible
- **No Storage**: Voice recordings not stored permanently
- **Permission Requests**: Clear permission requests for microphone access
- **Secure APIs**: Encrypted communication with external services

## 📊 Analytics

```typescript
// Voice command analytics
const trackVoiceCommand = (command: VoiceCommand) => {
  analytics.track('voice_command', {
    intent: command.intent,
    confidence: command.confidence,
    timestamp: Date.now(),
    user_id: getCurrentUserId()
  });
};
```

## 🐛 Troubleshooting

### Common Issues

1. **Microphone Not Working**
   - Check browser permissions
   - Ensure HTTPS connection
   - Test with different browsers

2. **Commands Not Recognized**
   - Speak clearly and slowly
   - Check language settings
   - Verify hotword activation

3. **TTS Not Working**
   - Check browser TTS support
   - Verify audio permissions
   - Test with different voices

### Debug Mode

```typescript
// Enable debug logging
const voiceAssistant = useVoiceAssistant({
  debug: true,
  logLevel: 'verbose'
});
```

## 📚 Resources

- [Web Speech API Documentation](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [MediaPipe Hands](https://google.github.io/mediapipe/solutions/hands.html)
- [OpenAI Whisper](https://openai.com/research/whisper)
- [Coqui TTS](https://coqui.ai/)
- [Hugging Face Transformers](https://huggingface.co/transformers/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add voice commands to `IntentDetector`
4. Test with multiple browsers
5. Submit a pull request

## 📄 License

This voice assistant system is part of the Healix project and follows the same licensing terms.

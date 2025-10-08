# 🎵 Audio Setup Example - Quick Start Guide

## 📁 Step 1: Create Directory Structure

Create these folders in your project:

```
public/
└── audio/
    └── therapy/
        ├── meditation/
        ├── nature/
        ├── ambient/
        ├── classical/
        ├── binaural/
        ├── focus/
        └── sleep/
```

## 🎶 Step 2: Add Your Audio Files

### **Example File Structure:**
```
public/audio/therapy/
├── meditation/
│   ├── deep-breathing.mp3
│   ├── mindfulness-session.mp3
│   └── body-scan-meditation.mp3
├── nature/
│   ├── rain-sounds.mp3
│   ├── ocean-waves.mp3
│   └── forest-ambience.mp3
├── ambient/
│   ├── healing-tones.mp3
│   └── chakra-sounds.mp3
├── classical/
│   ├── bach-air.mp3
│   └── debussy-clair.mp3
├── binaural/
│   ├── alpha-waves.mp3
│   └── theta-meditation.mp3
├── focus/
│   └── concentration-boost.mp3
└── sleep/
    └── deep-sleep.mp3
```

## 🔧 Step 3: Update Track Configuration

Edit `app/music/page.tsx` and replace the `stressReliefTracks` array with your files:

```typescript
const stressReliefTracks: Track[] = [
  {
    id: '1',
    title: 'Deep Breathing Meditation',
    artist: 'Your Artist Name',
    duration: '10:00',
    url: '/audio/therapy/meditation/deep-breathing.mp3', // ← Your file path
    category: 'meditation',
    description: 'Guided deep breathing exercise for anxiety relief',
    benefits: ['Reduces cortisol levels', 'Improves focus', 'Promotes relaxation']
  },
  {
    id: '2',
    title: 'Peaceful Rain',
    artist: 'Nature Sounds',
    duration: '15:00',
    url: '/audio/therapy/nature/rain-sounds.mp3', // ← Your file path
    category: 'nature',
    description: 'Gentle rainfall sounds to calm your mind',
    benefits: ['Lowers blood pressure', 'Enhances sleep quality', 'Reduces stress']
  },
  // Add more tracks following this pattern...
];
```

## 🎯 Step 4: Test Voice Commands

After adding your files, users can say:

### **Basic Commands:**
- **"Hey Healix, play music"** → Plays random therapeutic music
- **"Hey Healix, play peaceful music"** → Plays meditation/nature sounds
- **"Hey Healix, play nature sounds"** → Plays nature category
- **"Hey Healix, pause music"** → Pauses current track

### **Specific Requests:**
- **"Hey Healix, I'm stressed"** → Plays stress-relief music + guidance
- **"Hey Healix, help me sleep"** → Plays sleep music
- **"Hey Healix, I need to focus"** → Plays focus/binaural beats

## 📝 Step 5: Quick File Format Guide

### **Recommended Audio Formats:**
- **MP3**: Best compatibility (128-192 kbps recommended)
- **Duration**: 5-30 minutes per track
- **File Size**: 5-50 MB per track

### **Audio Quality Settings:**
```
Sample Rate: 44.1 kHz
Bit Rate: 128-192 kbps (MP3)
Channels: Stereo or Mono
```

## 🚀 Step 6: Test Your Setup

1. **Add your audio files** to the appropriate folders
2. **Update the track configuration** with your file paths
3. **Start the development server**: `npm run dev`
4. **Go to** `/music` page
5. **Test voice commands** by clicking the microphone button

## 💡 Pro Tips

### **Free Audio Resources:**
- **Freesound.org** - Free sound effects and music
- **Zapsplat** - Professional audio library
- **YouTube Audio Library** - Royalty-free music
- **Incompetech** - Creative Commons music

### **Audio Editing Tools:**
- **Audacity** (Free) - Basic editing and format conversion
- **GarageBand** (Mac) - Music creation and editing
- **Reaper** (Paid) - Professional audio editing

### **File Naming Convention:**
```
meditation/
├── 01-breathing-exercise-10min.mp3
├── 02-body-scan-meditation-15min.mp3
└── 03-mindfulness-session-20min.mp3
```

## 🔧 Troubleshooting

### **Audio Not Playing?**
1. Check file paths are correct
2. Ensure files are in `public/audio/therapy/` folder
3. Verify audio format is supported (MP3, WAV, OGG)
4. Check browser console for errors

### **Voice Commands Not Working?**
1. Enable microphone permissions
2. Click the microphone button to activate
3. Say "Hey Healix" first to wake up the assistant
4. Speak clearly and wait for response

### **Large File Sizes?**
1. Compress audio files to 128-192 kbps
2. Consider shorter track durations (10-15 minutes)
3. Use MP3 format for better compression

## 🎵 Example Voice Interaction

```
User: "Hey Healix"
Healix: "Hello! I'm here to help. What would you like to do?"

User: "I'm feeling stressed, can you play some music?"
Healix: "Playing peaceful music to help you relax. Take deep breaths and let the music soothe you."
[Starts playing meditation/nature sounds]

User: "Can you make it quieter?"
Healix: "Volume decreased to a more gentle level."

User: "Thank you"
Healix: "You're welcome! I'm here whenever you need support."
```

This setup provides a complete music therapy system with voice control integration!

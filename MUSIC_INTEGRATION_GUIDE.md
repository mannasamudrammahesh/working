# 🎵 Music Therapy Integration Guide

## 📁 Audio File Format & Organization

### **Recommended Audio Formats**
```
Supported Formats:
├── MP3 (Recommended) - Universal compatibility, good compression
├── WAV - High quality, larger file size
├── OGG - Open source, good compression
├── M4A - Apple format, good quality
└── FLAC - Lossless, very large files
```

### **File Organization Structure**
```
public/
└── audio/
    └── therapy/
        ├── meditation/
        │   ├── deep-breathing.mp3
        │   ├── mindfulness-session.mp3
        │   └── body-scan.mp3
        ├── nature/
        │   ├── rain-sounds.mp3
        │   ├── ocean-waves.mp3
        │   └── forest-ambience.mp3
        ├── ambient/
        │   ├── healing-tones.mp3
        │   ├── chakra-sounds.mp3
        │   └── white-noise.mp3
        ├── classical/
        │   ├── bach-air.mp3
        │   ├── debussy-clair.mp3
        │   └── mozart-sonata.mp3
        └── binaural/
            ├── alpha-waves.mp3
            ├── theta-meditation.mp3
            └── delta-sleep.mp3
```

## 🎯 Integration Steps

### **Step 1: Add Your Audio Files**

1. **Create the directory structure:**
```bash
mkdir -p public/audio/therapy/{meditation,nature,ambient,classical,binaural}
```

2. **Add your audio files** to the appropriate category folders

3. **Update the track configuration** in `app/music/page.tsx`:

```typescript
// Enhanced stress relief tracks with your audio files
const stressReliefTracks: Track[] = [
  {
    id: '1',
    title: 'Deep Breathing Meditation',
    artist: 'Healix Therapy',
    duration: '10:00',
    url: '/audio/therapy/meditation/deep-breathing.mp3', // Your file path
    category: 'meditation',
    description: 'Guided deep breathing exercise for anxiety relief',
    benefits: ['Reduces cortisol levels', 'Improves focus', 'Promotes relaxation']
  },
  {
    id: '2',
    title: 'Peaceful Rain',
    artist: 'Nature Sounds',
    duration: '15:00',
    url: '/audio/therapy/nature/rain-sounds.mp3', // Your file path
    category: 'nature',
    description: 'Gentle rainfall sounds to calm your mind',
    benefits: ['Lowers blood pressure', 'Enhances sleep quality', 'Reduces stress']
  },
  {
    id: '3',
    title: 'Healing Frequencies',
    artist: 'Therapeutic Sounds',
    duration: '20:00',
    url: '/audio/therapy/ambient/healing-tones.mp3', // Your file path
    category: 'ambient',
    description: 'Soothing ambient tones for deep healing',
    benefits: ['Promotes deep relaxation', 'Supports emotional healing', 'Reduces tension']
  },
  {
    id: '4',
    title: 'Bach Air on G String',
    artist: 'Classical Therapy',
    duration: '6:00',
    url: '/audio/therapy/classical/bach-air.mp3', // Your file path
    category: 'classical',
    description: 'Calming classical piece for stress relief',
    benefits: ['Enhances cognitive function', 'Reduces stress', 'Improves mood']
  },
  {
    id: '5',
    title: 'Alpha Wave Meditation',
    artist: 'Brainwave Therapy',
    duration: '30:00',
    url: '/audio/therapy/binaural/alpha-waves.mp3', // Your file path
    category: 'binaural',
    description: 'Alpha wave frequencies for relaxed awareness',
    benefits: ['Synchronizes brainwaves', 'Enhances creativity', 'Promotes calm alertness']
  }
  // Add more tracks as needed...
];
```

### **Step 2: Enhanced Voice Assistant Integration**

Create an enhanced music service for voice commands:

```typescript
// lib/musicService.ts
export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  duration: string;
  url: string;
  category: 'meditation' | 'nature' | 'ambient' | 'classical' | 'binaural';
  description: string;
  benefits: string[];
  keywords: string[]; // For voice recognition
}

export class MusicService {
  private static instance: MusicService;
  private audioElement: HTMLAudioElement | null = null;
  private currentTrack: MusicTrack | null = null;
  private isPlaying: boolean = false;
  private volume: number = 0.7;

  static getInstance(): MusicService {
    if (!MusicService.instance) {
      MusicService.instance = new MusicService();
    }
    return MusicService.instance;
  }

  // Voice command handlers
  async playByKeyword(keyword: string): Promise<boolean> {
    const track = this.findTrackByKeyword(keyword);
    if (track) {
      await this.playTrack(track);
      return true;
    }
    return false;
  }

  async playByCategory(category: string): Promise<boolean> {
    const tracks = this.getTracksByCategory(category);
    if (tracks.length > 0) {
      const randomTrack = tracks[Math.floor(Math.random() * tracks.length)];
      await this.playTrack(randomTrack);
      return true;
    }
    return false;
  }

  private findTrackByKeyword(keyword: string): MusicTrack | null {
    const normalizedKeyword = keyword.toLowerCase();
    return musicTracks.find(track => 
      track.keywords.some(k => k.toLowerCase().includes(normalizedKeyword)) ||
      track.title.toLowerCase().includes(normalizedKeyword) ||
      track.category.toLowerCase().includes(normalizedKeyword)
    ) || null;
  }

  private getTracksByCategory(category: string): MusicTrack[] {
    return musicTracks.filter(track => 
      track.category.toLowerCase() === category.toLowerCase()
    );
  }

  async playTrack(track: MusicTrack): Promise<void> {
    try {
      if (this.audioElement) {
        this.audioElement.pause();
      }

      this.audioElement = new Audio(track.url);
      this.audioElement.volume = this.volume;
      this.currentTrack = track;
      
      await this.audioElement.play();
      this.isPlaying = true;
      
      // Auto-play next track when current ends
      this.audioElement.onended = () => {
        this.isPlaying = false;
      };
    } catch (error) {
      console.error('Error playing track:', error);
      throw error;
    }
  }

  pause(): void {
    if (this.audioElement && this.isPlaying) {
      this.audioElement.pause();
      this.isPlaying = false;
    }
  }

  resume(): void {
    if (this.audioElement && !this.isPlaying) {
      this.audioElement.play();
      this.isPlaying = true;
    }
  }

  stop(): void {
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.currentTime = 0;
      this.isPlaying = false;
    }
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.audioElement) {
      this.audioElement.volume = this.volume;
    }
  }

  getCurrentTrack(): MusicTrack | null {
    return this.currentTrack;
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

// Enhanced track database with keywords for voice recognition
export const musicTracks: MusicTrack[] = [
  {
    id: '1',
    title: 'Deep Breathing Meditation',
    artist: 'Healix Therapy',
    duration: '10:00',
    url: '/audio/therapy/meditation/deep-breathing.mp3',
    category: 'meditation',
    description: 'Guided deep breathing exercise for anxiety relief',
    benefits: ['Reduces cortisol levels', 'Improves focus', 'Promotes relaxation'],
    keywords: ['breathing', 'meditation', 'calm', 'relax', 'anxiety', 'peaceful']
  },
  {
    id: '2',
    title: 'Peaceful Rain',
    artist: 'Nature Sounds',
    duration: '15:00',
    url: '/audio/therapy/nature/rain-sounds.mp3',
    category: 'nature',
    description: 'Gentle rainfall sounds to calm your mind',
    benefits: ['Lowers blood pressure', 'Enhances sleep quality', 'Reduces stress'],
    keywords: ['rain', 'nature', 'peaceful', 'sleep', 'calm', 'water']
  },
  {
    id: '3',
    title: 'Healing Frequencies',
    artist: 'Therapeutic Sounds',
    duration: '20:00',
    url: '/audio/therapy/ambient/healing-tones.mp3',
    category: 'ambient',
    description: 'Soothing ambient tones for deep healing',
    benefits: ['Promotes deep relaxation', 'Supports emotional healing', 'Reduces tension'],
    keywords: ['healing', 'ambient', 'frequencies', 'soothing', 'therapeutic']
  },
  {
    id: '4',
    title: 'Bach Air on G String',
    artist: 'Classical Therapy',
    duration: '6:00',
    url: '/audio/therapy/classical/bach-air.mp3',
    category: 'classical',
    description: 'Calming classical piece for stress relief',
    benefits: ['Enhances cognitive function', 'Reduces stress', 'Improves mood'],
    keywords: ['classical', 'bach', 'elegant', 'sophisticated', 'calming']
  },
  {
    id: '5',
    title: 'Alpha Wave Meditation',
    artist: 'Brainwave Therapy',
    duration: '30:00',
    url: '/audio/therapy/binaural/alpha-waves.mp3',
    category: 'binaural',
    description: 'Alpha wave frequencies for relaxed awareness',
    benefits: ['Synchronizes brainwaves', 'Enhances creativity', 'Promotes calm alertness'],
    keywords: ['alpha', 'waves', 'binaural', 'brainwave', 'focus', 'creativity']
  }
];
```

### **Step 3: Voice Assistant Command Integration**

Update the voice assistant to handle music commands:

```typescript
// hooks/useVoiceAssistant.ts - Add music command handling
import { MusicService } from '@/lib/musicService';

const musicService = MusicService.getInstance();

// Enhanced voice command processing
const processVoiceCommand = async (transcript: string): Promise<string> => {
  const command = transcript.toLowerCase().trim();
  
  // Music-related commands
  if (command.includes('play') && (command.includes('music') || command.includes('song'))) {
    
    // Specific music requests
    if (command.includes('peaceful') || command.includes('calm') || command.includes('relax')) {
      const success = await musicService.playByKeyword('peaceful');
      return success ? 
        "Playing peaceful music to help you relax. Let the soothing sounds calm your mind." :
        "I couldn't find peaceful music right now. Please try again.";
    }
    
    if (command.includes('meditation') || command.includes('meditate')) {
      const success = await musicService.playByCategory('meditation');
      return success ? 
        "Starting a meditation session with calming music. Take deep breaths and focus on the present moment." :
        "Meditation music is not available right now.";
    }
    
    if (command.includes('nature') || command.includes('rain') || command.includes('ocean')) {
      const success = await musicService.playByCategory('nature');
      return success ? 
        "Playing nature sounds to connect you with the calming power of the natural world." :
        "Nature sounds are not available at the moment.";
    }
    
    if (command.includes('classical')) {
      const success = await musicService.playByCategory('classical');
      return success ? 
        "Playing classical music known for its therapeutic and calming effects." :
        "Classical music is not available right now.";
    }
    
    if (command.includes('sleep') || command.includes('bedtime')) {
      const success = await musicService.playByKeyword('sleep');
      return success ? 
        "Playing sleep-inducing music. This will help prepare your mind and body for restful sleep." :
        "Sleep music is not available at the moment.";
    }
    
    // General music request
    const success = await musicService.playByCategory('meditation');
    return success ? 
      "Playing therapeutic music to support your mental wellness journey." :
      "Music is not available right now. Please try again later.";
  }
  
  // Music control commands
  if (command.includes('pause') || command.includes('stop')) {
    musicService.pause();
    return "Music paused. Take a moment to notice how you're feeling right now.";
  }
  
  if (command.includes('resume') || command.includes('continue')) {
    musicService.resume();
    return "Resuming your therapeutic music session.";
  }
  
  if (command.includes('volume up') || command.includes('louder')) {
    const currentVolume = musicService.getVolume();
    musicService.setVolume(Math.min(1, currentVolume + 0.2));
    return "Volume increased. Make sure it's comfortable for your ears.";
  }
  
  if (command.includes('volume down') || command.includes('quieter')) {
    const currentVolume = musicService.getVolume();
    musicService.setVolume(Math.max(0, currentVolume - 0.2));
    return "Volume decreased to a more gentle level.";
  }
  
  // Continue with other voice commands...
  return "I'm here to help with your mental wellness. You can ask me to play music, start meditation, or provide support.";
};
```

### **Step 4: Voice Command Examples**

Users can say any of these commands after activating the voice assistant:

#### **Music Playback Commands**
- **"Hey Healix, play peaceful music"** → Plays calming/peaceful tracks
- **"Hey Healix, play meditation music"** → Plays meditation category
- **"Hey Healix, play nature sounds"** → Plays nature category
- **"Hey Healix, play classical music"** → Plays classical category
- **"Hey Healix, play sleep music"** → Plays sleep-inducing tracks
- **"Hey Healix, play a song"** → Plays random therapeutic music

#### **Music Control Commands**
- **"Hey Healix, pause the music"** → Pauses current track
- **"Hey Healix, stop"** → Stops music completely
- **"Hey Healix, resume"** → Resumes paused music
- **"Hey Healix, volume up"** → Increases volume
- **"Hey Healix, volume down"** → Decreases volume

#### **Specific Requests**
- **"Hey Healix, I need to relax"** → Plays relaxation music + provides guidance
- **"Hey Healix, help me sleep"** → Plays sleep music + sleep tips
- **"Hey Healix, I'm stressed"** → Plays stress-relief music + coping strategies

## 🔧 Technical Implementation

### **File Size Optimization**
```typescript
// Compress audio files before adding
// Recommended settings:
// MP3: 128-192 kbps, 44.1 kHz
// Duration: 5-30 minutes per track
// File size: 5-50 MB per track
```

### **Loading Performance**
```typescript
// Preload critical tracks
const preloadTracks = ['meditation/deep-breathing.mp3', 'nature/rain-sounds.mp3'];

useEffect(() => {
  preloadTracks.forEach(track => {
    const audio = new Audio(`/audio/therapy/${track}`);
    audio.preload = 'metadata';
  });
}, []);
```

### **Error Handling**
```typescript
// Fallback for failed audio loads
const handleAudioError = (track: MusicTrack) => {
  console.warn(`Failed to load: ${track.url}`);
  // Try next track in category or show user-friendly message
  const fallbackTrack = findFallbackTrack(track.category);
  if (fallbackTrack) {
    playTrack(fallbackTrack);
  }
};
```

## 🎵 Adding New Music Categories

To add new categories (e.g., 'focus', 'energy', 'spiritual'):

1. **Update the Track interface:**
```typescript
category: 'meditation' | 'nature' | 'ambient' | 'classical' | 'binaural' | 'focus' | 'energy' | 'spiritual';
```

2. **Add category folder:**
```bash
mkdir public/audio/therapy/focus
```

3. **Update voice commands:**
```typescript
if (command.includes('focus') || command.includes('concentration')) {
  const success = await musicService.playByCategory('focus');
  return success ? "Playing focus-enhancing music to boost your concentration." : "Focus music not available.";
}
```

## 📱 Mobile Considerations

- **Auto-play policies**: Some browsers require user interaction before playing audio
- **Background playback**: Implement service workers for continued playback
- **Battery optimization**: Pause music when app goes to background

## 🔒 Legal Considerations

- **Copyright**: Ensure you have rights to use all audio files
- **Attribution**: Credit original creators if required
- **Licensing**: Consider royalty-free music libraries:
  - Freesound.org
  - Zapsplat
  - Adobe Stock Audio
  - Epidemic Sound

## 🚀 Deployment Notes

1. **File hosting**: Consider CDN for large audio files
2. **Compression**: Use audio compression for web delivery
3. **Caching**: Implement proper cache headers for audio files
4. **Progressive loading**: Load tracks on-demand rather than all at once

This integration provides a seamless music therapy experience with comprehensive voice control, making mental health support more accessible and engaging for users.

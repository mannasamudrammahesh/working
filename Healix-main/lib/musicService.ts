"use client";

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  duration: string;
  url: string;
  category: 'meditation' | 'nature' | 'ambient' | 'classical' | 'binaural' | 'focus' | 'energy' | 'sleep';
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
  private onTrackChangeCallback?: (track: MusicTrack | null) => void;
  private onPlayStateChangeCallback?: (isPlaying: boolean) => void;

  static getInstance(): MusicService {
    if (!MusicService.instance) {
      MusicService.instance = new MusicService();
    }
    return MusicService.instance;
  }

  // Event listeners for UI updates
  onTrackChange(callback: (track: MusicTrack | null) => void): void {
    this.onTrackChangeCallback = callback;
  }

  onPlayStateChange(callback: (isPlaying: boolean) => void): void {
    this.onPlayStateChangeCallback = callback;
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

  async playRandomTherapeutic(): Promise<boolean> {
    const therapeuticTracks = musicTracks.filter(track => 
      ['meditation', 'nature', 'ambient'].includes(track.category)
    );
    if (therapeuticTracks.length > 0) {
      const randomTrack = therapeuticTracks[Math.floor(Math.random() * therapeuticTracks.length)];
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
        this.audioElement.removeEventListener('ended', this.handleTrackEnd);
      }

      this.audioElement = new Audio(track.url);
      this.audioElement.volume = this.volume;
      this.currentTrack = track;
      
      // Add event listeners
      this.audioElement.addEventListener('ended', this.handleTrackEnd);
      this.audioElement.addEventListener('error', this.handleAudioError);
      
      await this.audioElement.play();
      this.isPlaying = true;
      
      // Notify listeners
      this.onTrackChangeCallback?.(track);
      this.onPlayStateChangeCallback?.(true);
      
    } catch (error) {
      console.error('Error playing track:', error);
      this.isPlaying = false;
      this.onPlayStateChangeCallback?.(false);
      throw error;
    }
  }

  private handleTrackEnd = (): void => {
    this.isPlaying = false;
    this.onPlayStateChangeCallback?.(false);
  };

  private handleAudioError = (error: Event): void => {
    console.error('Audio playback error:', error);
    this.isPlaying = false;
    this.onPlayStateChangeCallback?.(false);
  };

  pause(): void {
    if (this.audioElement && this.isPlaying) {
      this.audioElement.pause();
      this.isPlaying = false;
      this.onPlayStateChangeCallback?.(false);
    }
  }

  resume(): void {
    if (this.audioElement && !this.isPlaying) {
      this.audioElement.play().then(() => {
        this.isPlaying = true;
        this.onPlayStateChangeCallback?.(true);
      }).catch(error => {
        console.error('Error resuming audio:', error);
      });
    }
  }

  stop(): void {
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.currentTime = 0;
      this.isPlaying = false;
      this.onPlayStateChangeCallback?.(false);
    }
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.audioElement) {
      this.audioElement.volume = this.volume;
    }
  }

  getVolume(): number {
    return this.volume;
  }

  getCurrentTrack(): MusicTrack | null {
    return this.currentTrack;
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  // Get current playback position
  getCurrentTime(): number {
    return this.audioElement?.currentTime || 0;
  }

  getDuration(): number {
    return this.audioElement?.duration || 0;
  }

  // Seek to specific time
  seekTo(time: number): void {
    if (this.audioElement) {
      this.audioElement.currentTime = time;
    }
  }

  // Get tracks by mood/intent
  getTracksByMood(mood: string): MusicTrack[] {
    const moodMap: Record<string, string[]> = {
      'stressed': ['meditation', 'nature', 'ambient'],
      'anxious': ['meditation', 'nature'],
      'sad': ['classical', 'ambient'],
      'tired': ['sleep', 'ambient'],
      'unfocused': ['focus', 'binaural'],
      'energetic': ['energy', 'classical']
    };

    const categories = moodMap[mood.toLowerCase()] || ['meditation'];
    return musicTracks.filter(track => categories.includes(track.category));
  }
}

// Enhanced track database with comprehensive keywords for voice recognition
export const musicTracks: MusicTrack[] = [
  {
    id: '1',
    title: 'Healix Meditation',
    artist: 'Healix Therapy',
    duration: '10:00',
    url: '/audio/therapy/meditation/healix.mp3',
    category: 'meditation',
    description: 'Custom Healix meditation track for deep relaxation and mental wellness',
    benefits: ['Reduces stress and anxiety', 'Promotes deep relaxation', 'Enhances mindfulness', 'Improves mental clarity'],
    keywords: ['healix', 'meditation', 'peaceful', 'calm', 'relax', 'song', 'music', 'therapy', 'wellness', 'mindfulness', 'zen', 'tranquil']
  },
  {
    id: '2',
    title: 'Deep Breathing Meditation',
    artist: 'Healix Therapy',
    duration: '10:00',
    url: '/audio/therapy/meditation/deep-breathing.mp3',
    category: 'meditation',
    description: 'Guided deep breathing exercise for anxiety relief',
    benefits: ['Reduces cortisol levels', 'Improves focus', 'Promotes relaxation'],
    keywords: ['breathing', 'meditation', 'calm', 'relax', 'anxiety', 'peaceful', 'mindfulness', 'zen']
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
    keywords: ['rain', 'nature', 'peaceful', 'sleep', 'calm', 'water', 'storm', 'weather']
  },
  {
    id: '3',
    title: 'Ocean Waves',
    artist: 'Nature Sounds',
    duration: '20:00',
    url: '/audio/therapy/nature/ocean-waves.mp3',
    category: 'nature',
    description: 'Rhythmic ocean waves for deep relaxation',
    benefits: ['Promotes deep sleep', 'Reduces anxiety', 'Calms nervous system'],
    keywords: ['ocean', 'waves', 'sea', 'beach', 'water', 'nature', 'peaceful', 'calming']
  },
  {
    id: '4',
    title: 'Forest Meditation',
    artist: 'Nature Sounds',
    duration: '18:00',
    url: '/audio/therapy/nature/forest-ambience.mp3',
    category: 'nature',
    description: 'Immersive forest sounds with bird songs',
    benefits: ['Connects with nature', 'Reduces stress', 'Improves mood'],
    keywords: ['forest', 'birds', 'trees', 'nature', 'woodland', 'peaceful', 'natural']
  },
  {
    id: '5',
    title: 'Healing Frequencies',
    artist: 'Therapeutic Sounds',
    duration: '25:00',
    url: '/audio/therapy/ambient/healing-tones.mp3',
    category: 'ambient',
    description: 'Soothing ambient tones for deep healing',
    benefits: ['Promotes deep relaxation', 'Supports emotional healing', 'Reduces tension'],
    keywords: ['healing', 'ambient', 'frequencies', 'soothing', 'therapeutic', 'tones', 'chakra']
  },
  {
    id: '6',
    title: 'Chakra Balancing',
    artist: 'Spiritual Sounds',
    duration: '30:00',
    url: '/audio/therapy/ambient/chakra-sounds.mp3',
    category: 'ambient',
    description: 'Frequencies designed to balance your chakras',
    benefits: ['Balances energy centers', 'Promotes spiritual wellness', 'Enhances meditation'],
    keywords: ['chakra', 'spiritual', 'energy', 'balance', 'healing', 'meditation', 'frequencies']
  },
  {
    id: '7',
    title: 'Bach Air on G String',
    artist: 'Classical Therapy',
    duration: '6:00',
    url: '/audio/therapy/classical/bach-air.mp3',
    category: 'classical',
    description: 'Calming classical piece for stress relief',
    benefits: ['Enhances cognitive function', 'Reduces stress', 'Improves mood'],
    keywords: ['classical', 'bach', 'elegant', 'sophisticated', 'calming', 'piano', 'orchestra']
  },
  {
    id: '8',
    title: 'Debussy Clair de Lune',
    artist: 'Classical Therapy',
    duration: '5:30',
    url: '/audio/therapy/classical/debussy-clair.mp3',
    category: 'classical',
    description: 'Gentle piano piece for evening relaxation',
    benefits: ['Promotes evening calm', 'Reduces anxiety', 'Enhances creativity'],
    keywords: ['classical', 'debussy', 'piano', 'gentle', 'evening', 'moonlight', 'peaceful']
  },
  {
    id: '9',
    title: 'Alpha Wave Meditation',
    artist: 'Brainwave Therapy',
    duration: '30:00',
    url: '/audio/therapy/binaural/alpha-waves.mp3',
    category: 'binaural',
    description: 'Alpha wave frequencies for relaxed awareness',
    benefits: ['Synchronizes brainwaves', 'Enhances creativity', 'Promotes calm alertness'],
    keywords: ['alpha', 'waves', 'binaural', 'brainwave', 'focus', 'creativity', 'meditation']
  },
  {
    id: '10',
    title: 'Theta Deep Meditation',
    artist: 'Brainwave Therapy',
    duration: '45:00',
    url: '/audio/therapy/binaural/theta-meditation.mp3',
    category: 'binaural',
    description: 'Theta frequencies for deep meditative states',
    benefits: ['Induces deep meditation', 'Enhances intuition', 'Promotes healing'],
    keywords: ['theta', 'deep', 'meditation', 'binaural', 'healing', 'intuition', 'spiritual']
  },
  {
    id: '11',
    title: 'Focus Enhancement',
    artist: 'Productivity Sounds',
    duration: '60:00',
    url: '/audio/therapy/focus/concentration-boost.mp3',
    category: 'focus',
    description: 'Specially designed sounds to enhance concentration',
    benefits: ['Improves focus', 'Boosts productivity', 'Reduces distractions'],
    keywords: ['focus', 'concentration', 'productivity', 'work', 'study', 'attention', 'clarity']
  },
  {
    id: '12',
    title: 'Sleep Induction',
    artist: 'Sleep Therapy',
    duration: '8:00:00',
    url: '/audio/therapy/sleep/deep-sleep.mp3',
    category: 'sleep',
    description: 'Long-form audio designed to promote deep sleep',
    benefits: ['Promotes deep sleep', 'Reduces insomnia', 'Improves sleep quality'],
    keywords: ['sleep', 'bedtime', 'insomnia', 'rest', 'night', 'dreams', 'peaceful', 'tired']
  }
];

// Utility functions for voice assistant integration
export const getMusicRecommendation = (userInput: string): MusicTrack | null => {
  const input = userInput.toLowerCase();
  
  // Prioritize Healix meditation for peaceful/song requests
  if (input.includes('peaceful') || input.includes('song') || input.includes('calm') || input.includes('relax')) {
    const healixTrack = musicTracks.find(t => t.title === 'Healix Meditation');
    if (healixTrack) return healixTrack;
  }
  
  // Mood-based recommendations
  if (input.includes('stressed') || input.includes('stress')) {
    // First try Healix meditation, then other stress tracks
    const healixTrack = musicTracks.find(t => t.title === 'Healix Meditation');
    if (healixTrack) return healixTrack;
    
    const stressTracks = musicTracks.filter(t => t.category === 'meditation' || t.category === 'nature');
    return stressTracks[Math.floor(Math.random() * stressTracks.length)];
  }
  
  if (input.includes('sleep') || input.includes('tired') || input.includes('bedtime')) {
    return musicTracks.find(t => t.category === 'sleep') || 
           musicTracks.find(t => t.keywords.includes('sleep')) || null;
  }
  
  if (input.includes('focus') || input.includes('work') || input.includes('study')) {
    return musicTracks.find(t => t.category === 'focus') ||
           musicTracks.find(t => t.category === 'binaural') || null;
  }
  
  if (input.includes('sad') || input.includes('down') || input.includes('depressed')) {
    return musicTracks.find(t => t.category === 'classical') ||
           musicTracks.find(t => t.category === 'ambient') || null;
  }
  
  // Default to meditation - prioritize Healix track
  const healixTrack = musicTracks.find(t => t.title === 'Healix Meditation');
  if (healixTrack) return healixTrack;
  
  return musicTracks.find(t => t.category === 'meditation') || null;
};

export const getVoiceResponse = (track: MusicTrack): string => {
  const responses = [
    `Playing "${track.title}" to help you ${track.benefits[0].toLowerCase()}.`,
    `I've selected "${track.title}" for you. This ${track.category} music will ${track.benefits[0].toLowerCase()}.`,
    `Now playing "${track.title}". Let the ${track.category} sounds guide you to a calmer state.`,
    `Starting "${track.title}". This therapeutic music is designed to ${track.benefits[0].toLowerCase()}.`
  ];
  
  return responses[Math.floor(Math.random() * responses.length)];
};

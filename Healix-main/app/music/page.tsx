"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music, Mic, MicOff, Heart, Brain, Waves } from 'lucide-react';
import { BackButton } from '@/components/ui/back-button';
import HealixLogo from '@/components/HealixLogo';
import { Badge } from '@/components/ui/badge';

interface Track {
  id: string;
  title: string;
  artist: string;
  duration: string;
  url: string;
  category: 'meditation' | 'nature' | 'ambient' | 'classical' | 'binaural';
  description: string;
  benefits: string[];
}

// Enhanced stress relief tracks with mental health benefits - including your custom Healix audio
const stressReliefTracks: Track[] = [
  {
    id: '1',
    title: 'Healix Meditation',
    artist: 'Healix Therapy',
    duration: '10:00',
    url: "/audio/therapy/meditation/healix.mp3",
    category: 'meditation',
    description: 'Custom Healix meditation track for deep relaxation and mental wellness',
    benefits: ['Reduces stress and anxiety', 'Promotes deep relaxation', 'Enhances mindfulness', 'Improves mental clarity']
  },
  {
    id: '2',
    title: 'Peaceful Rain',
    artist: 'Nature Sounds',
    duration: '10:00',
    url: 'https://www.soundjay.com/misc/sounds/rain-01.mp3',
    category: 'nature',
    description: 'Gentle rainfall sounds to calm your mind and reduce anxiety',
    benefits: ['Reduces cortisol levels', 'Improves focus', 'Promotes relaxation']
  },
  {
    id: '3',
    title: 'Ocean Waves',
    artist: 'Calm Sounds',
    duration: '8:30',
    url: 'https://www.soundjay.com/misc/sounds/ocean-wave-1.mp3',
    category: 'nature',
    description: 'Rhythmic ocean waves for deep relaxation and stress relief',
    benefits: ['Lowers blood pressure', 'Enhances sleep quality', 'Reduces stress hormones']
  },
  {
    id: '4',
    title: 'Forest Meditation',
    artist: 'Mindful Music',
    duration: '12:00',
    url: 'https://www.soundjay.com/misc/sounds/forest-1.mp3',
    category: 'meditation',
    description: 'Guided forest meditation with ambient nature sounds',
    benefits: ['Improves mindfulness', 'Reduces anxiety', 'Enhances emotional regulation']
  },
  {
    id: '5',
    title: 'Ambient Healing',
    artist: 'Therapeutic Sounds',
    duration: '15:00',
    url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3',
    category: 'ambient',
    description: 'Soothing ambient tones designed for deep healing and restoration',
    benefits: ['Promotes deep relaxation', 'Supports emotional healing', 'Reduces muscle tension']
  },
  {
    id: '6',
    title: 'Classical Serenity',
    artist: 'Bach & Mozart',
    duration: '18:00',
    url: 'https://www.soundjay.com/misc/sounds/clock-chimes-daniel_simon.mp3',
    category: 'classical',
    description: 'Carefully selected classical pieces known for their calming effects',
    benefits: ['Enhances cognitive function', 'Reduces stress', 'Improves mood stability']
  },
  {
    id: '7',
    title: 'Binaural Beats - Alpha Waves',
    artist: 'Brainwave Therapy',
    duration: '20:00',
    url: 'https://www.soundjay.com/misc/sounds/beep-07a.mp3',
    category: 'binaural',
    description: 'Alpha wave frequencies (8-12 Hz) for relaxed awareness and creativity',
    benefits: ['Synchronizes brainwaves', 'Enhances creativity', 'Promotes calm alertness']
  }
];

export default function MusicPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const recognitionRef = useRef<any>(null);

  const categories = ['all', 'meditation', 'nature', 'ambient', 'classical', 'binaural'];

  // Initialize speech recognition for voice commands
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
        handleVoiceCommand(transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        if (isListening) {
          recognitionRef.current.start();
        }
      };
    }
  }, [isListening]);

  const handleVoiceCommand = (command: string) => {
    console.log('Voice command:', command);
    
    if (command.includes('hey healix') || command.includes('hey wakeup')) {
      if (command.includes('play') || command.includes('music') || command.includes('song')) {
        if (command.includes('stress') || command.includes('relax') || command.includes('calm')) {
          // Play stress relief music
          const stressTrack = stressReliefTracks.find(track => 
            track.category === 'meditation' || track.category === 'ambient'
          );
          if (stressTrack) {
            const trackIndex = stressReliefTracks.indexOf(stressTrack);
            setCurrentTrack(trackIndex);
            setTimeout(() => playTrack(), 100);
          }
        } else {
          // Play current track
          playTrack();
        }
      } else if (command.includes('pause')) {
        pauseTrack();
      } else if (command.includes('stop')) {
        pauseTrack();
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
        }
      } else if (command.includes('next')) {
        nextTrack();
      } else if (command.includes('previous')) {
        previousTrack();
      }
    }
  };

  const toggleVoiceListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  // Audio event handlers
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => nextTrack();
    const handleLoadStart = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('loadstart', handleLoadStart);
    audio.addEventListener('canplay', handleCanPlay);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.removeEventListener('canplay', handleCanPlay);
    };
  }, [currentTrack]);

  const playTrack = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      await audio.play();
      setIsPlaying(true);
    } catch (error) {
      console.error('Error playing audio:', error);
      setIsPlaying(false);
    }
  };

  const pauseTrack = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      pauseTrack();
    } else {
      playTrack();
    }
  };

  const nextTrack = () => {
    const filteredTracks = getFilteredTracks();
    const currentIndex = filteredTracks.findIndex(track => track.id === stressReliefTracks[currentTrack].id);
    const nextIndex = (currentIndex + 1) % filteredTracks.length;
    const nextTrackIndex = stressReliefTracks.findIndex(track => track.id === filteredTracks[nextIndex].id);
    setCurrentTrack(nextTrackIndex);
    if (isPlaying) {
      setTimeout(() => playTrack(), 100);
    }
  };

  const previousTrack = () => {
    const filteredTracks = getFilteredTracks();
    const currentIndex = filteredTracks.findIndex(track => track.id === stressReliefTracks[currentTrack].id);
    const prevIndex = currentIndex === 0 ? filteredTracks.length - 1 : currentIndex - 1;
    const prevTrackIndex = stressReliefTracks.findIndex(track => track.id === filteredTracks[prevIndex].id);
    setCurrentTrack(prevTrackIndex);
    if (isPlaying) {
      setTimeout(() => playTrack(), 100);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.volume = volume;
        setIsMuted(false);
      } else {
        audioRef.current.volume = 0;
        setIsMuted(true);
      }
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (audio) {
      const newTime = (parseFloat(e.target.value) / 100) * duration;
      audio.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getFilteredTracks = () => {
    if (selectedCategory === 'all') return stressReliefTracks;
    return stressReliefTracks.filter(track => track.category === selectedCategory);
  };

  const currentTrackData = stressReliefTracks[currentTrack];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <BackButton />
        </div>
        
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <HealixLogo width={35} height={35} />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Stress Relief Music Therapy
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Scientifically curated music tracks designed to reduce stress, anxiety, and promote mental wellness.
            Use voice commands or manual controls to enhance your therapeutic experience.
          </p>
        </div>

        {/* Voice Control Section */}
        <div className="flex items-center justify-center mb-8">
          <Button
            onClick={toggleVoiceListening}
            variant={isListening ? "default" : "outline"}
            size="lg"
            className="flex items-center gap-3 px-8 py-3 text-lg shadow-lg hover:shadow-xl transition-all duration-300"
          >
            {isListening ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
            {isListening ? 'Voice Commands Active' : 'Activate Voice Commands'}
            {isListening && <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>}
          </Button>
        </div>

        {/* Voice Commands Help */}
        {isListening && (
          <div className="max-w-2xl mx-auto mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-semibold text-blue-800 mb-2">Voice Commands:</h3>
            <div className="text-sm text-blue-700 space-y-1">
              <p><strong>"Hey Healix, play music"</strong> - Start playing current track</p>
              <p><strong>"Hey Healix, play stress relief music"</strong> - Play therapeutic music</p>
              <p><strong>"Hey Healix, pause"</strong> - Pause current track</p>
              <p><strong>"Hey Healix, next"</strong> - Skip to next track</p>
              <p><strong>"Hey Healix, previous"</strong> - Go to previous track</p>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Music Player */}
          <div className="lg:col-span-2">
            <Card className="shadow-xl bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-2xl flex items-center gap-2 text-blue-800">
                  <Music className="h-6 w-6" />
                  Now Playing
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Current Track Info */}
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">{currentTrackData.title}</h3>
                  <p className="text-lg text-gray-600 mb-2">{currentTrackData.artist}</p>
                  <Badge className="mb-3">{currentTrackData.category}</Badge>
                  <p className="text-sm text-gray-600 mb-4">{currentTrackData.description}</p>
                  
                  {/* Benefits */}
                  <div className="flex flex-wrap justify-center gap-2 mb-4">
                    {currentTrackData.benefits.map((benefit, index) => (
                      <span key={index} className="inline-flex items-center gap-1 px-3 py-1 text-xs bg-green-100 text-green-700 rounded-full">
                        <Heart className="h-3 w-3" />
                        {benefit}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={duration ? (currentTime / duration) * 100 : 0}
                    onChange={handleProgressChange}
                    className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center justify-center space-x-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={previousTrack}
                    className="rounded-full w-12 h-12 p-0"
                  >
                    <SkipBack className="h-5 w-5" />
                  </Button>
                  
                  <Button
                    onClick={togglePlayPause}
                    disabled={isLoading}
                    className="rounded-full w-16 h-16 p-0 bg-blue-600 hover:bg-blue-700"
                  >
                    {isLoading ? (
                      <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent" />
                    ) : isPlaying ? (
                      <Pause className="h-6 w-6" />
                    ) : (
                      <Play className="h-6 w-6" />
                    )}
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={nextTrack}
                    className="rounded-full w-12 h-12 p-0"
                  >
                    <SkipForward className="h-5 w-5" />
                  </Button>
                </div>

                {/* Volume Control */}
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleMute}
                    className="p-1"
                  >
                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </Button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Audio Element */}
                <audio
                  ref={audioRef}
                  src={currentTrackData.url}
                  onError={() => {
                    console.warn(`Failed to load audio: ${currentTrackData.url}`);
                    setIsLoading(false);
                    setIsPlaying(false);
                  }}
                />
              </CardContent>
            </Card>
          </div>

          {/* Track List */}
          <div>
            <Card className="shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Waves className="h-5 w-5" />
                  Music Library
                </CardTitle>
                
                {/* Category Filter */}
                <div className="flex flex-wrap gap-2 mt-4">
                  {categories.map((category) => (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(category)}
                      className="text-xs"
                    >
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </Button>
                  ))}
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {getFilteredTracks().map((track, index) => {
                    const actualIndex = stressReliefTracks.findIndex(t => t.id === track.id);
                    return (
                      <div
                        key={track.id}
                        onClick={() => setCurrentTrack(actualIndex)}
                        className={`p-3 rounded cursor-pointer transition-colors ${
                          actualIndex === currentTrack
                            ? 'bg-blue-100 text-blue-800 border border-blue-300'
                            : 'hover:bg-gray-100 text-gray-700'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <span className="font-medium block">{track.title}</span>
                            <span className="text-xs text-gray-500 block">{track.artist}</span>
                            <Badge variant="outline" className="text-xs mt-1">{track.category}</Badge>
                          </div>
                          <span className="text-xs text-gray-500 ml-2">{track.duration}</span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">{track.description}</p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

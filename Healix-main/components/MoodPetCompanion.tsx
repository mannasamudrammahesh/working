"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, Activity, Brain, Star, Sparkles, Gift, 
  MessageCircle, Coffee, Moon, Smile, Zap, Award,
  Play, Pause, RotateCcw, Settings, Volume2, VolumeX,
  Camera, CameraOff, Mic, MicOff, Eye, EyeOff
} from 'lucide-react';
import toast from 'react-hot-toast';
import Pet3DAvatar from './Pet3DAvatar';

interface MoodPet {
  id: string;
  name: string;
  type: 'cat' | 'dog' | 'bird' | 'rabbit' | 'dragon';
  emoji: string;
  mood: 'happy' | 'sad' | 'excited' | 'calm' | 'sleepy' | 'energetic' | 'surprised' | 'angry';
  energy: number;
  happiness: number;
  health: number;
  bond: number;
  level: number;
  experience: number;
  lastInteraction: number;
  personality: string[];
  favoriteActivities: string[];
  currentExpression: string;
  isListening: boolean;
  isSpeaking: boolean;
  detectedEmotion: string;
  mirroredExpression: string;
}

interface Activity {
  id: string;
  name: string;
  description: string;
  type: 'play' | 'feed' | 'comfort' | 'exercise' | 'sleep' | 'meditate';
  energyCost: number;
  happinessGain: number;
  bondGain: number;
  experienceGain: number;
  duration: number;
  icon: React.ReactNode;
  color: string;
  mentalHealthBenefit: string;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: Date;
}

const PET_TYPES = [
  { 
    type: 'cat', 
    name: 'Talking Cat', 
    emoji: '🐱', 
    personality: ['playful', 'mimicking', 'expressive'],
    expressions: { happy: '😸', sad: '😿', excited: '🙀', calm: '😺', sleepy: '😴', surprised: '😹', angry: '😾' }
  },
  { 
    type: 'dog', 
    name: 'Talking Dog', 
    emoji: '🐕', 
    personality: ['loyal', 'responsive', 'energetic'],
    expressions: { happy: '😄', sad: '😢', excited: '🤩', calm: '😌', sleepy: '😴', surprised: '😲', angry: '😠' }
  },
  { 
    type: 'bird', 
    name: 'Talking Bird', 
    emoji: '🦜', 
    personality: ['chatty', 'musical', 'social'],
    expressions: { happy: '🎵', sad: '💔', excited: '🎉', calm: '🕊️', sleepy: '😴', surprised: '❗', angry: '💢' }
  },
  { 
    type: 'rabbit', 
    name: 'Talking Bunny', 
    emoji: '🐰', 
    personality: ['gentle', 'responsive', 'cute'],
    expressions: { happy: '😊', sad: '😔', excited: '🥳', calm: '😇', sleepy: '😴', surprised: '😯', angry: '😤' }
  },
  { 
    type: 'dragon', 
    name: 'Talking Dragon', 
    emoji: '🐲', 
    personality: ['powerful', 'wise', 'magical'],
    expressions: { happy: '✨', sad: '💙', excited: '🔥', calm: '🌟', sleepy: '🌙', surprised: '⚡', angry: '🔥' }
  }
];

const ACTIVITIES: Activity[] = [
  {
    id: 'play',
    name: 'Play Together',
    description: 'Have fun and boost mood through play',
    type: 'play',
    energyCost: 15,
    happinessGain: 25,
    bondGain: 15,
    experienceGain: 10,
    duration: 30,
    icon: <Play className="h-4 w-4" />,
    color: 'bg-blue-500',
    mentalHealthBenefit: 'Reduces stress and increases joy'
  },
  {
    id: 'feed',
    name: 'Nourish',
    description: 'Feed your pet healthy treats',
    type: 'feed',
    energyCost: -20,
    happinessGain: 15,
    bondGain: 10,
    experienceGain: 5,
    duration: 15,
    icon: <Gift className="h-4 w-4" />,
    color: 'bg-green-500',
    mentalHealthBenefit: 'Promotes self-care habits'
  },
  {
    id: 'comfort',
    name: 'Comfort Session',
    description: 'Share feelings and receive comfort',
    type: 'comfort',
    energyCost: 10,
    happinessGain: 30,
    bondGain: 25,
    experienceGain: 15,
    duration: 45,
    icon: <Heart className="h-4 w-4" />,
    color: 'bg-pink-500',
    mentalHealthBenefit: 'Emotional support and validation'
  },
  {
    id: 'meditate',
    name: 'Mindful Meditation',
    description: 'Practice mindfulness together',
    type: 'meditate',
    energyCost: 5,
    happinessGain: 20,
    bondGain: 20,
    experienceGain: 20,
    duration: 60,
    icon: <Brain className="h-4 w-4" />,
    color: 'bg-purple-500',
    mentalHealthBenefit: 'Reduces anxiety and improves focus'
  },
  {
    id: 'exercise',
    name: 'Active Exercise',
    description: 'Get moving and energized',
    type: 'exercise',
    energyCost: 25,
    happinessGain: 20,
    bondGain: 15,
    experienceGain: 12,
    duration: 40,
    icon: <Activity className="h-4 w-4" />,
    color: 'bg-orange-500',
    mentalHealthBenefit: 'Boosts endorphins and energy'
  },
  {
    id: 'sleep',
    name: 'Rest Together',
    description: 'Peaceful rest and recovery',
    type: 'sleep',
    energyCost: -30,
    happinessGain: 10,
    bondGain: 5,
    experienceGain: 8,
    duration: 90,
    icon: <Moon className="h-4 w-4" />,
    color: 'bg-indigo-500',
    mentalHealthBenefit: 'Improves sleep quality and recovery'
  }
];

export default function MoodPetCompanion() {
  const [pet, setPet] = useState<MoodPet>({
    id: 'default',
    name: 'Healix',
    type: 'cat',
    emoji: '🐱',
    mood: 'happy',
    energy: 80,
    happiness: 75,
    health: 90,
    bond: 50,
    level: 1,
    experience: 0,
    lastInteraction: Date.now(),
    personality: ['playful', 'mimicking', 'expressive'],
    favoriteActivities: ['meditate', 'comfort'],
    currentExpression: '😸',
    isListening: false,
    isSpeaking: false,
    detectedEmotion: 'neutral',
    mirroredExpression: '😸'
  });

  const [currentActivity, setCurrentActivity] = useState<Activity | null>(null);
  const [activityProgress, setActivityProgress] = useState(0);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [showPetSelection, setShowPetSelection] = useState(false);
  const [isActivityRunning, setIsActivityRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [petMessages, setPetMessages] = useState<string[]>([]);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [micEnabled, setMicEnabled] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [userSpeech, setUserSpeech] = useState('');

  const activityTimerRef = useRef<NodeJS.Timeout>();
  const messageTimerRef = useRef<NodeJS.Timeout>();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);
  const emotionDetectionRef = useRef<NodeJS.Timeout>();

  // Camera and emotion detection functions
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 },
        audio: false 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setCameraEnabled(true);
        toast.success('Camera activated for emotion mirroring!');
        startEmotionDetection();
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast.error('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraEnabled(false);
    if (emotionDetectionRef.current) {
      clearInterval(emotionDetectionRef.current);
    }
  };

  const startEmotionDetection = () => {
    emotionDetectionRef.current = setInterval(() => {
      detectEmotion();
    }, 1000); // Check every second
  };

  const detectEmotion = () => {
    if (!videoRef.current || !canvasRef.current || !cameraEnabled) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    // Simple emotion detection based on facial features (simplified version)
    // In a real implementation, you'd use a proper ML model like face-api.js
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const emotion = analyzeEmotionFromImage(imageData);
    
    if (emotion !== pet.detectedEmotion) {
      setPet(prev => ({
        ...prev,
        detectedEmotion: emotion,
        mirroredExpression: getMirroredExpression(emotion)
      }));
      
      // Pet responds to detected emotion
      respondToEmotion(emotion);
    }
  };

  const analyzeEmotionFromImage = (imageData: ImageData): string => {
    // Simplified emotion detection - in reality you'd use ML models
    // This is a placeholder that randomly changes emotions for demo
    const emotions = ['happy', 'sad', 'surprised', 'calm', 'excited'];
    const currentTime = Date.now();
    const randomIndex = Math.floor((currentTime / 5000) % emotions.length);
    return emotions[randomIndex];
  };

  const getMirroredExpression = (emotion: string): string => {
    const currentPetType = PET_TYPES.find(p => p.type === pet.type);
    if (!currentPetType) return pet.currentExpression;
    
    return currentPetType.expressions[emotion as keyof typeof currentPetType.expressions] || pet.currentExpression;
  };

  const respondToEmotion = (emotion: string) => {
    const responses = {
      happy: ["I can see you're happy! That makes me happy too! 😸", "Your smile is contagious! 🌟"],
      sad: ["I notice you seem sad. I'm here for you! 💙", "Let me cheer you up! 🤗"],
      surprised: ["Wow! You look surprised! What happened? 😲", "That's quite a surprise! 😮"],
      calm: ["You look so peaceful. I feel calm too! 😌", "Such serenity! Let's enjoy this moment 🕊️"],
      excited: ["You're so excited! I'm getting excited too! 🎉", "Your energy is amazing! ⚡"]
    };
    
    const emotionResponses = responses[emotion as keyof typeof responses] || responses.happy;
    const randomResponse = emotionResponses[Math.floor(Math.random() * emotionResponses.length)];
    
    setPetMessages([randomResponse]);
    
    // Speak the response if sound is enabled
    if (soundEnabled) {
      speakText(randomResponse);
    }
  };

  // Voice functionality
  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error('Speech recognition not supported in this browser');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onstart = () => {
      setIsRecording(true);
      setPet(prev => ({ ...prev, isListening: true }));
      toast.success('Listening... Speak now!');
    };

    recognitionRef.current.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setUserSpeech(transcript);
      handleUserSpeech(transcript);
    };

    recognitionRef.current.onend = () => {
      setIsRecording(false);
      setPet(prev => ({ ...prev, isListening: false }));
    };

    recognitionRef.current.onerror = (event: any) => {
      toast.error('Speech recognition error: ' + event.error);
      setIsRecording(false);
      setPet(prev => ({ ...prev, isListening: false }));
    };

    recognitionRef.current.start();
  };

  const handleUserSpeech = (speech: string) => {
    // Pet mimics user speech with animal sounds
    const animalSounds = {
      cat: 'Meow meow! ',
      dog: 'Woof woof! ',
      bird: 'Tweet tweet! ',
      rabbit: 'Squeak squeak! ',
      dragon: 'Roar roar! '
    };
    
    const animalSound = animalSounds[pet.type];
    const mimickedSpeech = animalSound + speech;
    
    setPetMessages([`You said: "${speech}"`]);
    
    // Pet responds with mimicked speech
    setTimeout(() => {
      setPetMessages([`${pet.name} says: "${mimickedSpeech}"`]);
      if (soundEnabled) {
        speakText(mimickedSpeech, true); // Use animal voice
      }
    }, 1000);
    
    // Increase bond for interaction
    setPet(prev => ({
      ...prev,
      bond: Math.min(100, prev.bond + 5),
      happiness: Math.min(100, prev.happiness + 3),
      lastInteraction: Date.now()
    }));
  };

  const speakText = (text: string, useAnimalVoice: boolean = false) => {
    if (!soundEnabled) return;
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    if (useAnimalVoice) {
      // Modify voice for animal effect
      utterance.pitch = pet.type === 'cat' ? 1.5 : 
                       pet.type === 'dog' ? 0.8 :
                       pet.type === 'bird' ? 2.0 :
                       pet.type === 'rabbit' ? 1.3 : 1.0;
      utterance.rate = 1.2;
    }
    
    setPet(prev => ({ ...prev, isSpeaking: true }));
    
    utterance.onend = () => {
      setPet(prev => ({ ...prev, isSpeaking: false }));
    };
    
    speechSynthesis.speak(utterance);
  };

  const getPetMessages = (mood: string, activity?: string) => {
    const messages = {
      happy: [
        "I'm feeling great today! 😊",
        "Your presence makes me so happy! 🌟",
        "Let's do something fun together! 🎉"
      ],
      calm: [
        "I feel so peaceful right now 🕊️",
        "Take a deep breath with me 🌸",
        "Everything will be okay 💙"
      ],
      excited: [
        "I'm so excited to spend time with you! ⚡",
        "This is going to be amazing! 🚀",
        "I can't wait to see what we do next! ✨"
      ],
      sleepy: [
        "I'm feeling a bit tired... 😴",
        "Maybe we could rest together? 🌙",
        "A little nap sounds nice right now 💤"
      ]
    };
    return messages[mood as keyof typeof messages] || messages.happy;
  };

  const updatePetMood = () => {
    const { energy, happiness, health } = pet;
    let newMood: MoodPet['mood'] = 'happy';

    if (energy < 30) newMood = 'sleepy';
    else if (happiness > 80) newMood = 'excited';
    else if (happiness < 40) newMood = 'sad';
    else if (energy > 70 && happiness > 60) newMood = 'energetic';
    else newMood = 'calm';

    if (newMood !== pet.mood) {
      setPet(prev => ({ ...prev, mood: newMood }));
      const messages = getPetMessages(newMood);
      setPetMessages([messages[Math.floor(Math.random() * messages.length)]]);
    }
  };

  const startActivity = (activity: Activity) => {
    if (pet.energy < activity.energyCost) {
      toast.error(`${pet.name} is too tired for this activity!`);
      return;
    }

    setCurrentActivity(activity);
    setActivityProgress(0);
    setIsActivityRunning(true);
    
    toast.success(`Starting ${activity.name} with ${pet.name}!`);

    const progressInterval = activity.duration * 10; // Update every 100ms for smooth animation
    let progress = 0;

    activityTimerRef.current = setInterval(() => {
      progress += 100 / progressInterval;
      setActivityProgress(progress);

      if (progress >= 100) {
        completeActivity(activity);
      }
    }, 100);
  };

  const completeActivity = (activity: Activity) => {
    if (activityTimerRef.current) {
      clearInterval(activityTimerRef.current);
    }

    const newEnergy = Math.max(0, Math.min(100, pet.energy - activity.energyCost));
    const newHappiness = Math.max(0, Math.min(100, pet.happiness + activity.happinessGain));
    const newBond = Math.max(0, Math.min(100, pet.bond + activity.bondGain));
    const newExperience = pet.experience + activity.experienceGain;
    const newLevel = Math.floor(newExperience / 100) + 1;

    setPet(prev => ({
      ...prev,
      energy: newEnergy,
      happiness: newHappiness,
      bond: newBond,
      experience: newExperience,
      level: newLevel,
      lastInteraction: Date.now()
    }));

    setCurrentActivity(null);
    setActivityProgress(0);
    setIsActivityRunning(false);

    toast.success(`${activity.name} completed! ${pet.name} feels better! 🎉`);

    // Add encouraging message
    const encouragingMessages = [
      "That was wonderful! I feel so much better! 💖",
      "Thank you for taking care of me! 🌟",
      "I love spending time with you! 😊",
      "You're the best companion ever! 🎉"
    ];
    setPetMessages([encouragingMessages[Math.floor(Math.random() * encouragingMessages.length)]]);

    // Check for level up
    if (newLevel > pet.level) {
      toast.success(`${pet.name} leveled up to Level ${newLevel}! 🎊`);
    }
  };

  const selectPetType = (petType: typeof PET_TYPES[0]) => {
    setPet(prev => ({
      ...prev,
      type: petType.type as MoodPet['type'],
      emoji: petType.emoji,
      personality: petType.personality,
      name: petType.name,
      currentExpression: petType.expressions.happy,
      mirroredExpression: petType.expressions.happy
    }));
    setShowPetSelection(false);
    toast.success(`You chose ${petType.name}! 🎉`);
  };

  const resetPet = () => {
    setPet({
      id: 'default',
      name: 'Healix',
      type: 'cat',
      emoji: '🐱',
      mood: 'happy',
      energy: 80,
      happiness: 75,
      health: 90,
      bond: 50,
      level: 1,
      experience: 0,
      lastInteraction: Date.now(),
      personality: ['playful', 'mimicking', 'expressive'],
      favoriteActivities: ['meditate', 'comfort'],
      currentExpression: '😸',
      isListening: false,
      isSpeaking: false,
      detectedEmotion: 'neutral',
      mirroredExpression: '😸'
    });
    setCurrentActivity(null);
    setActivityProgress(0);
    setIsActivityRunning(false);
    setPetMessages([]);
  };

  useEffect(() => {
    updatePetMood();
  }, [pet.energy, pet.happiness, pet.health]);

  useEffect(() => {
    // Auto-generate pet messages periodically
    messageTimerRef.current = setInterval(() => {
      if (!isActivityRunning && Math.random() < 0.3) {
        const messages = getPetMessages(pet.mood);
        setPetMessages([messages[Math.floor(Math.random() * messages.length)]]);
      }
    }, 30000);

    return () => {
      if (messageTimerRef.current) clearInterval(messageTimerRef.current);
      if (activityTimerRef.current) clearInterval(activityTimerRef.current);
      if (emotionDetectionRef.current) clearInterval(emotionDetectionRef.current);
      stopCamera();
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [pet.mood, isActivityRunning]);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 text-white">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-center flex items-center justify-center gap-3">
            <Heart className="h-8 w-8" />
            Mood Pet Companion
            <Sparkles className="h-8 w-8" />
          </CardTitle>
          <p className="text-center text-purple-100">
            Your AI companion for emotional support and mental wellness
          </p>
        </CardHeader>
      </Card>

      {/* Pet Selection Modal */}
      <AnimatePresence>
        {showPetSelection && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4"
            >
              <h3 className="text-2xl font-bold mb-6 text-center">Choose Your Companion</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {PET_TYPES.map((petType) => (
                  <Card
                    key={petType.type}
                    className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105"
                    onClick={() => selectPetType(petType)}
                  >
                    <CardContent className="p-4 text-center">
                      <div className="text-4xl mb-2">{petType.emoji}</div>
                      <h4 className="font-bold mb-2">{petType.name}</h4>
                      <div className="flex flex-wrap gap-1 justify-center">
                        {petType.personality.map((trait) => (
                          <Badge key={trait} variant="secondary" className="text-xs">
                            {trait}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="flex justify-center mt-6">
                <Button onClick={() => setShowPetSelection(false)} variant="outline">
                  Cancel
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Pet Display */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">{pet.emoji}</span>
                  {pet.name}
                  <Badge>Level {pet.level}</Badge>
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    variant="outline"
                    size="sm"
                  >
                    {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  </Button>
                  <Button
                    onClick={cameraEnabled ? stopCamera : startCamera}
                    variant={cameraEnabled ? "default" : "outline"}
                    size="sm"
                  >
                    {cameraEnabled ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}
                  </Button>
                  <Button
                    onClick={startListening}
                    variant={isRecording ? "default" : "outline"}
                    size="sm"
                    disabled={isRecording}
                  >
                    {isRecording ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  </Button>
                  <Button
                    onClick={() => setShowPetSelection(true)}
                    variant="outline"
                    size="sm"
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Camera and Pet Avatar Section */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* User Camera Feed */}
                <div className="text-center">
                  <h3 className="text-lg font-semibold mb-3">Your Camera</h3>
                  <div className="relative">
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      className="w-full h-48 bg-gray-200 rounded-lg border-2 border-gray-300"
                      style={{ transform: 'scaleX(-1)' }}
                    />
                    <canvas ref={canvasRef} className="hidden" />
                    {!cameraEnabled && (
                      <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
                        <div className="text-center">
                          <Camera className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                          <p className="text-sm text-gray-500">Camera Off</p>
                        </div>
                      </div>
                    )}
                  </div>
                  {cameraEnabled && (
                    <div className="mt-2 space-y-1">
                      <Badge variant="outline">
                        Detected: {pet.detectedEmotion}
                      </Badge>
                      <div className="flex items-center justify-center gap-2">
                        <Eye className="h-4 w-4 text-blue-500" />
                        <span className="text-sm">Emotion Mirroring Active</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Pet Avatar */}
                <div className="text-center">
                  <h3 className="text-lg font-semibold mb-3">{pet.name}</h3>
                  <div className="mb-4">
                    <Pet3DAvatar
                      petType={pet.type}
                      mood={pet.mood}
                      isListening={pet.isListening}
                      isSpeaking={pet.isSpeaking}
                      mirroredExpression={pet.mirroredExpression}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-center gap-2">
                      {pet.personality.map((trait) => (
                        <Badge key={trait} variant="outline">
                          {trait}
                        </Badge>
                      ))}
                    </div>
                    
                    <Badge 
                      className={`text-lg px-4 py-1 ${
                        pet.mood === 'happy' ? 'bg-green-500' :
                        pet.mood === 'excited' ? 'bg-yellow-500' :
                        pet.mood === 'calm' ? 'bg-blue-500' :
                        pet.mood === 'sleepy' ? 'bg-purple-500' :
                        'bg-gray-500'
                      }`}
                    >
                      {pet.mood.charAt(0).toUpperCase() + pet.mood.slice(1)}
                    </Badge>
                    
                    <div className="flex justify-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        {pet.isListening ? (
                          <Mic className="h-4 w-4 text-green-500 animate-pulse" />
                        ) : (
                          <MicOff className="h-4 w-4 text-gray-400" />
                        )}
                        <span>{pet.isListening ? 'Listening' : 'Not Listening'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {pet.isSpeaking ? (
                          <Volume2 className="h-4 w-4 text-blue-500 animate-pulse" />
                        ) : (
                          <VolumeX className="h-4 w-4 text-gray-400" />
                        )}
                        <span>{pet.isSpeaking ? 'Speaking' : 'Silent'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pet Messages */}
              <AnimatePresence>
                {petMessages.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 text-center"
                  >
                    <MessageCircle className="h-5 w-5 mx-auto mb-2 text-blue-500" />
                    <p className="text-gray-700">{petMessages[0]}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Current Activity */}
              {currentActivity && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`p-2 rounded-full ${currentActivity.color} text-white`}>
                      {currentActivity.icon}
                    </div>
                    <div>
                      <h4 className="font-bold">{currentActivity.name}</h4>
                      <p className="text-sm text-gray-600">{currentActivity.description}</p>
                    </div>
                  </div>
                  <Progress value={activityProgress} className="h-3 mb-2" />
                  <p className="text-xs text-gray-500 text-center">
                    {currentActivity.mentalHealthBenefit}
                  </p>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Stats and Activities */}
        <div className="space-y-6">
          {/* Pet Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Pet Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="flex items-center gap-1">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    Energy
                  </span>
                  <span className="text-sm font-bold">{pet.energy}/100</span>
                </div>
                <Progress value={pet.energy} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="flex items-center gap-1">
                    <Smile className="h-4 w-4 text-pink-500" />
                    Happiness
                  </span>
                  <span className="text-sm font-bold">{pet.happiness}/100</span>
                </div>
                <Progress value={pet.happiness} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="flex items-center gap-1">
                    <Heart className="h-4 w-4 text-red-500" />
                    Bond
                  </span>
                  <span className="text-sm font-bold">{pet.bond}/100</span>
                </div>
                <Progress value={pet.bond} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-purple-500" />
                    Experience
                  </span>
                  <span className="text-sm font-bold">{pet.experience % 100}/100</span>
                </div>
                <Progress value={pet.experience % 100} className="h-2" />
              </div>
            </CardContent>
          </Card>

          {/* Activities */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Activities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {ACTIVITIES.map((activity) => (
                <Button
                  key={activity.id}
                  onClick={() => startActivity(activity)}
                  disabled={isActivityRunning || pet.energy < activity.energyCost}
                  className="w-full justify-start h-auto p-3"
                  variant="outline"
                >
                  <div className={`p-2 rounded-full ${activity.color} text-white mr-3`}>
                    {activity.icon}
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-semibold">{activity.name}</div>
                    <div className="text-xs text-gray-500">{activity.description}</div>
                    <div className="text-xs text-gray-400">
                      Energy: {activity.energyCost > 0 ? `-${activity.energyCost}` : `+${Math.abs(activity.energyCost)}`} | 
                      Duration: {activity.duration}s
                    </div>
                  </div>
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Voice Interaction */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Voice Interaction</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                onClick={startListening} 
                disabled={isRecording}
                className="w-full"
                variant={isRecording ? "default" : "outline"}
              >
                {isRecording ? (
                  <>
                    <Mic className="mr-2 h-4 w-4 animate-pulse" />
                    Listening...
                  </>
                ) : (
                  <>
                    <Mic className="mr-2 h-4 w-4" />
                    Talk to {pet.name}
                  </>
                )}
              </Button>
              
              <Button 
                onClick={cameraEnabled ? stopCamera : startCamera}
                className="w-full"
                variant={cameraEnabled ? "default" : "outline"}
              >
                {cameraEnabled ? (
                  <>
                    <Camera className="mr-2 h-4 w-4" />
                    Stop Emotion Mirror
                  </>
                ) : (
                  <>
                    <CameraOff className="mr-2 h-4 w-4" />
                    Start Emotion Mirror
                  </>
                )}
              </Button>
              
              {userSpeech && (
                <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                  Last heard: "{userSpeech}"
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button onClick={resetPet} variant="outline" className="w-full">
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset Pet
              </Button>
              <Button onClick={() => setShowPetSelection(true)} variant="outline" className="w-full">
                <Settings className="mr-2 h-4 w-4" />
                Change Pet
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

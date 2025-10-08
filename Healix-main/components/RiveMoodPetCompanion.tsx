"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRive, useStateMachineInput } from 'rive-react';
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
import { riveEmotionDetection, EmotionResult, EMOTION_MAPPING } from '@/lib/riveEmotionDetection';

interface RivePet {
  id: string;
  name: string;
  type: 'panda' | 'cat' | 'dog' | 'rabbit' | 'bird';
  riveFile: string;
  emoji: string;
  personality: string;
  description: string;
  specialties: string[];
  favoriteActivities: string[];
  mood: string;
  energy: number;
  happiness: number;
  health: number;
  bond: number;
  level: number;
  experience: number;
  lastInteraction: number;
  currentEmotion: string;
  isListening: boolean;
  isSpeaking: boolean;
  detectedEmotion: string;
  emotionIntensity: number;
}

const RIVE_PETS = [
  {
    id: 'panda',
    name: 'Bamboo',
    type: 'panda',
    personality: 'Calm and peaceful',
    riveFile: '/hero_use_case.riv',
    emoji: '🐼',
    description: 'A serene panda who brings tranquility and mindful presence.',
    specialties: ['Mindfulness', 'Relaxation', 'Emotional Balance'],
    favoriteActivities: ['Meditation', 'Breathing', 'Comfort']
  },
  {
    id: 'cat',
    type: 'cat',
    name: 'Therapy Cat',
    riveFile: '/rive/cat.riv',
    emoji: '🐱',
    personality: 'Playful and intuitive',
    description: 'A wise cat that understands your emotions',
    specialties: ['Intuition', 'Independence', 'Playfulness'],
    favoriteActivities: ['Play', 'Comfort', 'Meditation']
  },
  {
    id: 'dog',
    type: 'dog',
    name: 'Support Dog',
    riveFile: '/rive/dog.riv',
    emoji: '🐕',
    personality: 'Loyal and energetic',
    description: 'A loyal companion always ready to help',
    specialties: ['Loyalty', 'Energy', 'Empathy'],
    favoriteActivities: ['Play', 'Exercise', 'Comfort']
  },
  {
    id: 'rabbit',
    type: 'rabbit',
    name: 'Calm Bunny',
    riveFile: '/rive/rabbit.riv',
    emoji: '🐰',
    personality: 'Gentle and peaceful',
    description: 'A peaceful bunny that brings tranquility',
    specialties: ['Gentleness', 'Peace', 'Nurturing'],
    favoriteActivities: ['Meditation', 'Breathing', 'Comfort']
  },
  {
    id: 'bird',
    type: 'bird',
    name: 'Wise Owl',
    riveFile: '/rive/bird.riv',
    emoji: '🦉',
    personality: 'Wise and observant',
    description: 'A wise owl that offers guidance and insight',
    specialties: ['Wisdom', 'Observation', 'Guidance'],
    favoriteActivities: ['Meditation', 'Comfort', 'Breathing']
  }
];

const ACTIVITIES = [
  {
    id: 'breathe',
    name: 'Breathing Exercise',
    description: 'Practice deep breathing together',
    type: 'meditate',
    energyCost: 5,
    happinessGain: 20,
    bondGain: 15,
    experienceGain: 10,
    duration: 60,
    icon: <Brain className="h-4 w-4" />,
    color: 'bg-blue-500',
    mentalHealthBenefit: 'Reduces anxiety and promotes calm'
  },
  {
    id: 'play',
    name: 'Interactive Play',
    description: 'Have fun and boost mood through play',
    type: 'play',
    energyCost: 15,
    happinessGain: 25,
    bondGain: 20,
    experienceGain: 15,
    duration: 45,
    icon: <Play className="h-4 w-4" />,
    color: 'bg-green-500',
    mentalHealthBenefit: 'Increases joy and reduces stress'
  },
  {
    id: 'comfort',
    name: 'Emotional Support',
    description: 'Share feelings and receive comfort',
    type: 'comfort',
    energyCost: 10,
    happinessGain: 30,
    bondGain: 25,
    experienceGain: 20,
    duration: 90,
    icon: <Heart className="h-4 w-4" />,
    color: 'bg-pink-500',
    mentalHealthBenefit: 'Provides emotional validation and support'
  }
];

export default function RiveMoodPetCompanion() {
  const [selectedPet, setSelectedPet] = useState(RIVE_PETS[0]);
  const [pet, setPet] = useState<RivePet>({
    id: 'default',
    name: selectedPet.name,
    type: selectedPet.type as RivePet['type'],
    riveFile: selectedPet.riveFile,
    mood: 'happy',
    energy: 80,
    happiness: 75,
    health: 90,
    bond: 50,
    level: 1,
    experience: 0,
    lastInteraction: Date.now(),
    personality: selectedPet.personality,
    favoriteActivities: ['breathe', 'comfort'],
    currentEmotion: 'neutral',
    isListening: false,
    isSpeaking: false,
    detectedEmotion: 'neutral',
    emotionIntensity: 0.5
  });

  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [isEmotionMirroring, setIsEmotionMirroring] = useState(false);
  const [currentActivity, setCurrentActivity] = useState<typeof ACTIVITIES[0] | null>(null);
  const [activityProgress, setActivityProgress] = useState(0);
  const [petMessages, setPetMessages] = useState<string[]>([]);
  const [showPetSelection, setShowPetSelection] = useState(false);

  // Rive animation setup with fallback
  const [animationLoaded, setAnimationLoaded] = useState(false);
  const [animationError, setAnimationError] = useState(false);
  
  const { rive, RiveComponent } = useRive({
    src: pet.type === 'panda' ? '/panda.riv' : pet.riveFile,
    stateMachines: "State Machine 1",
    autoplay: true,
    onLoadError: (error) => {
      console.error('Rive loading error:', error);
      setAnimationError(true);
      setAnimationLoaded(false);
      console.log('Using fallback animation display');
    },
    onLoad: () => {
      console.log('Rive animation loaded successfully');
      setAnimationLoaded(true);
      setAnimationError(false);
    }
  });

  // Rive state machine inputs - using triggers and numbers
  const happyTrigger = useStateMachineInput(rive, 'State Machine 1', 'happy');
  const sadTrigger = useStateMachineInput(rive, 'State Machine 1', 'sad');
  const angryTrigger = useStateMachineInput(rive, 'State Machine 1', 'angry');
  const surprisedTrigger = useStateMachineInput(rive, 'State Machine 1', 'surprised');
  const fearTrigger = useStateMachineInput(rive, 'State Machine 1', 'fear');
  const neutralTrigger = useStateMachineInput(rive, 'State Machine 1', 'neutral');
  const intensityInput = useStateMachineInput(rive, 'State Machine 1', 'intensity');

  // Emotion detection callback
  const handleEmotionDetected = useCallback((emotion: EmotionResult) => {
    const mapping = EMOTION_MAPPING[emotion.emotion];
    if (!mapping) return;

    setPet(prev => ({
      ...prev,
      detectedEmotion: emotion.emotion,
      emotionIntensity: emotion.confidence,
      currentEmotion: emotion.emotion
    }));

    // Update Rive animation using triggers
    try {
      // Trigger the appropriate emotion
      switch (emotion.emotion) {
        case 'happy':
          happyTrigger?.fire();
          break;
        case 'sad':
          sadTrigger?.fire();
          break;
        case 'angry':
          angryTrigger?.fire();
          break;
        case 'surprised':
          surprisedTrigger?.fire();
          break;
        case 'fear':
          fearTrigger?.fire();
          break;
        default:
          neutralTrigger?.fire();
      }
      
      // Update intensity if available
      if (intensityInput && intensityInput.value !== undefined) {
        intensityInput.value = mapping.intensity;
        console.log(`⚡ Updated Rive intensity: ${mapping.intensity}`);
      }
      
      console.log(`🎭 Triggered Rive emotion: ${emotion.emotion}`);
    } catch (error) {
      console.log('Rive input update failed, using fallback animation:', error);
    }

    // Generate response message
    const responses = getEmotionResponses(emotion.emotion);
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    setPetMessages([randomResponse]);

    // Update pet stats based on emotion
    updatePetStatsFromEmotion(emotion.emotion);
  }, [happyTrigger, sadTrigger, angryTrigger, surprisedTrigger, fearTrigger, neutralTrigger, intensityInput]);

  // Start camera and emotion detection
  const startEmotionMirroring = async () => {
    try {
      const success = await riveEmotionDetection.startCamera();
      if (success) {
        setCameraEnabled(true);
        setIsEmotionMirroring(true);
        riveEmotionDetection.onEmotionDetected(handleEmotionDetected);
        riveEmotionDetection.startDetection(2000);
        toast.success('Emotion mirroring activated!');
      } else {
        toast.error('Failed to access camera');
      }
    } catch (error) {
      console.error('Camera error:', error);
      toast.error('Camera access denied');
    }
  };

  // Stop emotion detection
  const stopEmotionMirroring = () => {
    riveEmotionDetection.stopCamera();
    riveEmotionDetection.removeEmotionCallback(handleEmotionDetected);
    setCameraEnabled(false);
    setIsEmotionMirroring(false);
    toast.success('Emotion mirroring stopped');
  };

  // Get emotion-based responses
  const getEmotionResponses = (emotion: string): string[] => {
    const responses = {
      happy: ["I can see you're happy! That makes me happy too! 😊", "Your joy is contagious! 🌟"],
      sad: ["I notice you seem sad. I'm here for you! 💙", "Let me comfort you during this time 🤗"],
      angry: ["I sense some frustration. Let's work through this together 💪", "Take a deep breath with me 🌸"],
      surprised: ["Wow! You look surprised! What happened? 😲", "That's quite a surprise! 😮"],
      fear: ["I'm here to help you feel safe 🛡️", "You're not alone in this 💙"],
      neutral: ["I'm here with you, ready for whatever comes next ✨", "How are you feeling today? 🌈"]
    };
    return responses[emotion as keyof typeof responses] || responses.neutral;
  };

  // Update pet stats based on detected emotion
  const updatePetStatsFromEmotion = (emotion: string) => {
    setPet(prev => {
      let happinessChange = 0;
      let bondChange = 2; // Always increase bond when emotion is detected

      switch (emotion) {
        case 'happy':
          happinessChange = 5;
          break;
        case 'sad':
          happinessChange = -2;
          bondChange = 5; // More bond when providing comfort
          break;
        case 'angry':
          happinessChange = -1;
          bondChange = 3;
          break;
        case 'surprised':
          happinessChange = 2;
          break;
        case 'fear':
          happinessChange = -3;
          bondChange = 6; // Most bond when providing safety
          break;
      }

      return {
        ...prev,
        happiness: Math.max(0, Math.min(100, prev.happiness + happinessChange)),
        bond: Math.max(0, Math.min(100, prev.bond + bondChange)),
        lastInteraction: Date.now()
      };
    });
  };

  // Select different pet
  const selectPet = (petData: typeof RIVE_PETS[0]) => {
    setSelectedPet(petData);
    setPet(prev => ({
      ...prev,
      name: petData.name,
      type: petData.type as RivePet['type'],
      riveFile: petData.riveFile,
      personality: petData.personality
    }));
    setShowPetSelection(false);
    toast.success(`You chose ${petData.name}! 🎉`);
  };

  // Start activity
  const startActivity = (activity: typeof ACTIVITIES[0]) => {
    if (pet.energy < activity.energyCost) {
      toast.error(`${pet.name} is too tired for this activity!`);
      return;
    }

    setCurrentActivity(activity);
    setActivityProgress(0);
    
    // Update Rive animation for activity
    try {
      // For activities, we can trigger neutral state and let the activity animation play
      neutralTrigger?.fire();
      console.log(`🎯 Started activity: ${activity.type}`);
    } catch (error) {
      console.log('Rive activity input update failed');
    }

    toast.success(`Starting ${activity.name} with ${pet.name}!`);

    // Simulate activity progress
    const progressInterval = setInterval(() => {
      setActivityProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          completeActivity(activity);
          return 100;
        }
        return prev + (100 / (activity.duration / 1000)); // Update every second
      });
    }, 1000);
  };

  // Complete activity
  const completeActivity = (activity: typeof ACTIVITIES[0]) => {
    setPet(prev => ({
      ...prev,
      energy: Math.max(0, Math.min(100, prev.energy - activity.energyCost)),
      happiness: Math.max(0, Math.min(100, prev.happiness + activity.happinessGain)),
      bond: Math.max(0, Math.min(100, prev.bond + activity.bondGain)),
      experience: prev.experience + activity.experienceGain,
      lastInteraction: Date.now()
    }));

    setCurrentActivity(null);
    setActivityProgress(0);
    toast.success(`${activity.name} completed! ${pet.name} feels better! 🎉`);

    const encouragingMessages = [
      "That was wonderful! I feel so much better! 💖",
      "Thank you for taking care of me! 🌟",
      "I love spending time with you! 😊"
    ];
    setPetMessages([encouragingMessages[Math.floor(Math.random() * encouragingMessages.length)]]);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      riveEmotionDetection.cleanup();
    };
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 text-white">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-center flex items-center justify-center gap-3">
            <Heart className="h-8 w-8" />
            Rive MoodPet Companion
            <Sparkles className="h-8 w-8" />
          </CardTitle>
          <p className="text-center text-purple-100">
            AI companion with emotion-responsive Rive animations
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
              className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4"
            >
              <h3 className="text-2xl font-bold mb-6 text-center">Choose Your Rive Companion</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {RIVE_PETS.map((petData) => (
                  <Card
                    key={petData.type}
                    className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105"
                    onClick={() => selectPet(petData)}
                  >
                    <CardContent className="p-4 text-center">
                      <div className="text-4xl mb-2">
                        {petData.type === 'bear' && '🐻'}
                        {petData.type === 'cat' && '🐱'}
                        {petData.type === 'dog' && '🐕'}
                        {petData.type === 'rabbit' && '🐰'}
                        {petData.type === 'bird' && '🦉'}
                      </div>
                      <h4 className="font-bold mb-2">{petData.name}</h4>
                      <p className="text-sm text-gray-600 mb-3">{petData.description}</p>
                      <div className="flex flex-wrap gap-1 justify-center">
                        {petData.personality.map((trait) => (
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
                  <span className="text-2xl">
                    {pet.type === 'bear' && '🐻'}
                    {pet.type === 'cat' && '🐱'}
                    {pet.type === 'dog' && '🐕'}
                    {pet.type === 'rabbit' && '🐰'}
                    {pet.type === 'bird' && '🦉'}
                  </span>
                  {pet.name}
                  <Badge>Level {pet.level}</Badge>
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    onClick={isEmotionMirroring ? stopEmotionMirroring : startEmotionMirroring}
                    variant={isEmotionMirroring ? "default" : "outline"}
                    size="sm"
                  >
                    {isEmotionMirroring ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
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
              {/* Rive Animation Display with Fallback */}
              <div className="text-center">
                <div className="w-full h-96 bg-gradient-to-b from-sky-200 to-sky-100 rounded-lg overflow-hidden flex items-center justify-center relative">
                  {!animationError && (
                    <RiveComponent className="w-full h-full" />
                  )}
                  
                  {/* Fallback Animation Display */}
                  {animationError && (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                      <div className="text-8xl mb-4 animate-bounce">
                        {pet.type === 'panda' && '🐼'}
                        {pet.type === 'cat' && '🐱'}
                        {pet.type === 'dog' && '🐕'}
                        {pet.type === 'rabbit' && '🐰'}
                        {pet.type === 'bird' && '🦉'}
                      </div>
                      
                      {/* Emotion-based Animation Effects */}
                      <div className={`text-6xl transition-all duration-500 ${
                        pet.currentEmotion === 'happy' ? 'animate-bounce text-yellow-400' :
                        pet.currentEmotion === 'sad' ? 'animate-pulse text-blue-400' :
                        pet.currentEmotion === 'angry' ? 'animate-ping text-red-400' :
                        pet.currentEmotion === 'surprised' ? 'animate-spin text-pink-400' :
                        pet.currentEmotion === 'fear' ? 'animate-pulse text-purple-400' :
                        'animate-pulse text-gray-400'
                      }`}>
                        {pet.currentEmotion === 'happy' && '😊'}
                        {pet.currentEmotion === 'sad' && '😢'}
                        {pet.currentEmotion === 'angry' && '😠'}
                        {pet.currentEmotion === 'surprised' && '😲'}
                        {pet.currentEmotion === 'fear' && '😰'}
                        {pet.currentEmotion === 'neutral' && '😐'}
                      </div>
                      
                      <div className="text-sm text-gray-600 mt-2">
                        Fallback Animation Mode
                      </div>
                      <div className="text-xs text-gray-500">
                        Add {pet.riveFile} to enable Rive animations
                      </div>
                    </div>
                  )}
                  
                  {/* Loading State */}
                  {!animationLoaded && !animationError && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/80">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-2"></div>
                        <div className="text-sm text-gray-600">Loading {pet.name}...</div>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Emotion Status */}
                {isEmotionMirroring && (
                  <div className="mt-4 space-y-2">
                    <Badge 
                      variant="outline" 
                      className={`text-lg px-4 py-2`}
                      style={{ backgroundColor: EMOTION_MAPPING[pet.detectedEmotion]?.color + '20' }}
                    >
                      Detected: {pet.detectedEmotion} ({Math.round(pet.emotionIntensity * 100)}%)
                    </Badge>
                    <div className="flex items-center justify-center gap-2">
                      <Eye className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">Emotion Mirroring Active</span>
                    </div>
                  </div>
                )}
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

        {/* Stats and Controls */}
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
                  disabled={!!currentActivity || pet.energy < activity.energyCost}
                  className="w-full justify-start h-auto p-3"
                  variant="outline"
                >
                  <div className={`p-2 rounded-full ${activity.color} text-white mr-3`}>
                    {activity.icon}
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-semibold">{activity.name}</div>
                    <div className="text-xs text-gray-500">{activity.description}</div>
                  </div>
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Emotion Mirror Control */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Emotion Mirror</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                onClick={isEmotionMirroring ? stopEmotionMirroring : startEmotionMirroring}
                className="w-full"
                variant={isEmotionMirroring ? "default" : "outline"}
              >
                {isEmotionMirroring ? (
                  <>
                    <Eye className="mr-2 h-4 w-4" />
                    Stop Emotion Mirror
                  </>
                ) : (
                  <>
                    <EyeOff className="mr-2 h-4 w-4" />
                    Start Emotion Mirror
                  </>
                )}
              </Button>
              
              {isEmotionMirroring && (
                <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                  Current emotion: {pet.detectedEmotion} ({Math.round(pet.emotionIntensity * 100)}% confidence)
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

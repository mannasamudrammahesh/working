'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Activity, Brain, Star, Play, Pause, Sparkles, Zap, Target, Award, Smile, Coffee, Moon, Gift, MessageCircle, Camera, CameraOff, Home } from 'lucide-react';
import toast from 'react-hot-toast';
// import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text, Box, Sphere } from '@react-three/drei';
// import * as THREE from 'three';

interface Pet {
  name: string;
  type: string;
  mood: string;
  energy: number;
  happiness: number;
  health: number;
  bond: number;
  animation: string;
  facing: string;
  empathy_level: number;
  comfort_ability: number;
  last_fed: number;
  last_played: number;
  last_comforted: number;
  detected_emotion?: string;
  emotion_confidence?: number;
  animal_form?: string;
  emotion_color?: string;
}

interface EmotionDetectionResult {
  primary_emotion: string;
  confidence: number;
  emotion_color: string;
  animal_mapping: {
    animal: string;
    animation: string;
    color: string;
    description: string;
  };
  status: string;
}

// 3D Animal Component
function Animal3D({ emotion, color, animation }: { emotion: string, color: string, animation: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useEffect(() => {
    if (meshRef.current) {
      // Simple animation based on emotion
      const animateAnimal = () => {
        if (!meshRef.current) return;
        
        switch (animation) {
          case 'tail_wagging':
            meshRef.current.rotation.z = Math.sin(Date.now() * 0.01) * 0.2;
            break;
          case 'slow_swimming':
            meshRef.current.position.y = Math.sin(Date.now() * 0.002) * 0.5;
            break;
          case 'fire_breathing':
            meshRef.current.scale.setScalar(1 + Math.sin(Date.now() * 0.008) * 0.1);
            break;
          case 'hiding':
            meshRef.current.scale.setScalar(0.8 + Math.sin(Date.now() * 0.005) * 0.1);
            break;
          case 'wide_eyes':
            meshRef.current.rotation.y = Math.sin(Date.now() * 0.01) * 0.3;
            break;
          case 'jumping':
            meshRef.current.position.y = Math.abs(Math.sin(Date.now() * 0.008)) * 1;
            break;
          default:
            meshRef.current.rotation.y = Math.sin(Date.now() * 0.003) * 0.1;
        }
        requestAnimationFrame(animateAnimal);
      };
      animateAnimal();
    }
  }, [animation]);

  return (
    <group>
      {/* Main body */}
      <Sphere ref={meshRef} args={[1, 32, 32]} position={[0, 0, 0]}>
        <meshStandardMaterial color={color} />
      </Sphere>
      
      {/* Eyes */}
      <Sphere args={[0.15, 16, 16]} position={[-0.3, 0.3, 0.8]}>
        <meshStandardMaterial color="white" />
      </Sphere>
      <Sphere args={[0.15, 16, 16]} position={[0.3, 0.3, 0.8]}>
        <meshStandardMaterial color="white" />
      </Sphere>
      
      {/* Pupils */}
      <Sphere args={[0.08, 16, 16]} position={[-0.3, 0.3, 0.9]}>
        <meshStandardMaterial color="black" />
      </Sphere>
      <Sphere args={[0.08, 16, 16]} position={[0.3, 0.3, 0.9]}>
        <meshStandardMaterial color="black" />
      </Sphere>
      
      {/* Emotion indicator */}
      <Text
        position={[0, 2, 0]}
        fontSize={0.5}
        color={color}
        anchorX="center"
        anchorY="middle"
      >
        {emotion.toUpperCase()}
      </Text>
    </group>
  );
}

interface Activity {
  type: string;
  name: string;
  energy_cost: number;
  bond_gain: number;
  description: string;
  icon: React.ReactNode;
  color: string;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
}

export default function MoodPetGame() {
  const [pet, setPet] = useState<Pet>({
    name: 'Healix Buddy',
    type: 'healing_companion',
    mood: 'neutral',
    energy: 50,
    happiness: 50,
    health: 80,
    bond: 0,
    animation: 'idle',
    facing: 'right',
    empathy_level: 0.8,
    comfort_ability: 0.6,
    last_fed: Date.now(),
    last_played: Date.now(),
    last_comforted: Date.now(),
    detected_emotion: 'neutral',
    emotion_confidence: 0.5,
    animal_form: 'gray_cat',
    emotion_color: '#808080'
  });

  // Emotion detection states
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [emotionDetecting, setEmotionDetecting] = useState(false);
  const [lastEmotionUpdate, setLastEmotionUpdate] = useState(Date.now());
  const videoRef = useRef<HTMLVideoElement>(null);
  const emotionCanvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [currentActivity, setCurrentActivity] = useState<string | null>(null);
  const [gameState, setGameState] = useState<'playing' | 'paused'>('playing');
  const [achievements, setAchievements] = useState<Achievement[]>([
    { id: 'first_breath', name: 'First Breath Buddy!', description: 'Complete your first breathing exercise', unlocked: false },
    { id: 'gratitude_master', name: 'Gratitude Master!', description: 'Practice gratitude 5 times', unlocked: false },
    { id: 'zen_student', name: 'Zen Student!', description: 'Complete 3 meditation sessions', unlocked: false },
    { id: 'best_friend', name: 'Best Friend Forever!', description: 'Reach 50% bond level', unlocked: false },
    { id: 'soul_connection', name: 'Soul Connection!', description: 'Reach 75% bond level', unlocked: false }
  ]);

  const [petMessage, setPetMessage] = useState('');
  const [breathingInstruction, setBreathingInstruction] = useState('');
  const [activityHistory, setActivityHistory] = useState<string[]>([]);
  const [showAchievement, setShowAchievement] = useState<string | null>(null);

  const therapyActivities: Record<string, Activity> = {
    breathing: { 
      name: 'Breathing Buddy', 
      energy_cost: 5, 
      bond_gain: 10,
      description: 'Guided breathing exercises for calm',
      icon: <Target className="h-4 w-4" />,
      color: 'from-blue-500 to-cyan-500'
    },
    gratitude: { 
      name: 'Gratitude Walk', 
      energy_cost: 10, 
      bond_gain: 15,
      description: 'Practice gratitude and positive thinking',
      icon: <Heart className="h-4 w-4" />,
      color: 'from-pink-500 to-rose-500'
    },
    meditation: { 
      name: 'Zen Time', 
      energy_cost: 8, 
      bond_gain: 12,
      description: 'Mindful meditation sessions',
      icon: <Brain className="h-4 w-4" />,
      color: 'from-purple-500 to-indigo-500'
    },
    exercise: { 
      name: 'Play Fetch', 
      energy_cost: 15, 
      bond_gain: 8,
      description: 'Active play and movement',
      icon: <Zap className="h-4 w-4" />,
      color: 'from-yellow-500 to-orange-500'
    },
    journal: { 
      name: 'Story Time', 
      energy_cost: 3, 
      bond_gain: 20,
      description: 'Share thoughts and feelings',
      icon: <Star className="h-4 w-4" />,
      color: 'from-green-500 to-emerald-500'
    }
  };

  const gameCanvasRef = useRef<HTMLCanvasElement>();
  const gameLoopRef = useRef<number>();

  // Emotion detection functions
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
        setEmotionDetecting(true);
        toast.success('Camera activated for emotion detection!');
        
        // Start emotion detection loop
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
    setEmotionDetecting(false);
    toast.success('Camera deactivated');
  };

  const captureFrame = (): string | null => {
    if (!videoRef.current || !emotionCanvasRef.current) return null;
    
    const video = videoRef.current;
    const canvas = emotionCanvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return null;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    
    return canvas.toDataURL('image/jpeg', 0.8);
  };

  const detectEmotion = async (imageData: string) => {
    try {
      const response = await fetch('http://localhost:5002/api/detect-emotion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: imageData,
          text: petMessage // Include current pet message for context
        })
      });

      if (response.ok) {
        const result: EmotionDetectionResult = await response.json();
        
        if (result.status === 'success' && result.confidence > 0.6) {
          // Update pet with detected emotion
          setPet(prev => ({
            ...prev,
            detected_emotion: result.primary_emotion,
            emotion_confidence: result.confidence,
            mood: result.primary_emotion,
            animal_form: result.animal_mapping.animal,
            emotion_color: result.emotion_color,
            animation: result.animal_mapping.animation
          }));
          
          setLastEmotionUpdate(Date.now());
          
          // Show emotion feedback
          showPetMessage(`I can see you're feeling ${result.primary_emotion}! ${result.animal_mapping.description}`);
        }
      }
    } catch (error) {
      console.error('Error detecting emotion:', error);
    }
  };

  const startEmotionDetection = () => {
    const detectLoop = () => {
      if (!emotionDetecting || !cameraEnabled) return;
      
      // Detect emotion every 3 seconds to avoid overwhelming the service
      if (Date.now() - lastEmotionUpdate > 3000) {
        const frameData = captureFrame();
        if (frameData) {
          detectEmotion(frameData);
        }
      }
      
      setTimeout(detectLoop, 1000);
    };
    
    setTimeout(detectLoop, 1000);
  };

  useEffect(() => {
    // Auto-save every 30 seconds
    const saveInterval = setInterval(saveProgress, 30000);
    return () => clearInterval(saveInterval);
  }, [pet, achievements, activityHistory]);

  const startGameLoop = () => {
    const gameLoop = () => {
      update();
      render();
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };
    gameLoop();
  };

  const update = () => {
    if (gameState === 'paused') return;

    setPet(prevPet => {
      const now = Date.now();
      let newPet = { ...prevPet };

      // Energy regeneration over time
      if (now - prevPet.last_fed > 300000) { // 5 minutes
        newPet.energy = Math.max(0, prevPet.energy - 0.5);
      }

      // Happiness decay if neglected
      if (now - prevPet.last_played > 600000) { // 10 minutes
        newPet.happiness = Math.max(0, prevPet.happiness - 0.2);
      }

      return newPet;
    });
  };

  const render = () => {
    const canvas = gameCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw pet
    drawPet(ctx);
    
    // Draw effects
    if (currentActivity === 'breathing') {
      drawBreathingRings(ctx);
    } else if (currentActivity === 'meditation') {
      drawMeditationAura(ctx);
    }
  };

  const drawPet = (ctx: CanvasRenderingContext2D) => {
    const { x, y, size, animation, mood } = pet;
    
    // Choose color based on mood
    const colors: Record<string, string> = {
      happy: '#4ade80',
      sad: '#60a5fa',
      concerned: '#f59e0b',
      supportive: '#8b5cf6',
      protective: '#ef4444',
      joyful: '#f97316',
      neutral: '#6b7280'
    };
    
    ctx.fillStyle = colors[mood] || colors.neutral;
    
    // Draw pet body
    ctx.beginPath();
    ctx.arc(x, y, size/2, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw face
    drawPetFace(ctx, x, y, size, animation, mood);
    
    // Draw bond indicator
    drawBondIndicator(ctx, x, y - size/2 - 20);
  };

  const drawPetFace = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, animation: string, mood: string) => {
    ctx.fillStyle = '#ffffff';
    
    // Eyes
    const eyeSize = size * 0.08;
    const eyeOffset = size * 0.15;
    
    // Left eye
    ctx.beginPath();
    ctx.arc(x - eyeOffset, y - eyeOffset/2, eyeSize, 0, Math.PI * 2);
    ctx.fill();
    
    // Right eye
    ctx.beginPath();
    ctx.arc(x + eyeOffset, y - eyeOffset/2, eyeSize, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye expressions based on mood
    ctx.fillStyle = '#000000';
    if (mood === 'concerned' || mood === 'supportive') {
      // Worried/caring eyes - smaller pupils
      ctx.beginPath();
      ctx.arc(x - eyeOffset, y - eyeOffset/2, eyeSize * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + eyeOffset, y - eyeOffset/2, eyeSize * 0.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Normal eyes
      ctx.beginPath();
      ctx.arc(x - eyeOffset, y - eyeOffset/2, eyeSize * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + eyeOffset, y - eyeOffset/2, eyeSize * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Mouth based on mood
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    switch (mood) {
      case 'happy':
      case 'joyful':
        // Happy smile
        ctx.arc(x, y + eyeOffset, size * 0.2, 0, Math.PI);
        break;
      case 'concerned':
        // Slight frown
        ctx.arc(x, y + eyeOffset * 1.5, size * 0.15, Math.PI, 0);
        break;
      case 'supportive':
        // Gentle smile
        ctx.arc(x, y + eyeOffset, size * 0.15, 0, Math.PI);
        break;
      default:
        // Neutral line
        ctx.moveTo(x - size * 0.1, y + eyeOffset);
        ctx.lineTo(x + size * 0.1, y + eyeOffset);
    }
    ctx.stroke();
  };

  const drawBondIndicator = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    const bondPercentage = pet.bond / 100;
    const heartSize = 8;
    
    // Draw heart outline
    ctx.fillStyle = 'rgba(255, 182, 193, 0.3)';
    drawHeart(ctx, x, y, heartSize);
    
    // Fill based on bond level
    ctx.fillStyle = `rgba(255, 105, 180, ${bondPercentage})`;
    drawHeart(ctx, x, y, heartSize * bondPercentage);
  };

  const drawHeart = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
    ctx.beginPath();
    ctx.moveTo(x, y + size/4);
    ctx.quadraticCurveTo(x - size/2, y - size/4, x - size/4, y);
    ctx.quadraticCurveTo(x, y + size/4, x + size/4, y);
    ctx.quadraticCurveTo(x + size/2, y - size/4, x, y + size/4);
    ctx.fill();
  };

  const drawBreathingRings = (ctx: CanvasRenderingContext2D) => {
    const time = Date.now() * 0.003;
    const centerX = pet.x;
    const centerY = pet.y;
    
    // Draw expanding rings
    for (let i = 0; i < 3; i++) {
      const ringRadius = 60 + (Math.sin(time + i * 0.5) * 20);
      const opacity = 0.3 - (i * 0.1);
      
      ctx.strokeStyle = `rgba(100, 200, 255, ${opacity})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  const drawMeditationAura = (ctx: CanvasRenderingContext2D) => {
    const time = Date.now() * 0.002;
    const centerX = pet.x;
    const centerY = pet.y;
    
    // Gentle pulsing aura
    const auraRadius = 80 + Math.sin(time) * 10;
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, auraRadius);
    gradient.addColorStop(0, 'rgba(147, 51, 234, 0)');
    gradient.addColorStop(1, 'rgba(147, 51, 234, 0.2)');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, auraRadius, 0, Math.PI * 2);
    ctx.fill();
  };

  const startActivity = (activityType: string) => {
    const activity = therapyActivities[activityType];
    if (!activity) return;
    
    // Check if pet has enough energy
    if (pet.energy < activity.energy_cost) {
      showPetMessage("I'm a bit tired right now. Let's rest together for a moment first.");
      return;
    }
    
    // Start the therapeutic activity
    setCurrentActivity(activityType);
    setPet(prev => ({
      ...prev,
      energy: prev.energy - activity.energy_cost,
      animation: activityType === 'breathing' ? 'breathing' : 'idle'
    }));
    
    // Add to activity history
    setActivityHistory(prev => [...prev, activityType]);
    
    switch (activityType) {
      case 'breathing':
        startGuidedBreathing();
        break;
      case 'gratitude':
        startGratitudePractice();
        break;
      case 'meditation':
        startMindfulMoment();
        break;
      case 'exercise':
        startPlayfulExercise();
        break;
      case 'journal':
        startStorySharing();
        break;
    }
  };

  const startGuidedBreathing = () => {
    setPet(prev => ({ ...prev, animation: 'breathing' }));
    let breathCount = 0;
    const totalBreaths = 5;
    
    showPetMessage("Let's breathe together. Watch me and breathe along!");
    
    const breathingCycle = () => {
      if (breathCount >= totalBreaths) {
        completeActivity('breathing', "Great breathing session! I feel more relaxed, how about you?");
        return;
      }
      
      // Inhale phase
      showBreathingInstruction("Breathe in slowly...", 4000);
      
      setTimeout(() => {
        // Exhale phase
        showBreathingInstruction("Now breathe out...", 4000);
        breathCount++;
        
        setTimeout(breathingCycle, 4000);
      }, 4000);
    };
    
    breathingCycle();
  };

  const startGratitudePractice = () => {
    setPet(prev => ({ ...prev, animation: 'happy_walk' }));
    showPetMessage("Let's go on a gratitude walk! Think of three things you're grateful for today.");
    
    let gratitudeCount = 0;
    const gratitudePrompts = [
      "What's something beautiful you've seen recently?",
      "Who is someone who makes you smile?",
      "What's a simple pleasure that brings you joy?"
    ];
    
    const promptUser = () => {
      if (gratitudeCount >= 3) {
        completeActivity('gratitude', "Thank you for sharing! Gratitude makes my heart warm too.");
        return;
      }
      
      showPetMessage(gratitudePrompts[gratitudeCount]);
      
      // Simulate user thinking time
      setTimeout(() => {
        showPetMessage("That's wonderful! I'm grateful for you sharing that with me.");
        gratitudeCount++;
        setTimeout(promptUser, 3000);
      }, 8000);
    };
    
    setTimeout(promptUser, 2000);
  };

  const startMindfulMoment = () => {
    setPet(prev => ({ ...prev, animation: 'meditation' }));
    showPetMessage("Let's have a mindful moment. I'll guide you through a short meditation.");
    
    const steps = [
      { message: "Close your eyes or soften your gaze...", duration: 3000 },
      { message: "Notice three things you can hear right now...", duration: 5000 },
      { message: "Feel your body in this chair or space...", duration: 4000 },
      { message: "Take a moment to appreciate this peaceful moment...", duration: 4000 }
    ];
    
    executeActivitySteps(steps, () => {
      completeActivity('meditation', "That was a beautiful moment of peace we shared.");
    });
  };

  const startPlayfulExercise = () => {
    setPet(prev => ({ ...prev, animation: 'play' }));
    showPetMessage("Let's play! I'll throw an invisible ball and you catch it with movement!");
    
    let catches = 0;
    const totalCatches = 5;
    
    const throwBall = () => {
      if (catches >= totalCatches) {
        completeActivity('exercise', "Great game! I love playing with you!");
        return;
      }
      
      showPetMessage("Here comes the ball! Move your arms to catch it!");
      
      // Simulate catching
      setTimeout(() => {
        showPetMessage("Nice catch! My turn to throw again!");
        catches++;
        setTimeout(throwBall, 2000);
      }, 3000);
    };
    
    setTimeout(throwBall, 1000);
  };

  const startStorySharing = () => {
    setPet(prev => ({ ...prev, animation: 'listening' }));
    showPetMessage("I love story time! Tell me about something good that happened recently, even something small.");
    
    // Simulate listening and responding
    setTimeout(() => {
      showPetMessage("That sounds really meaningful. Thank you for sharing that story with me!");
      completeActivity('journal', "Sharing stories helps us both grow stronger.");
    }, 10000);
  };

  const executeActivitySteps = (steps: { message: string; duration: number }[], onComplete: () => void) => {
    let currentStep = 0;
    
    const executeStep = () => {
      if (currentStep >= steps.length) {
        onComplete();
        return;
      }
      
      showPetMessage(steps[currentStep].message);
      
      setTimeout(() => {
        currentStep++;
        executeStep();
      }, steps[currentStep].duration);
    };
    
    executeStep();
  };

  const completeActivity = (activityType: string, completionMessage: string) => {
    const activity = therapyActivities[activityType];
    
    // Give rewards
    addBond(activity.bond_gain);
    setPet(prev => ({
      ...prev,
      happiness: Math.min(100, prev.happiness + Math.floor(activity.bond_gain / 2)),
      animation: 'happy'
    }));
    
    // Show completion
    showPetMessage(completionMessage);
    
    // Check for achievements
    checkAchievements(activityType);
    
    // Reset activity
    setCurrentActivity(null);
    
    // Update last played time
    setPet(prev => ({
      ...prev,
      last_played: Date.now()
    }));
  };

  const addBond = (amount: number) => {
    setPet(prev => {
      const newBond = Math.min(100, prev.bond + amount);
      let newType = prev.type;
      
      // Pet evolves based on bond level
      if (newBond >= 25 && newBond < 50) {
        newType = 'trusted_friend';
      } else if (newBond >= 50 && newBond < 75) {
        newType = 'healing_companion';
      } else if (newBond >= 75) {
        newType = 'soul_buddy';
      }
      
      return { ...prev, bond: newBond, type: newType };
    });
  };

  const checkAchievements = (activityType: string) => {
    setAchievements(prev => {
      const newAchievements = [...prev];
      
      // Check activity-based achievements
      if (activityType === 'breathing' && !prev.find(a => a.id === 'first_breath')?.unlocked) {
        newAchievements.push({ id: 'first_breath', name: 'First Breath Buddy!', description: 'Complete your first breathing exercise', unlocked: true });
        triggerAchievement('First Breath Buddy!');
      }
      
      if (activityType === 'gratitude' && !prev.find(a => a.id === 'gratitude_master')?.unlocked) {
        newAchievements.push({ id: 'gratitude_master', name: 'Gratitude Master!', description: 'Practice gratitude 5 times', unlocked: true });
        triggerAchievement('Gratitude Master!');
      }
      
      if (activityType === 'meditation' && !prev.find(a => a.id === 'zen_student')?.unlocked) {
        newAchievements.push({ id: 'zen_student', name: 'Zen Student!', description: 'Complete 3 meditation sessions', unlocked: true });
        triggerAchievement('Zen Student!');
      }
      
      // Check bond-based achievements
      if (pet.bond >= 50 && !prev.find(a => a.id === 'best_friend')?.unlocked) {
        newAchievements.push({ id: 'best_friend', name: 'Best Friend Forever!', description: 'Reach 50% bond level', unlocked: true });
        triggerAchievement('Best Friend Forever!');
      }
      
      if (pet.bond >= 75 && !prev.find(a => a.id === 'soul_connection')?.unlocked) {
        newAchievements.push({ id: 'soul_connection', name: 'Soul Connection!', description: 'Reach 75% bond level', unlocked: true });
        triggerAchievement('Soul Connection!');
      }
      
      return newAchievements;
    });
  };

  const showPetMessage = (message: string) => {
    setPetMessage(message);
    setTimeout(() => setPetMessage(''), 5000);
  };

  const showBreathingInstruction = (instruction: string, duration: number) => {
    setBreathingInstruction(instruction);
    setTimeout(() => setBreathingInstruction(''), duration);
  };

  const triggerAchievement = (achievementText: string) => {
    setShowAchievement(achievementText);
    setTimeout(() => setShowAchievement(null), 3000);
  };

  const toggleGameState = () => {
    setGameState(prev => prev === 'playing' ? 'paused' : 'playing');
  };

  const saveProgress = () => {
    const gameData = {
      pet,
      achievements,
      activityHistory,
      lastSave: Date.now()
    };
    
    try {
      localStorage.setItem('healix_moodpet_save', JSON.stringify(gameData));
    } catch (e) {
      console.log('Could not save game progress');
    }
  };

  const loadProgress = () => {
    try {
      const savedData = localStorage.getItem('healix_moodpet_save');
      if (savedData) {
        const gameData = JSON.parse(savedData);
        
        // Merge saved pet data
        setPet(prev => ({ ...prev, ...gameData.pet }));
        setAchievements(gameData.achievements || []);
        setActivityHistory(gameData.activities || []);
        
        return true;
      }
    } catch (e) {
      console.log('Could not load saved game');
    }
    return false;
  };

  const getPetMoodColor = () => {
    const colors: Record<string, string> = {
      happy: '#4ade80',
      sad: '#60a5fa',
      concerned: '#f59e0b',
      supportive: '#8b5cf6',
      protective: '#ef4444',
      joyful: '#f97316',
      neutral: '#6b7280'
    };
    return colors[pet.mood] || colors.neutral;
  };

  return (
    <div className="space-y-8">
      {/* Achievement Popup */}
      {showAchievement && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
          <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-6 rounded-2xl shadow-2xl border-4 border-yellow-300 animate-bounce">
            <div className="flex items-center gap-3">
              <Award className="h-8 w-8" />
              <div>
                <h3 className="text-xl font-bold">🏆 Achievement Unlocked!</h3>
                <p className="text-lg">{showAchievement}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <Card className="shadow-2xl border-2 border-pink-200 bg-gradient-to-br from-pink-50 to-rose-50">
        <CardHeader className="bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-t-lg">
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Heart className="h-6 w-6 text-pink-200" />
            MoodPet Companion
            <Badge variant="secondary" className="ml-auto bg-white/20 text-white">
              {pet.type.replace('_', ' ')}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* 3D Pet Canvas with Emotion Detection */}
            <div className="space-y-6">
              <div className="relative">
                {/* 3D Animal Display */}
                <div className="w-full h-80 border-4 border-pink-200 rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 shadow-xl overflow-hidden">
                  <Canvas camera={{ position: [0, 0, 5] }}>
                    <ambientLight intensity={0.5} />
                    <pointLight position={[10, 10, 10]} />
                    <Animal3D 
                      emotion={pet.detected_emotion || pet.mood} 
                      color={pet.emotion_color || getPetMoodColor()} 
                      animation={pet.animation}
                    />
                    <OrbitControls enableZoom={false} enablePan={false} />
                  </Canvas>
                </div>
                
                {/* Camera Controls */}
                <div className="absolute top-4 right-4 flex gap-2">
                  <Button
                    onClick={cameraEnabled ? stopCamera : startCamera}
                    size="sm"
                    variant={cameraEnabled ? "destructive" : "default"}
                    className="flex items-center gap-2"
                  >
                    {cameraEnabled ? <CameraOff className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
                    {cameraEnabled ? 'Stop' : 'Start'} Camera
                  </Button>
                </div>
                
                {/* Emotion Detection Status */}
                {cameraEnabled && (
                  <div className="absolute top-4 left-4 bg-white/90 p-3 rounded-lg shadow-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-3 h-3 rounded-full ${emotionDetecting ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                      <span className="text-sm font-medium">
                        {emotionDetecting ? 'Detecting Emotions' : 'Camera Ready'}
                      </span>
                    </div>
                    {pet.detected_emotion && (
                      <div className="text-xs text-gray-600">
                        <div>Emotion: <span className="font-semibold capitalize">{pet.detected_emotion}</span></div>
                        <div>Confidence: <span className="font-semibold">{Math.round((pet.emotion_confidence || 0) * 100)}%</span></div>
                      </div>
                    )}
                  </div>
                )}
                
                {/* Hidden camera elements */}
                <video ref={videoRef} autoPlay muted className="hidden" />
                <canvas ref={emotionCanvasRef} className="hidden" />
                
                {petMessage && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white/95 p-4 rounded-xl border-2 border-pink-400 shadow-2xl max-w-xs text-center text-sm font-medium">
                    {petMessage}
                  </div>
                )}
                {breathingInstruction && (
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-2xl shadow-2xl text-center text-xl font-bold min-w-[280px] border-4 border-blue-300">
                    {breathingInstruction}
                  </div>
                )}
              </div>
              
              {/* Pet Stats */}
              <div className="space-y-4 p-6 bg-white/60 rounded-xl border-2 border-pink-200">
                <h3 className="text-lg font-semibold text-gray-800 text-center mb-4">Pet Stats</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Happiness</span>
                      <span className="text-sm font-bold text-pink-600">{pet.happiness}%</span>
                    </div>
                    <Progress value={pet.happiness} className="h-3 bg-pink-100" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Energy</span>
                      <span className="text-sm font-bold text-blue-600">{pet.energy}%</span>
                    </div>
                    <Progress value={pet.energy} className="h-3 bg-blue-100" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Bond</span>
                      <span className="text-sm font-bold text-purple-600">{pet.bond}%</span>
                    </div>
                    <Progress value={pet.bond} className="h-3 bg-purple-100" />
                  </div>
                </div>
              </div>
            </div>

            {/* Activities Panel */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-800">Activities with {pet.name}</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleGameState}
                  className="flex items-center gap-2 border-2 border-pink-300 hover:bg-pink-50"
                >
                  {gameState === 'playing' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {gameState === 'playing' ? 'Pause' : 'Resume'}
                </Button>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                {Object.entries(therapyActivities).map(([key, activity]) => (
                  <Button
                    key={key}
                    onClick={() => startActivity(key)}
                    disabled={pet.energy < activity.energy_cost || currentActivity !== null}
                    className={`justify-start h-auto p-4 text-left transition-all duration-300 ${
                      currentActivity === key 
                        ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg scale-105' 
                        : 'bg-white hover:shadow-lg border-2 border-gray-200 hover:border-pink-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 w-full">
                      <div className={`p-2 rounded-lg ${
                        currentActivity === key ? 'bg-white/20' : `bg-gradient-to-r ${activity.color}`
                      }`}>
                        {activity.icon}
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold">{activity.name}</div>
                        <div className="text-xs opacity-80">{activity.description}</div>
                        <div className="text-xs mt-1">
                          <span className="text-red-500">Energy: {activity.energy_cost}</span> | 
                          <span className="text-green-600"> Bond: +{activity.bond_gain}</span>
                        </div>
                      </div>
                    </div>
                  </Button>
                ))}
              </div>

              {/* Pet Info */}
              <div className="space-y-4 p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200">
                <h3 className="text-lg font-semibold text-gray-800 text-center">Pet Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-4 h-4 rounded-full border-2 border-white shadow-lg"
                      style={{ backgroundColor: getPetMoodColor() }}
                    />
                    <span className="text-sm font-medium">Current Mood: <span className="capitalize">{pet.mood}</span></span>
                  </div>
                  <div className="text-sm text-gray-600 text-center">
                    <Badge variant="secondary" className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                      {pet.type.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                    <div className="text-center">
                      <div className="font-semibold text-purple-600">Empathy</div>
                      <div>{Math.round(pet.empathy_level * 100)}%</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-pink-600">Comfort</div>
                      <div>{Math.round(pet.comfort_ability * 100)}%</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Achievements */}
          <div className="mt-8">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2 text-center justify-center">
              <Star className="h-6 w-6 text-yellow-500" />
              Achievements
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={`p-4 rounded-xl border-2 text-center transition-all duration-300 ${
                    achievement.unlocked
                      ? 'border-yellow-400 bg-gradient-to-r from-yellow-50 to-orange-50 shadow-lg scale-105'
                      : 'border-gray-200 bg-gray-50 opacity-60'
                  }`}
                >
                  <div className="text-2xl mb-2">
                    {achievement.unlocked ? '🏆' : '🔒'}
                  </div>
                  <div className="text-sm font-semibold text-gray-800">
                    {achievement.name}
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {achievement.description}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

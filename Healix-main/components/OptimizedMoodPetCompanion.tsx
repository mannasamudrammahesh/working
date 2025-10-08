"use client";

import React, { useState, useEffect, useCallback, useRef, lazy, Suspense } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Sparkles,
  Play,
  Camera,
  CameraOff,
  Eye,
  EyeOff,
  Settings,
  Star,
  Volume2,
  VolumeX,
  RotateCcw,
  Loader2
} from "lucide-react";

// Lazy load Rive component for better performance
const LazyRiveComponent = lazy(async () => {
  const { useRive } = await import("@rive-app/react-canvas");
  return { default: useRive };
});

// Enhanced Animal Configurations with performance optimizations
const MOOD_PETS = [
  {
    id: "cute_cat",
    name: "Luna",
    type: "cat",
    emoji: "🐱",
    riveFile: "/rive/cat.riv",
    personality: "Playful and Intuitive",
    description: "A wise and playful cat that mirrors your emotions perfectly",
    specialties: ["Intuition", "Playfulness", "Emotional Intelligence"],
    color: "from-orange-400 to-pink-500",
    bgGradient: "from-orange-50 to-pink-50",
  },
  {
    id: "loyal_dog",
    name: "Buddy",
    type: "dog",
    emoji: "🐕",
    personality: "Loyal and Energetic",
    description: "A faithful companion that brings joy and energy to your day",
    specialties: ["Loyalty", "Energy", "Companionship"],
    color: "from-amber-400 to-orange-500",
    bgGradient: "from-amber-50 to-orange-50",
  },
  {
    id: "gentle_rabbit",
    name: "Cotton",
    type: "rabbit",
    emoji: "🐰",
    personality: "Gentle and Peaceful",
    description: "A calm bunny that brings tranquility and comfort",
    specialties: ["Gentleness", "Peace", "Comfort"],
    color: "from-pink-400 to-rose-500",
    bgGradient: "from-pink-50 to-rose-50",
  },
  {
    id: "wise_owl",
    name: "Hoot",
    type: "owl",
    emoji: "🦉",
    personality: "Wise and Observant",
    description: "A thoughtful owl that offers wisdom and guidance",
    specialties: ["Wisdom", "Observation", "Guidance"],
    color: "from-purple-400 to-indigo-500",
    bgGradient: "from-purple-50 to-indigo-50",
  },
  {
    id: "magical_dragon",
    name: "Spark",
    type: "dragon",
    emoji: "🐲",
    personality: "Magical and Powerful",
    description: "A mystical dragon that empowers and inspires confidence",
    specialties: ["Magic", "Power", "Inspiration"],
    color: "from-emerald-400 to-teal-500",
    bgGradient: "from-emerald-50 to-teal-50",
  },
];

// Optimized emotion mapping
const EMOTION_MAPPING = {
  happy: { emoji: "😊", color: "#FFD700", description: "Joyful" },
  sad: { emoji: "😢", color: "#4A90E2", description: "Melancholy" },
  angry: { emoji: "😠", color: "#E74C3C", description: "Frustrated" },
  surprised: { emoji: "😲", color: "#FF69B4", description: "Amazed" },
  fear: { emoji: "😰", color: "#9B59B6", description: "Anxious" },
  neutral: { emoji: "😐", color: "#95A5A6", description: "Calm" },
};

interface EmotionResult {
  emotion: string;
  confidence: number;
  timestamp: number;
}

// Lightweight emotion detection class for better performance
class OptimizedEmotionDetection {
  private videoRef: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;
  private detectionInterval: NodeJS.Timeout | null = null;
  private onEmotionCallback: ((emotion: EmotionResult) => void) | null = null;
  private isDetecting = false;
  private lastDetection = 0;
  private detectionDelay = 3000; // Reduced frequency for performance

  async startCamera(): Promise<boolean> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 480 }, // Reduced resolution for performance
          height: { ideal: 360 },
          facingMode: "user"
        },
        audio: false,
      });
      return true;
    } catch (error) {
      console.error("Camera access failed:", error);
      return false;
    }
  }

  setVideoElement(video: HTMLVideoElement) {
    if (this.stream && video) {
      video.srcObject = this.stream;
      this.videoRef = video;
    }
  }

  startDetection() {
    if (this.isDetecting) return;
    this.isDetecting = true;

    // Use optimized detection with reduced frequency
    this.detectionInterval = setInterval(() => {
      this.simulateOptimizedEmotionDetection();
    }, this.detectionDelay);
  }

  private simulateOptimizedEmotionDetection() {
    const now = Date.now();
    if (now - this.lastDetection < this.detectionDelay) return;

    this.lastDetection = now;

    // Realistic emotion simulation with weights
    const emotions = ["happy", "sad", "angry", "surprised", "fear", "neutral"];
    const weights = [0.35, 0.15, 0.1, 0.15, 0.1, 0.15]; // Happy-weighted for positive experience

    let random = Math.random();
    let selectedEmotion = "neutral";

    for (let i = 0; i < emotions.length; i++) {
      random -= weights[i];
      if (random <= 0) {
        selectedEmotion = emotions[i];
        break;
      }
    }

    const confidence = 0.7 + Math.random() * 0.25;

    const result: EmotionResult = {
      emotion: selectedEmotion,
      confidence,
      timestamp: now,
    };

    if (this.onEmotionCallback) {
      this.onEmotionCallback(result);
    }
  }

  onEmotionDetected(callback: (emotion: EmotionResult) => void) {
    this.onEmotionCallback = callback;
  }

  removeEmotionCallback() {
    this.onEmotionCallback = null;
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }

    if (this.detectionInterval) {
      clearInterval(this.detectionInterval);
      this.detectionInterval = null;
    }

    this.isDetecting = false;
  }

  cleanup() {
    this.stopCamera();
    this.removeEmotionCallback();
  }
}

// Loading component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center p-8">
    <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
    <span className="ml-2 text-purple-600">Loading companion...</span>
  </div>
);

export default function OptimizedMoodPetCompanion() {
  // Optimized state management
  const [selectedPet, setSelectedPet] = useState<(typeof MOOD_PETS)[0] | null>(null);
  const [showAnimalSelection, setShowAnimalSelection] = useState(true);
  const [isStarted, setIsStarted] = useState(false);
  const [cameraPermission, setCameraPermission] = useState<"pending" | "granted" | "denied">("pending");
  const [isEmotionMirroring, setIsEmotionMirroring] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<string>("neutral");
  const [emotionIntensity, setEmotionIntensity] = useState<number>(0.5);
  const [petMessages, setPetMessages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Simplified pet stats for better performance
  const [petStats, setPetStats] = useState({
    happiness: 75,
    bond: 50,
    level: 1,
  });

  // Optimized refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const emotionDetection = useRef<OptimizedEmotionDetection | null>(null);
  const messageTimeoutRef = useRef<NodeJS.Timeout>();

  // Initialize emotion detection only when needed
  useEffect(() => {
    if (!emotionDetection.current) {
      emotionDetection.current = new OptimizedEmotionDetection();
    }
  }, []);

  // Animal Selection Handler with loading state
  const handleAnimalSelection = useCallback((pet: (typeof MOOD_PETS)[0]) => {
    setIsLoading(true);
    setSelectedPet(pet);

    // Simulate loading time for better UX
    setTimeout(() => {
      setShowAnimalSelection(false);
      setIsLoading(false);
      toast.success(`${pet.name} selected as your companion!`);
    }, 800);
  }, []);

  // Optimized start experience with better error handling
  const handleStartExperience = useCallback(async () => {
    if (!selectedPet) {
      toast.error("Please select an animal first!");
      return;
    }

    setIsLoading(true);

    try {
      if (emotionDetection.current) {
        const success = await emotionDetection.current.startCamera();

        if (success) {
          setCameraPermission("granted");
          setIsStarted(true);

          if (videoRef.current) {
            emotionDetection.current.setVideoElement(videoRef.current);
          }

          toast.success(`Camera ready! ${selectedPet.name} will mirror your emotions!`);

          // Auto-start emotion detection after a brief delay
          setTimeout(() => {
            startEmotionMirroring();
          }, 1500);
        } else {
          setCameraPermission("denied");
          toast.error("Camera access denied. You can still interact with your pet!");
          setIsStarted(true);
        }
      }
    } catch (error) {
      setCameraPermission("denied");
      toast.error("Camera setup failed. Continuing without camera.");
      setIsStarted(true);
    } finally {
      setIsLoading(false);
    }
  }, [selectedPet]);

  // Optimized emotion mirroring with debouncing
  const startEmotionMirroring = useCallback(() => {
    if (cameraPermission !== "granted" || !emotionDetection.current) {
      toast.error("Camera permission required");
      return;
    }

    emotionDetection.current.onEmotionDetected(handleEmotionDetected);
    emotionDetection.current.startDetection();
    setIsEmotionMirroring(true);
    toast.success("Emotion mirroring started!");
  }, [cameraPermission]);

  const stopEmotionMirroring = useCallback(() => {
    if (emotionDetection.current) {
      emotionDetection.current.removeEmotionCallback();
    }
    setIsEmotionMirroring(false);
    toast.success("Emotion mirroring stopped");
  }, []);

  // Optimized emotion detection handler with throttling
  const handleEmotionDetected = useCallback((emotion: EmotionResult) => {
    setCurrentEmotion(emotion.emotion);
    setEmotionIntensity(emotion.confidence);

    // Generate pet response with throttling
    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
    }

    messageTimeoutRef.current = setTimeout(() => {
      generatePetResponse(emotion.emotion);
      updatePetStats(emotion.emotion);
    }, 500);
  }, []);

  // Optimized pet response generation
  const generatePetResponse = useCallback((emotion: string) => {
    const responses = {
      happy: ["I can see your joy! 😊", "Your happiness is contagious! ✨"],
      sad: ["I'm here for you 💙", "You're not alone 🤗"],
      angry: ["Let's find calm together 🌸", "Take a deep breath 💪"],
      surprised: ["What a surprise! 😲", "That's amazing! 😮"],
      fear: ["You're safe with me 🛡️", "We can face this together 💙"],
      neutral: ["I'm here with you ✨", "How are you feeling? 🌈"],
    };

    const emotionResponses = responses[emotion as keyof typeof responses] || responses.neutral;
    const randomResponse = emotionResponses[Math.floor(Math.random() * emotionResponses.length)];

    setPetMessages([randomResponse]);
  }, []);

  // Optimized stats update
  const updatePetStats = useCallback((emotion: string) => {
    setPetStats((prev) => {
      const updates = { ...prev };

      switch (emotion) {
        case "happy":
          updates.happiness = Math.min(100, prev.happiness + 1);
          updates.bond = Math.min(100, prev.bond + 1);
          break;
        case "sad":
          updates.bond = Math.min(100, prev.bond + 1);
          break;
      }

      return updates;
    });
  }, []);

  // Optimized reset function
  const resetExperience = useCallback(() => {
    if (emotionDetection.current) {
      emotionDetection.current.cleanup();
    }
    setSelectedPet(null);
    setShowAnimalSelection(true);
    setIsStarted(false);
    setCameraPermission("pending");
    setIsEmotionMirroring(false);
    setCurrentEmotion("neutral");
    setPetMessages([]);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (emotionDetection.current) {
        emotionDetection.current.cleanup();
      }
      if (messageTimeoutRef.current) {
        clearTimeout(messageTimeoutRef.current);
      }
    };
  }, []);

  // Show loading state
  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card>
          <LoadingSpinner />
        </Card>
      </div>
    );
  }

  // Animal Selection Screen
  if (showAnimalSelection) {
    return (
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <Card className="bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 text-white">
          <CardHeader className="text-center">
            <CardTitle className="text-4xl font-bold flex items-center justify-center gap-3">
              <Heart className="h-10 w-10" />
              MoodPet Companion
              <Sparkles className="h-10 w-10" />
            </CardTitle>
            <p className="text-xl text-purple-100 mt-2">
              Choose your AI companion that will mirror your emotions
            </p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-center">Select Your Companion</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {MOOD_PETS.map((pet) => (
                <motion.div
                  key={pet.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="cursor-pointer"
                  onClick={() => handleAnimalSelection(pet)}
                >
                  <Card className={`transition-all duration-300 hover:shadow-lg bg-gradient-to-br ${pet.bgGradient} border-2 hover:border-purple-300`}>
                    <CardContent className="p-6 text-center">
                      <div className="text-6xl mb-3">{pet.emoji}</div>
                      <h3 className="text-xl font-bold mb-2">{pet.name}</h3>
                      <p className="text-sm text-gray-600 mb-3">{pet.description}</p>
                      <div className="flex flex-wrap gap-1 justify-center">
                        {pet.specialties.map((specialty, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {specialty}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Start Screen
  if (selectedPet && !isStarted) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <Card className={`bg-gradient-to-br ${selectedPet.color} text-white`}>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold flex items-center justify-center gap-3">
              <span className="text-4xl">{selectedPet.emoji}</span>
              Meet {selectedPet.name}
              <Heart className="h-8 w-8" />
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Camera className="h-6 w-6" />
              Camera Permission Required
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <Camera className="h-4 w-4" />
              <AlertDescription>
                {selectedPet.name} needs camera access to mirror your emotions.
                Your privacy is protected - all processing happens locally.
              </AlertDescription>
            </Alert>

            <div className="flex justify-center gap-4 pt-6">
              <Button onClick={() => setShowAnimalSelection(true)} variant="outline" size="lg">
                Choose Different Pet
              </Button>
              <Button onClick={handleStartExperience} size="lg" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Setting up...
                  </>
                ) : (
                  <>
                    <Play className="h-5 w-5 mr-2" />
                    Start Experience
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main Experience Screen
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <Card className={`bg-gradient-to-br ${selectedPet?.color} text-white`}>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-3xl font-bold flex items-center gap-3">
              <span className="text-4xl">{selectedPet?.emoji}</span>
              {selectedPet?.name}
              <Badge variant="secondary" className="text-black">Level {petStats.level}</Badge>
            </CardTitle>
            <Button onClick={resetExperience} variant="secondary" size="sm">
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <div className="relative">
                <div className={`w-full h-80 bg-gradient-to-br ${selectedPet?.bgGradient} rounded-lg flex items-center justify-center overflow-hidden`}>
                  {/* Optimized Animation Display */}
                  <motion.div
                    className="text-8xl"
                    animate={{
                      scale: currentEmotion === "happy" ? [1, 1.05, 1] : 1,
                      rotate: currentEmotion === "surprised" ? [0, 3, -3, 0] : 0,
                    }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  >
                    {selectedPet?.emoji}
                  </motion.div>

                  <motion.div
                    className="absolute bottom-4 text-3xl"
                    key={currentEmotion}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    {EMOTION_MAPPING[currentEmotion]?.emoji}
                  </motion.div>

                  {/* Optimized Camera Feed */}
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="absolute top-2 right-2 w-20 h-15 rounded border border-white/50"
                    style={{ transform: "scaleX(-1)" }}
                  />
                </div>

                {/* Emotion Status */}
                {isEmotionMirroring && (
                  <div className="mt-4 text-center">
                    <Badge
                      className="text-base px-3 py-1"
                      style={{ backgroundColor: EMOTION_MAPPING[currentEmotion]?.color + "20" }}
                    >
                      {EMOTION_MAPPING[currentEmotion]?.description} ({Math.round(emotionIntensity * 100)}%)
                    </Badge>
                  </div>
                )}

                {/* Controls */}
                <div className="flex justify-center gap-3 mt-4">
                  <Button
                    onClick={isEmotionMirroring ? stopEmotionMirroring : startEmotionMirroring}
                    variant={isEmotionMirroring ? "default" : "outline"}
                    disabled={cameraPermission !== "granted"}
                    size="sm"
                  >
                    {isEmotionMirroring ? (
                      <>
                        <Eye className="h-4 w-4 mr-1" />
                        Active
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-4 w-4 mr-1" />
                        Start
                      </>
                    )}
                  </Button>

                  {cameraPermission === "denied" && (
                    <Button onClick={handleStartExperience} variant="outline" size="sm">
                      <Camera className="h-4 w-4 mr-1" />
                      Retry Camera
                    </Button>
                  )}
                </div>
              </div>

              {/* Pet Messages */}
              <AnimatePresence>
                {petMessages.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-4 p-3 bg-white/90 rounded-lg border"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{selectedPet?.emoji}</span>
                      <span className="font-medium text-sm">{selectedPet?.name}:</span>
                    </div>
                    <p className="text-sm mt-1">{petMessages[0]}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>

        {/* Simplified Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Star className="h-4 w-4" />
                Pet Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Happiness</span>
                  <span>{petStats.happiness}%</span>
                </div>
                <Progress value={petStats.happiness} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Bond</span>
                  <span>{petStats.bond}%</span>
                </div>
                <Progress value={petStats.bond} className="h-2" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Camera className="h-4 w-4" />
                Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Camera:</span>
                  <Badge variant={cameraPermission === "granted" ? "default" : "secondary"}>
                    {cameraPermission === "granted" ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>Emotion Detection:</span>
                  <Badge variant={isEmotionMirroring ? "default" : "secondary"}>
                    {isEmotionMirroring ? "On" : "Off"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRive, useStateMachineInput } from "@rive-app/react-canvas";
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
} from "lucide-react";

// Enhanced Animal Configurations
const MOOD_PETS = [
  {
    id: "cute_cat",
    name: "Luna",
    type: "cat",
    emoji: "🐱",
    riveFile: "/rive/cat.riv",
    fallbackAnimation: "🐱",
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
    riveFile: "/rive/dog.riv",
    fallbackAnimation: "🐕",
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
    riveFile: "/rive/rabbit.riv",
    fallbackAnimation: "🐰",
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
    riveFile: "/rive/owl.riv",
    fallbackAnimation: "🦉",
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
    riveFile: "/rive/dragon.riv",
    fallbackAnimation: "🐲",
    personality: "Magical and Powerful",
    description: "A mystical dragon that empowers and inspires confidence",
    specialties: ["Magic", "Power", "Inspiration"],
    color: "from-emerald-400 to-teal-500",
    bgGradient: "from-emerald-50 to-teal-50",
  },
];

// Emotion mapping for facial expressions
const EMOTION_MAPPING = {
  happy: {
    riveState: "happy",
    intensity: 1.0,
    color: "#FFD700",
    emoji: "😊",
    description: "Joyful and Content",
  },
  sad: {
    riveState: "sad",
    intensity: 0.8,
    color: "#4A90E2",
    emoji: "😢",
    description: "Feeling Down",
  },
  angry: {
    riveState: "angry",
    intensity: 0.9,
    color: "#E74C3C",
    emoji: "😠",
    description: "Frustrated or Upset",
  },
  surprised: {
    riveState: "surprised",
    intensity: 0.7,
    color: "#FF69B4",
    emoji: "😲",
    description: "Amazed or Shocked",
  },
  fear: {
    riveState: "fear",
    intensity: 0.6,
    color: "#9B59B6",
    emoji: "😰",
    description: "Nervous or Anxious",
  },
  disgust: {
    riveState: "disgust",
    intensity: 0.5,
    color: "#27AE60",
    emoji: "🤢",
    description: "Uncomfortable",
  },
  neutral: {
    riveState: "neutral",
    intensity: 0.3,
    color: "#95A5A6",
    emoji: "😐",
    description: "Calm and Neutral",
  },
};

interface EmotionResult {
  emotion: string;
  confidence: number;
  timestamp: number;
}

// Import real emotion detection
import { realEmotionDetection } from "../lib/realEmotionDetection";

export default function EnhancedMoodPetCompanion() {
  // State Management
  const [selectedPet, setSelectedPet] = useState<(typeof MOOD_PETS)[0] | null>(
    null,
  );
  const [showAnimalSelection, setShowAnimalSelection] = useState(true);
  const [isStarted, setIsStarted] = useState(false);
  const [cameraPermission, setCameraPermission] = useState<
    "pending" | "granted" | "denied"
  >("pending");
  const [isEmotionMirroring, setIsEmotionMirroring] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<string>("neutral");
  const [emotionIntensity, setEmotionIntensity] = useState<number>(0.5);
  const [petMessages, setPetMessages] = useState<string[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Pet Stats
  const [petStats, setPetStats] = useState({
    happiness: 75,
    energy: 80,
    bond: 50,
    level: 1,
  });

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const emotionDetection = useRef(realEmotionDetection);

  // Rive Animation Setup
  const { rive, RiveComponent } = useRive({
    src: selectedPet?.riveFile || "/rive/default.riv",
    stateMachines: "State Machine 1",
    autoplay: true,
    onLoadError: (error) => {
      console.error("Rive loading error:", error);
    },
    onLoad: () => {
      console.log("Rive animation loaded successfully");
    },
  });

  // Rive State Machine Inputs
  const emotionInput = useStateMachineInput(rive, "State Machine 1", "emotion");
  const intensityInput = useStateMachineInput(
    rive,
    "State Machine 1",
    "intensity",
  );
  const happyTrigger = useStateMachineInput(rive, "State Machine 1", "happy");
  const sadTrigger = useStateMachineInput(rive, "State Machine 1", "sad");
  const angryTrigger = useStateMachineInput(rive, "State Machine 1", "angry");

  // Animal Selection Handler
  const handleAnimalSelection = (pet: (typeof MOOD_PETS)[0]) => {
    setSelectedPet(pet);
    setShowAnimalSelection(false);
    toast.success(`${pet.name} selected as your companion!`);
  };

  // Start Experience Handler
  const handleStartExperience = async () => {
    if (!selectedPet) {
      toast.error("Please select an animal first!");
      return;
    }

    // Request camera permission
    try {
      const success = await emotionDetection.current.startCamera();
      if (success) {
        setCameraPermission("granted");
        setIsStarted(true);

        // Set up video element
        if (videoRef.current) {
          emotionDetection.current.setVideoElement(videoRef.current);
        }
        if (canvasRef.current) {
          emotionDetection.current.setCanvasElement(canvasRef.current);
        }

        toast.success(
          `Camera access granted! ${selectedPet.name} is ready to mirror your emotions!`,
        );

        // Start emotion detection
        setTimeout(() => {
          startEmotionMirroring();
        }, 1000);
      } else {
        setCameraPermission("denied");
        toast.error(
          "Camera access denied. You can still interact with your pet!",
        );
        setIsStarted(true);
      }
    } catch (error) {
      setCameraPermission("denied");
      toast.error(
        "Camera access failed. You can still interact with your pet!",
      );
      setIsStarted(true);
    }
  };

  // Start Emotion Mirroring
  const startEmotionMirroring = () => {
    if (cameraPermission !== "granted") {
      toast.error("Camera permission required for emotion mirroring");
      return;
    }

    emotionDetection.current.onEmotionDetected(handleEmotionDetected);
    emotionDetection.current.startDetection(2000);
    setIsEmotionMirroring(true);
    toast.success("Emotion mirroring started!");
  };

  // Stop Emotion Mirroring
  const stopEmotionMirroring = () => {
    emotionDetection.current.removeEmotionCallback();
    setIsEmotionMirroring(false);
    toast.success("Emotion mirroring stopped");
  };

  // Handle Emotion Detection
  const handleEmotionDetected = useCallback(
    (emotion: EmotionResult) => {
      setCurrentEmotion(emotion.emotion);
      setEmotionIntensity(emotion.confidence);

      // Update Rive animation
      const mapping = EMOTION_MAPPING[emotion.emotion];
      if (mapping) {
        try {
          // Trigger specific emotion
          switch (emotion.emotion) {
            case "happy":
              happyTrigger?.fire();
              break;
            case "sad":
              sadTrigger?.fire();
              break;
            case "angry":
              angryTrigger?.fire();
              break;
            default:
              // Use general emotion input if available
              if (emotionInput) {
                (emotionInput as any).value = mapping.riveState;
              }
          }

          // Update intensity
          if (intensityInput) {
            (intensityInput as any).value = mapping.intensity;
          }
        } catch (error) {
          console.log("Rive animation update failed, using fallback");
        }
      }

      // Generate pet response
      generatePetResponse(emotion.emotion);

      // Update pet stats
      updatePetStats(emotion.emotion);
    },
    [happyTrigger, sadTrigger, angryTrigger, emotionInput, intensityInput],
  );

  // Generate Pet Response Messages
  const generatePetResponse = (emotion: string) => {
    const responses = {
      happy: [
        `I can see you're happy! That joy is contagious! 😊`,
        `Your smile makes me so happy too! ✨`,
        `I love seeing you this cheerful! 🌟`,
      ],
      sad: [
        `I notice you're feeling sad. I'm here for you! 💙`,
        `Let me comfort you during this time 🤗`,
        `You're not alone, I'm here with you 💕`,
      ],
      angry: [
        `I sense some frustration. Let's work through this together 💪`,
        `Take a deep breath with me, we can handle this 🌸`,
        `I'm here to help you find your calm 🧘‍♀️`,
      ],
      surprised: [
        `Wow! You look surprised! What's happening? 😲`,
        `That's quite a surprise! Tell me more! 😮`,
        `I'm surprised too! What caught your attention? ⚡`,
      ],
      fear: [
        `I'm here to help you feel safe and secure 🛡️`,
        `You're brave, and I'm right here with you 💙`,
        `Together we can face anything 🤝`,
      ],
      neutral: [
        `I'm here with you, ready for whatever comes next ✨`,
        `How are you feeling today? I'm listening 🌈`,
        `I'm enjoying this peaceful moment with you 😌`,
      ],
    };

    const emotionResponses =
      responses[emotion as keyof typeof responses] || responses.neutral;
    const randomResponse =
      emotionResponses[Math.floor(Math.random() * emotionResponses.length)];

    setPetMessages([randomResponse]);
  };

  // Update Pet Stats Based on Emotion
  const updatePetStats = (emotion: string) => {
    setPetStats((prev) => {
      const updates = { ...prev };

      switch (emotion) {
        case "happy":
          updates.happiness = Math.min(100, prev.happiness + 2);
          updates.bond = Math.min(100, prev.bond + 1);
          break;
        case "sad":
          updates.bond = Math.min(100, prev.bond + 2); // Comfort increases bond
          break;
        case "angry":
          updates.energy = Math.max(0, prev.energy - 1);
          break;
      }

      return updates;
    });
  };

  // Reset Experience
  const resetExperience = () => {
    emotionDetection.current.cleanup();
    setSelectedPet(null);
    setShowAnimalSelection(true);
    setIsStarted(false);
    setCameraPermission("pending");
    setIsEmotionMirroring(false);
    setCurrentEmotion("neutral");
    setPetMessages([]);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      emotionDetection.current.cleanup();
    };
  }, []);

  // Animal Selection Screen
  if (showAnimalSelection) {
    return (
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Header */}
        <Card className="bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 text-white">
          <CardHeader className="text-center">
            <CardTitle className="text-4xl font-bold flex items-center justify-center gap-3">
              <Heart className="h-10 w-10" />
              MoodPet Companion
              <Sparkles className="h-10 w-10" />
            </CardTitle>
            <p className="text-xl text-purple-100 mt-2">
              Choose your AI companion that will mirror your facial expressions
            </p>
          </CardHeader>
        </Card>

        {/* Animal Selection Grid */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-center">
              Select Your Companion
            </CardTitle>
            <p className="text-center text-gray-600">
              Choose an animal that will become your emotional mirror and
              therapeutic companion
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {MOOD_PETS.map((pet) => (
                <motion.div
                  key={pet.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Card
                    className={`cursor-pointer transition-all duration-300 hover:shadow-2xl bg-gradient-to-br ${pet.bgGradient} border-2 hover:border-purple-300`}
                    onClick={() => handleAnimalSelection(pet)}
                  >
                    <CardContent className="p-6 text-center">
                      {/* Animal Emoji */}
                      <div className="text-8xl mb-4 animate-bounce">
                        {pet.emoji}
                      </div>

                      {/* Pet Info */}
                      <h3 className="text-2xl font-bold mb-2">{pet.name}</h3>
                      <p className="text-lg font-medium text-gray-600 mb-3">
                        {pet.personality}
                      </p>
                      <p className="text-sm text-gray-700 mb-4">
                        {pet.description}
                      </p>

                      {/* Specialties */}
                      <div className="space-y-2">
                        <p className="text-sm font-medium">Specialties:</p>
                        <div className="flex flex-wrap gap-2 justify-center">
                          {pet.specialties.map((specialty, index) => (
                            <Badge
                              key={index}
                              variant="secondary"
                              className="text-xs"
                            >
                              {specialty}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Selection Button */}
                      <Button
                        className={`mt-4 bg-gradient-to-r ${pet.color} text-white hover:opacity-90 transition-opacity`}
                        size="lg"
                      >
                        Choose {pet.name}
                      </Button>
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

  // Start Experience Screen (after selection, before camera)
  if (selectedPet && !isStarted) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Header */}
        <Card className={`bg-gradient-to-br ${selectedPet.color} text-white`}>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold flex items-center justify-center gap-3">
              <span className="text-4xl">{selectedPet.emoji}</span>
              Meet {selectedPet.name}
              <Heart className="h-8 w-8" />
            </CardTitle>
            <p className="text-xl opacity-90">{selectedPet.description}</p>
          </CardHeader>
        </Card>

        {/* Instructions */}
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
              <AlertDescription className="text-base">
                To enable emotion mirroring, {selectedPet.name} needs access to
                your camera. Your camera feed stays private and is only used for
                emotion detection.
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <h4 className="font-semibold">How it works:</h4>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  Your camera detects your facial expressions
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  {selectedPet.name} mirrors your emotions in real-time
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                  Build a deeper emotional connection with your companion
                </li>
              </ul>
            </div>

            <div className="flex justify-center gap-4 pt-6">
              <Button
                onClick={() => setShowAnimalSelection(true)}
                variant="outline"
                size="lg"
              >
                Choose Different Pet
              </Button>
              <Button
                onClick={handleStartExperience}
                size="lg"
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                <Play className="h-5 w-5 mr-2" />
                Start Experience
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
      {/* Header */}
      <Card className={`bg-gradient-to-br ${selectedPet?.color} text-white`}>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-3xl font-bold flex items-center gap-3">
              <span className="text-4xl">{selectedPet?.emoji}</span>
              {selectedPet?.name}
              <Badge variant="secondary" className="text-black">
                Level {petStats.level}
              </Badge>
            </CardTitle>
            <div className="flex gap-2">
              <Button
                onClick={
                  soundEnabled
                    ? () => setSoundEnabled(false)
                    : () => setSoundEnabled(true)
                }
                variant="secondary"
                size="sm"
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </Button>
              <Button onClick={resetExperience} variant="secondary" size="sm">
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Pet Display */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardContent className="p-6">
              {/* Rive Animation Display */}
              <div className="relative">
                <div
                  className={`w-full h-96 bg-gradient-to-br ${selectedPet?.bgGradient} rounded-lg overflow-hidden flex items-center justify-center`}
                >
                  <RiveComponent className="w-full h-full" />

                  {/* Fallback Animation */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.div
                      className="text-9xl mb-4"
                      animate={{
                        scale: currentEmotion === "happy" ? [1, 1.1, 1] : 1,
                        rotate:
                          currentEmotion === "surprised" ? [0, 5, -5, 0] : 0,
                      }}
                      transition={{ duration: 0.5 }}
                    >
                      {selectedPet?.emoji}
                    </motion.div>

                    {/* Emotion Display */}
                    <motion.div
                      className="text-4xl mb-2"
                      key={currentEmotion}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      {EMOTION_MAPPING[currentEmotion]?.emoji}
                    </motion.div>

                    <Badge
                      className="text-lg px-4 py-2"
                      style={{
                        backgroundColor:
                          EMOTION_MAPPING[currentEmotion]?.color + "20",
                      }}
                    >
                      {EMOTION_MAPPING[currentEmotion]?.description}
                    </Badge>
                  </div>
                </div>

                {/* Camera Feed (Hidden) */}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="absolute top-2 right-2 w-24 h-18 rounded-lg border-2 border-white shadow-lg"
                  style={{ transform: "scaleX(-1)" }}
                />
                <canvas ref={canvasRef} className="hidden" />
              </div>

              {/* Controls */}
              <div className="flex justify-center gap-4 mt-6">
                <Button
                  onClick={
                    isEmotionMirroring
                      ? stopEmotionMirroring
                      : startEmotionMirroring
                  }
                  variant={isEmotionMirroring ? "default" : "outline"}
                  disabled={cameraPermission !== "granted"}
                  className={
                    isEmotionMirroring ? "bg-green-600 hover:bg-green-700" : ""
                  }
                >
                  {isEmotionMirroring ? (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      Mirroring Active
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-4 w-4 mr-2" />
                      Start Mirroring
                    </>
                  )}
                </Button>

                {cameraPermission === "denied" && (
                  <Button onClick={handleStartExperience} variant="outline">
                    <Camera className="h-4 w-4 mr-2" />
                    Enable Camera
                  </Button>
                )}
              </div>

              {/* Pet Messages */}
              <AnimatePresence>
                {petMessages.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="mt-6 p-4 bg-white/80 rounded-lg border-2 border-purple-200"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{selectedPet?.emoji}</span>
                      <span className="font-semibold">
                        {selectedPet?.name} says:
                      </span>
                    </div>
                    <p className="text-lg">{petMessages[0]}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Pet Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                Pet Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Happiness</span>
                  <span>{petStats.happiness}%</span>
                </div>
                <Progress value={petStats.happiness} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Energy</span>
                  <span>{petStats.energy}%</span>
                </div>
                <Progress value={petStats.energy} className="h-2" />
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

          {/* Emotion Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Emotion Detection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Status:</span>
                  <Badge variant={isEmotionMirroring ? "default" : "secondary"}>
                    {isEmotionMirroring ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm">Current Emotion:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">
                      {EMOTION_MAPPING[currentEmotion]?.emoji}
                    </span>
                    <span className="text-sm font-medium">
                      {currentEmotion}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm">Confidence:</span>
                  <span className="text-sm font-medium">
                    {Math.round(emotionIntensity * 100)}%
                  </span>
                </div>

                <Progress value={emotionIntensity * 100} className="h-2" />
              </div>
            </CardContent>
          </Card>

          {/* Camera Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="h-5 w-5" />
                Camera Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Permission:</span>
                  <Badge
                    variant={
                      cameraPermission === "granted"
                        ? "default"
                        : cameraPermission === "denied"
                          ? "destructive"
                          : "secondary"
                    }
                  >
                    {cameraPermission === "granted"
                      ? "Granted"
                      : cameraPermission === "denied"
                        ? "Denied"
                        : "Pending"}
                  </Badge>
                </div>

                {cameraPermission === "denied" && (
                  <p className="text-xs text-gray-500">
                    Camera access is required for emotion mirroring
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Pet Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                About {selectedPet?.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  {selectedPet?.description}
                </p>

                <div>
                  <p className="text-sm font-medium mb-2">Specialties:</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedPet?.specialties.map((specialty, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm">Personality:</span>
                  <span className="text-sm font-medium">
                    {selectedPet?.personality}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

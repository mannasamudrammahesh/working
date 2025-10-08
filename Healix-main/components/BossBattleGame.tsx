"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { toast } from 'react-hot-toast';
import { exerciseDetector, ExerciseMetrics } from '@/lib/exerciseDetection';
import { 
  Sword, 
  Shield, 
  Heart, 
  Zap, 
  Target, 
  Timer, 
  Camera,
  Activity,
  Brain,
  Sparkles,
  TrendingUp,
  Eye,
  Rotate3D,
  ArrowUp,
  Wind,
  CameraOff,
  Trophy,
  CheckCircle,
  Play,
  Star,
  type LucideIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MentalHealthIssue {
  id: string;
  name: string;
  description: string;
  emoji: string;
  color: string;
  challengeHp: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

interface MentalHealthTask {
  id: string;
  name: string;
  description: string;
  type: 'breathing' | 'meditation' | 'affirmation' | 'visualization' | 'grounding';
  duration: number;
  instructions: string[];
  damage: number;
  icon: LucideIcon;
  requiresCamera: boolean;
}

interface GameState {
  phase: 'issue-selection' | 'preparation' | 'battle' | 'task' | 'victory' | 'defeat';
  playerHealth: number;
  challengeHealth: number;
  currentTask: MentalHealthTask | null;
  taskTimer: number;
  score: number;
  completedTasks: string[];
  availableTasks: MentalHealthTask[];
  cameraEnabled: boolean;
  breathingScore: number;
  breathingRate: number;
  isBreathingDetected: boolean;
  selectedIssue: MentalHealthIssue | null;
  streakCount: number;
}

const MENTAL_HEALTH_ISSUES: MentalHealthIssue[] = [
  {
    id: 'anxiety',
    name: 'Anxiety Shadow',
    description: 'Overcome anxiety through mindful practices',
    emoji: '😰',
    color: 'from-red-500 to-orange-500',
    challengeHp: 100,
    difficulty: 'beginner'
  },
  {
    id: 'depression',
    name: 'Depression Cloud',
    description: 'Lift the fog of depression with positive actions',
    emoji: '😔',
    color: 'from-blue-600 to-purple-600',
    challengeHp: 150,
    difficulty: 'advanced'
  },
  {
    id: 'stress',
    name: 'Stress Demon',
    description: 'Battle daily stress with calming techniques',
    emoji: '😤',
    color: 'from-yellow-500 to-red-500',
    challengeHp: 100,
    difficulty: 'beginner'
  }
];

const MENTAL_HEALTH_TASKS: MentalHealthTask[] = [
  {
    id: 'deep-breathing',
    name: 'Deep Breathing Exercise',
    description: 'Take 10 deep breaths while AI monitors your chest expansion',
    type: 'breathing',
    duration: 60,
    instructions: ['Sit comfortably with your back straight', 'Inhale slowly through your nose for 4 counts', 'Hold your breath for 4 counts', 'Exhale slowly through your mouth for 6 counts'],
    damage: 15,
    requiresCamera: true,
    icon: Activity
  },
  {
    id: 'shoulder-rolls',
    name: 'Shoulder Tension Release',
    description: 'Perform shoulder rolls to release stress and tension',
    type: 'meditation',
    duration: 30,
    instructions: ['Sit or stand with arms at your sides', 'Slowly roll shoulders forward 5 times', 'Slowly roll shoulders backward 5 times', 'Repeat the sequence'],
    damage: 12,
    requiresCamera: true,
    icon: Rotate3D
  },
  {
    id: 'neck-stretches',
    name: 'Neck Stretches',
    description: 'Gentle neck movements to relieve tension',
    type: 'meditation',
    duration: 45,
    instructions: ['Slowly turn head left and hold for 5 seconds', 'Slowly turn head right and hold for 5 seconds', 'Tilt head left and hold for 5 seconds', 'Tilt head right and hold for 5 seconds'],
    damage: 18,
    requiresCamera: true,
    icon: ArrowUp
  },
  {
    id: 'arm-raises',
    name: 'Arm Raises',
    description: 'Raise your arms to improve circulation and energy',
    type: 'meditation',
    duration: 40,
    instructions: ['Stand with feet shoulder-width apart', 'Slowly raise both arms overhead', 'Hold for 3 seconds', 'Slowly lower arms to sides'],
    damage: 14,
    requiresCamera: true,
    icon: ArrowUp
  },
  {
    id: 'meditation-posture',
    name: 'Meditation Posture',
    description: 'Maintain proper meditation posture for mindfulness',
    type: 'meditation',
    duration: 120,
    instructions: ['Sit cross-legged or in a chair', 'Keep your back straight but relaxed', 'Rest hands on knees or lap', 'Close eyes and focus on breathing'],
    damage: 25,
    requiresCamera: true,
    icon: Brain
  },
  {
    id: 'eye-exercises',
    name: 'Eye Relaxation',
    description: 'Eye movements to reduce digital eye strain',
    type: 'meditation',
    duration: 30,
    instructions: ['Look up and down 5 times', 'Look left and right 5 times', 'Roll eyes clockwise 5 times', 'Roll eyes counter-clockwise 5 times'],
    damage: 10,
    requiresCamera: true,
    icon: Eye
  },
  {
    id: 'breathing',
    name: 'Deep Breathing',
    description: 'Practice 4-7-8 breathing technique',
    type: 'breathing',
    duration: 60,
    instructions: ['Inhale for 4 counts', 'Hold for 7 counts', 'Exhale for 8 counts'],
    damage: 25,
    requiresCamera: false,
    icon: Activity
  },
  {
    id: 'mindfulness',
    name: 'Mindfulness Meditation',
    description: 'Focus on the present moment',
    type: 'meditation',
    duration: 90,
    instructions: ['Sit comfortably', 'Focus on your breath', 'Notice thoughts without judgment'],
    damage: 30,
    requiresCamera: false,
    icon: Brain
  },
  {
    id: 'affirmations',
    name: 'Positive Affirmations',
    description: 'Repeat empowering statements',
    type: 'affirmation',
    duration: 45,
    instructions: ['I am strong', 'I can handle this', 'I am worthy of peace'],
    damage: 20,
    requiresCamera: false,
    icon: Heart
  }
];

export default function MindQuestGame() {
  const [gameState, setGameState] = useState<GameState>({
    phase: 'issue-selection',
    playerHealth: 100,
    challengeHealth: 100,
    currentTask: null,
    taskTimer: 0,
    score: 0,
    completedTasks: [],
    availableTasks: MENTAL_HEALTH_TASKS,
    cameraEnabled: false,
    breathingScore: 0,
    breathingRate: 0,
    isBreathingDetected: false,
    selectedIssue: null,
    streakCount: 0
  });
  
  const [exerciseMetrics, setExerciseMetrics] = useState<ExerciseMetrics | null>(null);
  const [isExerciseActive, setIsExerciseActive] = useState(false);
  const exerciseIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const timerRef = useRef<NodeJS.Timeout>();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [breathingData, setBreathingData] = useState<number[]>([]);
  const [breathingRate, setBreathingRate] = useState(0);

  const selectIssue = (issue: MentalHealthIssue) => {
    setGameState(prev => ({
      ...prev,
      selectedIssue: issue,
      challengeHealth: issue.challengeHp,
      phase: 'preparation',
      completedTasks: [],
      streakCount: 0,
      cameraEnabled: false,
      breathingScore: 0,
      breathingRate: 0,
      isBreathingDetected: false
    }));
  };

  const startBattle = () => {
    setGameState(prev => ({
      ...prev,
      phase: 'battle'
    }));
  };

  const selectTask = (task: MentalHealthTask) => {
    setGameState(prev => ({
      ...prev,
      currentTask: task,
      taskTimer: task.duration,
      phase: 'task',
      breathingScore: 0
    }));
    
    // Start camera for breathing tasks
    if (task.requiresCamera) {
      startCamera();
    }
    
    startTaskTimer(task);
  };

  const startTaskTimer = (task: MentalHealthTask) => {
    timerRef.current = setInterval(() => {
      setGameState(prev => {
        const newTimer = prev.taskTimer - 1;
        if (newTimer <= 0) {
          completeTask(task);
        }
        return {
          ...prev,
          taskTimer: newTimer
        };
      });
    }, 1000);
  };

  const completeTask = (task: MentalHealthTask) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // Calculate damage based on exercise performance
    let taskDamage = task.damage;
    if (task.requiresCamera && gameState.cameraEnabled && exerciseMetrics) {
      const performanceBonus = Math.floor(exerciseMetrics.score / 10);
      const accuracyBonus = Math.floor(exerciseMetrics.accuracy / 20);
      const totalBonus = performanceBonus + accuracyBonus;
      taskDamage += totalBonus;
      toast.success(`Exercise bonus: +${totalBonus} damage! (Performance: ${exerciseMetrics.score}, Accuracy: ${Math.round(exerciseMetrics.accuracy)}%)`);
    }

    const damage = task.damage + (gameState.streakCount * 5);
    const newChallengeHp = Math.max(0, gameState.challengeHealth - damage);
    const newStreak = gameState.streakCount + 1;

    setGameState(prev => ({
      ...prev,
      challengeHealth: newChallengeHp,
      completedTasks: [...prev.completedTasks, task.id],
      score: prev.score + damage,
      streakCount: newStreak,
      phase: newChallengeHp <= 0 ? 'victory' : 'battle',
      currentTask: null,
      taskTimer: 0
    }));

    toast.success(`Great job! Dealt ${damage} damage!`);

    // Stop camera after task completion
    if (task.requiresCamera) {
      stopCamera();
    }

    if (newChallengeHp <= 0) {
      toast.success('Victory! You conquered the MindQuest challenge!');
      setTimeout(() => {
        // Trigger confetti effect
        const canvas = document.createElement('canvas');
        document.body.appendChild(canvas);
        // Confetti animation would go here
        setTimeout(() => document.body.removeChild(canvas), 3000);
      }, 500);
    }
  };

  // Camera and breathing detection functions
  const startCamera = async () => {
    try {
      // Initialize exercise detector
      const initialized = await exerciseDetector.initialize();
      if (!initialized) {
        toast.error('Failed to initialize exercise detection system.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 },
        audio: false 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setGameState(prev => ({ ...prev, cameraEnabled: true }));
        toast.success('AI exercise detection activated!');
        
        // Start the selected exercise
        if (gameState.currentTask) {
          startExerciseDetection(gameState.currentTask.id);
        }
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast.error('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    // Stop exercise detection
    if (exerciseIntervalRef.current) {
      clearInterval(exerciseIntervalRef.current);
      exerciseIntervalRef.current = null;
    }
    
    if (isExerciseActive) {
      const finalMetrics = exerciseDetector.stopExercise();
      if (finalMetrics) {
        toast.success(`Exercise completed! Score: ${finalMetrics.score}`);
      }
      setIsExerciseActive(false);
    }
    
    // Stop camera stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    
    setGameState(prev => ({ 
      ...prev, 
      cameraEnabled: false,
      breathingScore: 0,
      breathingRate: 0,
      isBreathingDetected: false
    }));
    
    setExerciseMetrics(null);
    exerciseDetector.cleanup();
  };

  const startExerciseDetection = async (exerciseType: string) => {
    if (!videoRef.current) return;

    const success = exerciseDetector.startExercise(exerciseType);
    if (!success) {
      toast.error('Failed to start exercise detection.');
      return;
    }

    setIsExerciseActive(true);
    
    // Start continuous exercise monitoring
    exerciseIntervalRef.current = setInterval(async () => {
      if (videoRef.current && isExerciseActive) {
        const metrics = await exerciseDetector.detectExercise(videoRef.current);
        if (metrics) {
          setExerciseMetrics(metrics);
          
          // Update game state based on exercise performance
          setGameState(prev => ({
            ...prev,
            breathingScore: metrics.score,
            breathingRate: metrics.reps,
            isBreathingDetected: metrics.isCorrectForm
          }));
        }
      }
    }, 100); // Check every 100ms for smooth real-time feedback
  };

  const startBreathingDetection = () => {
    const detectBreathing = () => {
      if (!videoRef.current || !canvasRef.current || !gameState.cameraEnabled) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);

      // Simple breathing detection based on chest area movement
      const imageData = ctx.getImageData(0, canvas.height * 0.3, canvas.width, canvas.height * 0.4);
      const brightness = calculateBrightness(imageData.data);
      
      setBreathingData(prev => {
        const newData = [...prev, brightness].slice(-30); // Keep last 30 readings
        
        // Calculate breathing rate from data variations
        if (newData.length >= 20) {
          const rate = calculateBreathingRate(newData);
          setBreathingRate(rate);
          
          // Update breathing detection status
          const isBreathing = rate >= 8 && rate <= 20; // Normal breathing range
          setGameState(prev => ({ 
            ...prev, 
            isBreathingDetected: isBreathing,
            breathingScore: prev.breathingScore + (isBreathing ? 1 : 0)
          }));
        }
        
        return newData;
      });
    };

    const interval = setInterval(detectBreathing, 200); // Check every 200ms
    return () => clearInterval(interval);
  };

  const calculateBrightness = (data: Uint8ClampedArray): number => {
    let total = 0;
    for (let i = 0; i < data.length; i += 4) {
      total += (data[i] + data[i + 1] + data[i + 2]) / 3;
    }
    return total / (data.length / 4);
  };

  const calculateBreathingRate = (data: number[]): number => {
    if (data.length < 10) return 0;
    
    // Find peaks and valleys to estimate breathing cycles
    let peaks = 0;
    const threshold = 2;
    
    for (let i = 1; i < data.length - 1; i++) {
      if (data[i] > data[i - 1] + threshold && data[i] > data[i + 1] + threshold) {
        peaks++;
      }
    }
    
    // Convert to breaths per minute (data spans ~6 seconds at 200ms intervals)
    return Math.round((peaks * 60) / 6);
  };

  const resetGame = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    stopCamera();
    setGameState({
      phase: 'issue-selection',
      playerHealth: 100,
      challengeHealth: 100,
      currentTask: null,
      taskTimer: 0,
      score: 0,
      completedTasks: [],
      availableTasks: MENTAL_HEALTH_TASKS,
      cameraEnabled: false,
      breathingScore: 0,
      breathingRate: 0,
      isBreathingDetected: false,
      selectedIssue: null,
      streakCount: 0
    });
  };

  useEffect(() => {
    return () => {
      stopCamera();
      if (exerciseIntervalRef.current) {
        clearInterval(exerciseIntervalRef.current);
      }
      exerciseDetector.cleanup();
    };
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <Card className="bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-center flex items-center justify-center gap-3">
            <Sword className="h-8 w-8" />
            Mental Health MindQuest
            <Shield className="h-8 w-8" />
          </CardTitle>
        </CardHeader>
      </Card>

      <AnimatePresence mode="wait">
        {gameState.phase === 'issue-selection' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid md:grid-cols-3 gap-6"
          >
            {MENTAL_HEALTH_ISSUES.map((issue) => (
              <Card key={issue.id} className="hover:shadow-xl transition-all duration-300 cursor-pointer"
                    onClick={() => selectIssue(issue)}>
                <CardContent className="p-6">
                  <div className={`w-full h-32 bg-gradient-to-br ${issue.color} rounded-lg mb-4 flex items-center justify-center text-6xl`}>
                    {issue.emoji}
                  </div>
                  <h3 className="text-xl font-bold mb-2">{issue.name}</h3>
                  <p className="text-gray-600 mb-4">{issue.description}</p>
                  <Badge variant={issue.difficulty === 'beginner' ? 'default' : 
                                issue.difficulty === 'intermediate' ? 'secondary' : 'destructive'}>
                    {issue.difficulty}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        )}

        {gameState.phase === 'preparation' && gameState.selectedIssue && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <Card className="text-center">
              <CardContent className="p-8">
                <div className={`w-32 h-32 bg-gradient-to-br ${gameState.selectedIssue.color} rounded-full mx-auto mb-6 flex items-center justify-center text-6xl`}>
                  {gameState.selectedIssue.emoji}
                </div>
                <h2 className="text-3xl font-bold mb-4">Face the {gameState.selectedIssue.name}</h2>
                <p className="text-lg text-gray-600 mb-6">{gameState.selectedIssue.description}</p>
                <div className="flex justify-center gap-4">
                  <Button onClick={startBattle} size="lg">
                    <Play className="h-5 w-5 mr-2" />
                    Start Battle
                  </Button>
                  <Button onClick={resetGame} variant="outline" size="lg">
                    Back to Selection
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {gameState.phase === 'battle' && gameState.selectedIssue && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-16 h-16 bg-gradient-to-br ${gameState.selectedIssue.color} rounded-full flex items-center justify-center text-2xl`}>
                      {gameState.selectedIssue.emoji}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{gameState.selectedIssue.name}</h3>
                      <p className="text-sm text-gray-600">Challenge HP: {gameState.challengeHealth}/{gameState.selectedIssue.challengeHp}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 mb-2">
                      <Trophy className="h-5 w-5 text-yellow-500" />
                      <span className="font-bold">Score: {gameState.score}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-blue-500" />
                      <span>Streak: {gameState.streakCount}</span>
                    </div>
                  </div>
                </div>
                <Progress value={(gameState.challengeHealth / gameState.selectedIssue.challengeHp) * 100} className="h-4" />
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-3 gap-4">
              {MENTAL_HEALTH_TASKS.map((task) => (
                <Card key={task.id} className="hover:shadow-lg transition-all duration-300 cursor-pointer"
                      onClick={() => selectTask(task)}>
                  <CardContent className="p-4">
                    <div className="text-center">
                      <div className="text-4xl mb-3">
                        <task.icon className="h-10 w-10 mx-auto" />
                      </div>
                      <h4 className="font-bold mb-2">{task.name}</h4>
                      <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                      <div className="flex justify-between items-center text-xs">
                        <span className="flex items-center gap-1">
                          <Timer className="h-3 w-3" />
                          {task.duration}s
                        </span>
                        <span className="flex items-center gap-1">
                          <Zap className="h-3 w-3" />
                          {task.damage} dmg
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {gameState.phase === 'task' && gameState.currentTask && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <Card className="text-center">
              <CardContent className="p-8">
                <div className="text-6xl mb-6">
                  <gameState.currentTask.icon className="h-16 w-16 mx-auto" />
                </div>
                <h2 className="text-3xl font-bold mb-4">{gameState.currentTask.name}</h2>
                <p className="text-lg text-gray-600 mb-6">{gameState.currentTask.description}</p>
                
                <div className="mb-6">
                  <div className="text-4xl font-bold mb-2">{gameState.taskTimer}</div>
                  <Progress value={(gameState.taskTimer / gameState.currentTask.duration) * 100} className="h-4" />
                </div>

                <div className="space-y-2 mb-6">
                  {gameState.currentTask.instructions.map((instruction, index) => (
                    <div key={index} className="flex items-center justify-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>{instruction}</span>
                    </div>
                  ))}
                </div>

                {/* Camera monitoring for breathing tasks */}
                {gameState.currentTask.requiresCamera && (
                  <div className="mb-6 space-y-4">
                    <div className="flex justify-center gap-4">
                      <div className="relative">
                        <video
                          ref={videoRef}
                          autoPlay
                          muted
                          className="w-48 h-36 bg-gray-200 rounded-lg border-2 border-gray-300"
                          style={{ transform: 'scaleX(-1)' }} // Mirror the video
                        />
                        <canvas
                          ref={canvasRef}
                          className="hidden"
                        />
                        {!gameState.cameraEnabled && (
                          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
                            <div className="text-center">
                              <Camera className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                              <p className="text-sm text-gray-500">Camera Starting...</p>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col justify-center space-y-2">
                        <div className="flex items-center gap-2">
                          {gameState.cameraEnabled ? (
                            <Camera className="h-5 w-5 text-green-500" />
                          ) : (
                            <CameraOff className="h-5 w-5 text-red-500" />
                          )}
                          <span className="text-sm">
                            {gameState.cameraEnabled ? 'Camera Active' : 'Camera Inactive'}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${gameState.isBreathingDetected ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
                          <span className="text-sm">
                            {gameState.isBreathingDetected ? 'Breathing Detected' : 'No Breathing Detected'}
                          </span>
                        </div>
                        
                        <div className="text-sm">
                          <span className="font-medium">Rate: </span>
                          <span className={breathingRate >= 8 && breathingRate <= 20 ? 'text-green-600' : 'text-orange-600'}>
                            {breathingRate} bpm
                          </span>
                        </div>
                        
                        <div className="text-sm">
                          <span className="font-medium">Score: </span>
                          <span className="text-blue-600">{gameState.breathingScore}</span>
                        </div>
                      </div>
                    </div>
                    
                    {gameState.cameraEnabled && (
                      <div className="mt-4 space-y-3">
                        <div className="bg-blue-50 p-3 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-blue-700">AI Exercise Monitoring</span>
                            <Badge variant={gameState.isBreathingDetected ? "default" : "secondary"}>
                              {gameState.isBreathingDetected ? 'Correct Form' : 'Adjust Form'}
                            </Badge>
                          </div>
                          
                          {exerciseMetrics && (
                            <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                              <div>
                                <span className="text-gray-600">Reps Completed:</span>
                                <div className="font-semibold text-blue-600">{exerciseMetrics.reps}</div>
                              </div>
                              <div>
                                <span className="text-gray-600">Accuracy:</span>
                                <div className="font-semibold text-green-600">{Math.round(exerciseMetrics.accuracy)}%</div>
                              </div>
                              <div>
                                <span className="text-gray-600">Score:</span>
                                <div className="font-semibold text-purple-600">{exerciseMetrics.score}</div>
                              </div>
                              <div>
                                <span className="text-gray-600">Duration:</span>
                                <div className="font-semibold text-orange-600">{Math.round(exerciseMetrics.duration / 1000)}s</div>
                              </div>
                            </div>
                          )}
                          
                          {exerciseMetrics && (
                            <div className="bg-white p-2 rounded text-xs text-gray-700 mb-2">
                              <strong>Feedback:</strong> {exerciseMetrics.feedback}
                            </div>
                          )}
                          
                          <Progress value={exerciseMetrics?.score || 0} className="mt-2" />
                        </div>
                        
                        <div className="relative bg-gray-100 rounded-lg overflow-hidden">
                          <video 
                            ref={videoRef} 
                            autoPlay 
                            muted 
                            className="w-full h-32 object-cover"
                          />
                          <div className="absolute top-2 left-2">
                            <Badge variant="outline" className="bg-white/80">
                              <Camera className="h-3 w-3 mr-1" />
                              AI Detection
                            </Badge>
                          </div>
                          {exerciseMetrics?.isCorrectForm && (
                            <div className="absolute top-2 right-2">
                              <Badge variant="default" className="bg-green-500">
                                <Sparkles className="h-3 w-3 mr-1" />
                                Perfect!
                              </Badge>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    <div className="text-center">
                      <p className="text-sm text-gray-600">
                        Position yourself so your chest/torso is visible for breathing detection
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-center gap-2 text-blue-600">
                  <Wind className="h-5 w-5 animate-pulse" />
                  <span>Focus on your breathing and stay present</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {gameState.phase === 'victory' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="text-center"
          >
            <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
              <CardContent className="p-8">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-4xl font-bold mb-4">Victory!</h2>
                <p className="text-xl mb-6">You have successfully overcome your mental health challenge!</p>
                
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center">
                    <Trophy className="h-8 w-8 mx-auto mb-2" />
                    <div className="text-2xl font-bold">{gameState.score}</div>
                    <div className="text-sm opacity-90">Final Score</div>
                  </div>
                  <div className="text-center">
                    <Target className="h-8 w-8 mx-auto mb-2" />
                    <div className="text-2xl font-bold">{gameState.completedTasks.length}</div>
                    <div className="text-sm opacity-90">Tasks Completed</div>
                  </div>
                  <div className="text-center">
                    <Star className="h-8 w-8 mx-auto mb-2" />
                    <div className="text-2xl font-bold">{gameState.streakCount}</div>
                    <div className="text-sm opacity-90">Max Streak</div>
                  </div>
                </div>
                
                <Button onClick={resetGame} size="lg" className="bg-white text-green-600 hover:bg-gray-100">
                  Play Again
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

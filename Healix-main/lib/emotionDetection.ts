// Enhanced Emotion Detection Service for Healix MoodPet Companion
// Integrates with Hugging Face models, MediaPipe, and computer vision

export interface EmotionResult {
  dominant_emotion: string;
  confidence: number;
  all_emotions: Record<string, number>;
  facial_landmarks?: any[];
  mood_score: number; // 1-10 scale
  recommendations?: string[];
}

export interface FacialExpression {
  eyebrows: 'raised' | 'normal' | 'furrowed';
  eyes: 'wide' | 'normal' | 'squinted' | 'closed';
  mouth: 'smile' | 'neutral' | 'frown' | 'open';
  overall_intensity: number; // 0-1
}

export class EmotionDetectionService {
  private mediaStream: MediaStream | null = null;
  private videoElement: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private context: CanvasRenderingContext2D | null = null;
  private isDetecting = false;
  private detectionInterval: NodeJS.Timeout | null = null;

  private readonly BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

  constructor() {
    this.initializeCanvas();
  }

  private initializeCanvas(): void {
    if (typeof window !== 'undefined') {
      this.canvas = document.createElement('canvas');
      this.canvas.width = 640;
      this.canvas.height = 480;
      this.context = this.canvas.getContext('2d');
    }
  }

  public async initializeCamera(): Promise<boolean> {
    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: 640, 
          height: 480,
          facingMode: 'user'
        },
        audio: false
      });

      if (typeof window !== 'undefined') {
        this.videoElement = document.createElement('video');
        this.videoElement.srcObject = this.mediaStream;
        this.videoElement.autoplay = true;
        this.videoElement.muted = true;
        
        return new Promise((resolve) => {
          this.videoElement!.onloadedmetadata = () => {
            this.videoElement!.play();
            resolve(true);
          };
        });
      }
      return true;
    } catch (error) {
      console.error('Camera initialization failed:', error);
      return false;
    }
  }

  public async detectEmotionFromText(text: string): Promise<EmotionResult> {
    try {
      // Try backend first
      const response = await fetch(`${this.BACKEND_URL}/emotion-detect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text })
      });

      if (response.ok) {
        const result = await response.json();
        return {
          dominant_emotion: result.dominant_emotion,
          confidence: result.confidence,
          all_emotions: result.all_emotions,
          mood_score: this.calculateMoodScore(result.dominant_emotion, result.confidence),
          recommendations: this.getEmotionRecommendations(result.dominant_emotion)
        };
      }
    } catch (error) {
      console.warn('Backend emotion detection failed, using fallback:', error);
    }

    // Fallback to local emotion analysis
    return this.analyzeTextEmotion(text);
  }

  private analyzeTextEmotion(text: string): EmotionResult {
    const emotionKeywords = {
      joy: ['happy', 'excited', 'great', 'wonderful', 'amazing', 'fantastic', 'good', 'love', 'awesome'],
      sadness: ['sad', 'depressed', 'down', 'unhappy', 'miserable', 'gloomy', 'blue', 'melancholy'],
      anger: ['angry', 'mad', 'furious', 'irritated', 'annoyed', 'frustrated', 'rage', 'hate'],
      fear: ['scared', 'afraid', 'terrified', 'anxious', 'worried', 'nervous', 'panic', 'frightened'],
      surprise: ['surprised', 'shocked', 'amazed', 'astonished', 'stunned', 'bewildered'],
      disgust: ['disgusted', 'revolted', 'sick', 'nauseated', 'repulsed', 'appalled'],
      neutral: ['okay', 'fine', 'normal', 'average', 'regular', 'standard']
    };

    const lowerText = text.toLowerCase();
    const emotions: Record<string, number> = {};
    let totalMatches = 0;

    // Calculate emotion scores based on keyword matches
    Object.entries(emotionKeywords).forEach(([emotion, keywords]) => {
      const matches = keywords.filter(keyword => lowerText.includes(keyword)).length;
      emotions[emotion] = matches;
      totalMatches += matches;
    });

    // Normalize scores
    if (totalMatches > 0) {
      Object.keys(emotions).forEach(emotion => {
        emotions[emotion] = emotions[emotion] / totalMatches;
      });
    } else {
      emotions['neutral'] = 1.0;
    }

    const dominantEmotion = Object.entries(emotions).reduce((a, b) => 
      emotions[a[0]] > emotions[b[0]] ? a : b
    )[0];

    return {
      dominant_emotion: dominantEmotion,
      confidence: emotions[dominantEmotion],
      all_emotions: emotions,
      mood_score: this.calculateMoodScore(dominantEmotion, emotions[dominantEmotion]),
      recommendations: this.getEmotionRecommendations(dominantEmotion)
    };
  }

  public async detectEmotionFromFace(): Promise<EmotionResult | null> {
    if (!this.videoElement || !this.canvas || !this.context) {
      return null;
    }

    try {
      // Capture frame from video
      this.context.drawImage(this.videoElement, 0, 0, this.canvas.width, this.canvas.height);
      const imageData = this.canvas.toDataURL('image/jpeg', 0.8);

      // Try backend facial emotion detection
      const response = await fetch(`${this.BACKEND_URL}/facial-emotion-detect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ image: imageData })
      });

      if (response.ok) {
        const result = await response.json();
        return {
          dominant_emotion: result.dominant_emotion,
          confidence: result.confidence,
          all_emotions: result.all_emotions,
          facial_landmarks: result.facial_landmarks,
          mood_score: this.calculateMoodScore(result.dominant_emotion, result.confidence),
          recommendations: this.getEmotionRecommendations(result.dominant_emotion)
        };
      }
    } catch (error) {
      console.warn('Facial emotion detection failed:', error);
    }

    return null;
  }

  public startContinuousDetection(callback: (emotion: EmotionResult) => void): void {
    if (this.isDetecting) return;

    this.isDetecting = true;
    this.detectionInterval = setInterval(async () => {
      const emotion = await this.detectEmotionFromFace();
      if (emotion) {
        callback(emotion);
      }
    }, 2000); // Detect every 2 seconds
  }

  public stopContinuousDetection(): void {
    this.isDetecting = false;
    if (this.detectionInterval) {
      clearInterval(this.detectionInterval);
      this.detectionInterval = null;
    }
  }

  public getFacialExpression(emotion: string, confidence: number): FacialExpression {
    const expressions: Record<string, FacialExpression> = {
      joy: {
        eyebrows: 'raised',
        eyes: 'normal',
        mouth: 'smile',
        overall_intensity: confidence
      },
      sadness: {
        eyebrows: 'furrowed',
        eyes: 'squinted',
        mouth: 'frown',
        overall_intensity: confidence
      },
      anger: {
        eyebrows: 'furrowed',
        eyes: 'squinted',
        mouth: 'frown',
        overall_intensity: confidence
      },
      fear: {
        eyebrows: 'raised',
        eyes: 'wide',
        mouth: 'open',
        overall_intensity: confidence
      },
      surprise: {
        eyebrows: 'raised',
        eyes: 'wide',
        mouth: 'open',
        overall_intensity: confidence
      },
      disgust: {
        eyebrows: 'furrowed',
        eyes: 'squinted',
        mouth: 'frown',
        overall_intensity: confidence
      },
      neutral: {
        eyebrows: 'normal',
        eyes: 'normal',
        mouth: 'neutral',
        overall_intensity: 0.5
      }
    };

    return expressions[emotion] || expressions['neutral'];
  }

  private calculateMoodScore(emotion: string, confidence: number): number {
    const emotionScores: Record<string, number> = {
      joy: 9,
      surprise: 7,
      neutral: 5,
      fear: 3,
      anger: 2,
      disgust: 2,
      sadness: 1
    };

    const baseScore = emotionScores[emotion] || 5;
    return Math.round(baseScore * confidence);
  }

  private getEmotionRecommendations(emotion: string): string[] {
    const recommendations: Record<string, string[]> = {
      joy: [
        "Keep up the positive energy!",
        "Share your happiness with others",
        "Practice gratitude to maintain this mood"
      ],
      sadness: [
        "Try some gentle breathing exercises",
        "Consider talking to a friend or counselor",
        "Engage in a favorite hobby or activity"
      ],
      anger: [
        "Take deep breaths and count to 10",
        "Try some physical exercise to release tension",
        "Practice mindfulness meditation"
      ],
      fear: [
        "Ground yourself with the 5-4-3-2-1 technique",
        "Practice progressive muscle relaxation",
        "Talk through your concerns with someone you trust"
      ],
      surprise: [
        "Take a moment to process what happened",
        "Embrace the unexpected as a learning opportunity"
      ],
      disgust: [
        "Remove yourself from the triggering situation if possible",
        "Practice acceptance and let go of what you can't control"
      ],
      neutral: [
        "This is a good time for self-reflection",
        "Consider setting some positive intentions for the day"
      ]
    };

    return recommendations[emotion] || recommendations['neutral'];
  }

  public cleanup(): void {
    this.stopContinuousDetection();
    
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }
    
    if (this.videoElement) {
      this.videoElement.srcObject = null;
      this.videoElement = null;
    }
  }
}

// Singleton instance
export const emotionDetectionService = new EmotionDetectionService();

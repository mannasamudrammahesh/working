"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useUserSettings } from "@/contexts/UserSettingsContext";
import {
  voiceSelector,
  detectWakeWord,
  MULTI_LANGUAGE_WAKE_WORDS,
} from "@/lib/voiceSelection";
import {
  MusicService,
  getMusicRecommendation,
  getVoiceResponse,
  musicTracks,
} from "@/lib/musicService";

// Type declarations for Speech Recognition API
interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }

  interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    maxAlternatives: number;
    onstart: ((this: SpeechRecognition, ev: Event) => any) | null;
    onresult:
      | ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any)
      | null;
    onerror:
      | ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any)
      | null;
    onend: ((this: SpeechRecognition, ev: Event) => any) | null;
    start(): void;
    stop(): void;
  }
}

// Types for voice assistant
export interface VoiceCommand {
  intent: string;
  confidence: number;
  entities?: Record<string, any>;
  originalText: string;
}

export interface VoiceAssistantState {
  isListening: boolean;
  isSpeaking: boolean;
  isActive: boolean;
  transcript: string;
  lastCommand: VoiceCommand | null;
  error: string | null;
  status: "idle" | "listening" | "processing" | "speaking" | "error";
}

export interface VoiceAssistantConfig {
  hotword: string;
  continuous: boolean;
  language: string;
  confidence: number;
  enableTTS: boolean;
  enableGestures: boolean;
}

// Intent detection system
class IntentDetector {
  private intents: Map<
    string,
    { keywords: string[]; action: string; response: string }
  > = new Map();
  private assistantName: string = "healix";

  constructor(assistantName: string = "healix") {
    this.assistantName = assistantName.toLowerCase();
    this.initializeIntents();
  }

  private initializeIntents() {
    // Navigation commands
    this.intents.set("navigate_home", {
      keywords: ["home", "main page", "go home", "back to home"],
      action: "navigate",
      response: "Taking you to the home page.",
    });

    this.intents.set("navigate_chat", {
      keywords: ["chat", "chatbot", "open chatbot", "start chat", "council"],
      action: "navigate",
      response: "Opening the chatbot for you.",
    });

    this.intents.set("navigate_therapy", {
      keywords: [
        "therapy",
        "therapist",
        "open therapy",
        "start therapy",
        "breathing",
      ],
      action: "navigate",
      response: "Opening the therapy section.",
    });

    this.intents.set("navigate_insights", {
      keywords: ["insights", "open insights", "analytics", "data"],
      action: "navigate",
      response: "Opening insights for you.",
    });

    this.intents.set("navigate_contact", {
      keywords: ["contact", "contact us", "support", "help center"],
      action: "navigate",
      response: "Opening contact page.",
    });

    this.intents.set("navigate_settings", {
      keywords: ["settings", "preferences", "configure", "options"],
      action: "navigate",
      response: "Opening settings.",
    });

    this.intents.set("navigate_guide", {
      keywords: ["guide", "evaluation", "get started", "assessment"],
      action: "navigate",
      response: "Opening the guide evaluation.",
    });

    // Game commands
    this.intents.set("start_moodpet", {
      keywords: [
        "mood pet",
        "moodpet",
        "start mood pet",
        "play mood pet",
        "pet game",
      ],
      action: "game",
      response: "Starting the Mood Pet game!",
    });

    this.intents.set("start_anxiety_battler", {
      keywords: [
        "anxiety battler",
        "anxiety game",
        "start anxiety",
        "battle anxiety",
        "anxiety fighter",
      ],
      action: "game",
      response: "Starting the Anxiety Battler game!",
    });

    // Game actions
    this.intents.set("game_attack", {
      keywords: ["attack", "fight", "strike", "hit", "punch"],
      action: "game_action",
      response: "Attacking!",
    });

    this.intents.set("game_defend", {
      keywords: ["defend", "block", "shield", "protect", "guard"],
      action: "game_action",
      response: "Defending!",
    });

    this.intents.set("game_heal", {
      keywords: ["heal", "healing", "recover", "restore", "cure"],
      action: "game_action",
      response: "Healing!",
    });

    this.intents.set("game_special", {
      keywords: ["special", "power", "ultimate", "super", "magic"],
      action: "game_action",
      response: "Using special power!",
    });

    // AR Breathing commands
    this.intents.set("start_ar_breathing", {
      keywords: [
        "ar breathing",
        "breathing exercise",
        "start breathing",
        "ar mirror",
        "breathing mirror",
      ],
      action: "ar_breathing",
      response: "Starting AR breathing exercise!",
    });

    this.intents.set("stop_ar_breathing", {
      keywords: ["stop breathing", "end breathing", "close breathing"],
      action: "ar_breathing",
      response: "Stopping breathing exercise.",
    });

    // Voice assistant control
    this.intents.set("activate_assistant", {
      keywords: [
        `hey ${this.assistantName}`,
        `hi ${this.assistantName}`,
        `hello ${this.assistantName}`,
        `wake up ${this.assistantName}`,
        "activate",
        // Multi-language wake words
        `హే ${this.assistantName}`,
        `హలో ${this.assistantName}`, // Telugu
        `हे ${this.assistantName}`,
        `हैलो ${this.assistantName}`, // Hindi
        `ஹே ${this.assistantName}`,
        `ஹலோ ${this.assistantName}`, // Tamil
        `ಹೇ ${this.assistantName}`,
        `ಹಲೋ ${this.assistantName}`, // Kannada
        `હે ${this.assistantName}`,
        `હેલો ${this.assistantName}`, // Gujarati
        "healix",
        "हीलिक्स",
        "హీలిక్స్",
        "ஹீலிக்ஸ்",
        "ಹೀಲಿಕ್ಸ್",
        "હીલિક્સ",
      ],
      action: "assistant_control",
      response: "Hello! How can I help?",
    });

    this.intents.set("deactivate_assistant", {
      keywords: ["goodbye", "bye", "exit", "deactivate", "sleep"],
      action: "assistant_control",
      response: "Goodbye!",
    });

    // Music commands
    this.intents.set("play_music", {
      keywords: [
        "play music",
        "start music",
        "play song",
        "music",
        "play a song",
        "put on music",
      ],
      action: "music",
      response: "Playing therapeutic music for you.",
    });

    this.intents.set("play_peaceful", {
      keywords: [
        "play peaceful",
        "peaceful music",
        "calm music",
        "relaxing music",
        "play calm",
        "play relaxing",
      ],
      action: "music",
      response: "Playing peaceful music to help you relax.",
    });

    this.intents.set("play_meditation", {
      keywords: [
        "play meditation",
        "meditation music",
        "meditate",
        "mindfulness music",
      ],
      action: "music",
      response: "Starting meditation music for your mindfulness practice.",
    });

    this.intents.set("play_nature", {
      keywords: [
        "play nature",
        "nature sounds",
        "rain sounds",
        "ocean sounds",
        "forest sounds",
      ],
      action: "music",
      response: "Playing nature sounds to connect you with tranquility.",
    });

    this.intents.set("play_sleep", {
      keywords: [
        "play sleep music",
        "sleep sounds",
        "bedtime music",
        "help me sleep",
      ],
      action: "music",
      response: "Playing sleep-inducing music to help you rest.",
    });

    this.intents.set("play_focus", {
      keywords: [
        "play focus music",
        "concentration music",
        "study music",
        "work music",
      ],
      action: "music",
      response: "Playing focus-enhancing music to boost your concentration.",
    });

    this.intents.set("pause_music", {
      keywords: ["pause music", "pause", "pause the music"],
      action: "music_control",
      response: "Music paused.",
    });

    this.intents.set("stop_music", {
      keywords: [
        "stop music",
        "stop",
        "stop the music",
        "turn off music",
        "music off",
      ],
      action: "music_control",
      response: "Music stopped.",
    });

    this.intents.set("resume_music", {
      keywords: ["resume music", "continue music", "play again", "resume"],
      action: "music_control",
      response: "Resuming your therapeutic music session.",
    });

    this.intents.set("volume_up", {
      keywords: ["volume up", "louder", "increase volume", "turn up"],
      action: "music_control",
      response: "Volume increased.",
    });

    this.intents.set("volume_down", {
      keywords: ["volume down", "quieter", "decrease volume", "turn down"],
      action: "music_control",
      response: "Volume decreased to a more gentle level.",
    });

    // Help commands
    this.intents.set("help", {
      keywords: ["help", "what can you do", "commands", "assistance"],
      action: "help",
      response:
        "I can help you navigate the site, start games, control breathing exercises, play therapeutic music, and more. Just tell me what you'd like to do!",
    });
  }

  detectIntent(text: string, language: string = "en-US"): VoiceCommand {
    const normalizedText = text.toLowerCase().trim();

    // First check for wake word using multi-language detection
    if (detectWakeWord(text, language)) {
      return {
        intent: "activate_assistant",
        confidence: 0.95,
        originalText: text,
        entities: { keyword: "wake_word", action: "assistant_control" },
      };
    }

    // Then check other intents
    for (const [intentName, intentData] of this.intents) {
      for (const keyword of intentData.keywords) {
        if (normalizedText.includes(keyword)) {
          return {
            intent: intentName,
            confidence: 0.9,
            originalText: text,
            entities: { keyword, action: intentData.action },
          };
        }
      }
    }

    // Fallback for unknown commands
    return {
      intent: "unknown",
      confidence: 0.1,
      originalText: text,
      entities: { action: "unknown" },
    };
  }

  getResponse(intent: string): string {
    const intentData = this.intents.get(intent);
    return (
      intentData?.response || "Sorry, I didn't catch that. Can you repeat?"
    );
  }
}

// Voice Assistant Hook
export const useVoiceAssistant = (
  config: Partial<VoiceAssistantConfig> = {},
) => {
  const router = useRouter();
  const { settings } = useUserSettings();
  const [state, setState] = useState<VoiceAssistantState>({
    isListening: false,
    isSpeaking: false,
    isActive: false,
    transcript: "",
    lastCommand: null,
    error: null,
    status: "idle",
  });

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);
  const intentDetectorRef = useRef<IntentDetector | null>(null);
  const restartTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const defaultConfig: VoiceAssistantConfig = {
    hotword: settings.wakeWord.toLowerCase(),
    continuous: true,
    language: settings.voiceLanguage,
    confidence: 0.7,
    enableTTS: settings.voiceEnabled,
    enableGestures: settings.gestureEnabled,
    ...config,
  };

  // Initialize speech recognition with multi-language support
  const initializeSpeechRecognition = useCallback(() => {
    try {
      if (
        !("webkitSpeechRecognition" in window) &&
        !("SpeechRecognition" in window)
      ) {
        setState((prev) => ({
          ...prev,
          error:
            "Speech recognition not supported in this browser. Please use Chrome, Edge, or Safari.",
          status: "error",
        }));
        return;
      }

      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();

      recognitionRef.current.continuous = defaultConfig.continuous;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = defaultConfig.language;
      recognitionRef.current.maxAlternatives = 3; // Increased for better multi-language detection

      recognitionRef.current.onstart = () => {
        setState((prev) => ({
          ...prev,
          isListening: true,
          error: null,
          status: "listening",
        }));
      };

      recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
        let finalTranscript = "";
        let interimTranscript = "";
        let detectedLanguage = "en";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        const fullTranscript = finalTranscript + interimTranscript;
        setState((prev) => ({ ...prev, transcript: fullTranscript }));

        // Multi-language hotword detection
        const transcript = fullTranscript.toLowerCase();
        const hotwordVariations = [
          defaultConfig.hotword,
          `hey ${settings.assistantName}`,
          `hi ${settings.assistantName}`,
          `hello ${settings.assistantName}`,
          // Telugu variations
          `హే ${settings.assistantName}`,
          `హలో ${settings.assistantName}`,
          // Hindi variations
          `हे ${settings.assistantName}`,
          `हैलो ${settings.assistantName}`,
          // Tamil variations
          `ஹே ${settings.assistantName}`,
          `ஹலோ ${settings.assistantName}`,
          // Kannada variations
          `ಹೇ ${settings.assistantName}`,
          `ಹಲೋ ${settings.assistantName}`,
          // Generic wake words
          "healix",
          "हीलिक्स",
          "హీలిక్స్",
          "ஹீலிக்ஸ்",
          "ಹೀಲಿಕ್ಸ್",
        ];

        const isWakeWordDetected = hotwordVariations.some((word) =>
          transcript.includes(word.toLowerCase()),
        );
        if (isWakeWordDetected) {
          activateAssistant();
        }

        // Process commands when assistant is active
        if (state.isActive && finalTranscript) {
          processCommand(finalTranscript, detectedLanguage);
        }
      };

      recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error("Speech recognition error:", event.error);
        setState((prev) => ({
          ...prev,
          error: `Speech recognition error: ${event.error}`,
          isListening: false,
          status: "error",
        }));

        // Restart after error
        if (restartTimeoutRef.current) {
          clearTimeout(restartTimeoutRef.current);
        }
        restartTimeoutRef.current = setTimeout(() => {
          if (recognitionRef.current && !state.isActive) {
            try {
              recognitionRef.current.start();
            } catch (e) {
              console.error("Failed to restart recognition:", e);
            }
          }
        }, 2000);
      };

      recognitionRef.current.onend = () => {
        setState((prev) => ({ ...prev, isListening: false }));

        // Restart if we're supposed to be listening for hotword
        if (!state.isActive && !state.error) {
          if (restartTimeoutRef.current) {
            clearTimeout(restartTimeoutRef.current);
          }
          restartTimeoutRef.current = setTimeout(() => {
            if (recognitionRef.current && !state.isActive) {
              try {
                recognitionRef.current.start();
              } catch (e) {
                console.error("Failed to restart recognition:", e);
              }
            }
          }, 100);
        }
      };
    } catch (err) {
      console.error("Failed to initialize speech recognition:", err);
      setState((prev) => ({
        ...prev,
        error: "Failed to initialize speech recognition",
        status: "error",
      }));
    }
  }, [defaultConfig.hotword, state.isActive, state.error]);

  // Initialize speech synthesis
  const initializeSpeechSynthesis = useCallback(() => {
    if ("speechSynthesis" in window) {
      synthesisRef.current = window.speechSynthesis;
    }
  }, [settings.assistantName, settings.userName]);

  // Initialize intent detector
  const initializeIntentDetector = useCallback(() => {
    intentDetectorRef.current = new IntentDetector(settings.assistantName);
  }, [settings.assistantName]);

  // Activate assistant
  const activateAssistant = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isActive: true,
      transcript: "",
      status: "processing",
    }));

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error("Error stopping recognition:", e);
      }
    }

    const greeting = settings.userName
      ? `Hello ${settings.userName}! How can I help?`
      : `Hello! How can I help?`;
    speak(greeting);

    // Restart recognition for commands
    setTimeout(() => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.error("Failed to restart recognition for commands:", e);
        }
      }
    }, 1000);
  }, []);

  // Deactivate assistant
  const deactivateAssistant = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isActive: false,
      transcript: "",
      lastCommand: null,
      status: "idle",
    }));

    if (synthesisRef.current) {
      synthesisRef.current.cancel();
    }

    // Restart hotword detection
    setTimeout(() => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.error("Failed to restart hotword detection:", e);
        }
      }
    }, 500);
  }, []);

  // Handle music-specific commands
  const handleMusicCommand = useCallback(
    async (voiceCommand: VoiceCommand, command: string, language: string) => {
      const musicService = MusicService.getInstance();

      try {
        switch (voiceCommand.intent) {
          case "play_music":
            const success = await musicService.playRandomTherapeutic();
            if (success) {
              const track = musicService.getCurrentTrack();
              const response = track
                ? `Playing ${track.title}.`
                : "Playing music.";
              speak(response, language);
            } else {
              speak("Music not available.", language);
            }
            break;

          case "play_peaceful":
          case "play_meditation":
            // Prioritize Healix meditation track for peaceful requests
            const healixTrack =
              musicService.getCurrentTrack()?.title === "Healix Meditation"
                ? null
                : musicTracks.find((t) => t.title === "Healix Meditation");

            if (healixTrack) {
              await musicService.playTrack(healixTrack);
              speak("Playing Healix meditation.", language);
            } else {
              const meditationSuccess =
                await musicService.playByCategory("meditation");
              if (meditationSuccess) {
                speak("Playing meditation music.", language);
              } else {
                speak("Meditation music not available.", language);
              }
            }
            break;

          case "play_nature":
            const natureSuccess = await musicService.playByCategory("nature");
            if (natureSuccess) {
              speak("Playing nature sounds.", language);
            } else {
              speak("Nature sounds not available.", language);
            }
            break;

          case "play_sleep":
            const sleepSuccess = await musicService.playByCategory("sleep");
            if (sleepSuccess) {
              speak("Playing sleep music.", language);
            } else {
              speak("Sleep music not available.", language);
            }
            break;

          case "play_focus":
            const focusSuccess =
              (await musicService.playByCategory("focus")) ||
              (await musicService.playByCategory("binaural"));
            if (focusSuccess) {
              speak("Playing focus music.", language);
            } else {
              speak("Focus music not available.", language);
            }
            break;

          case "pause_music":
            musicService.pause();
            speak("Paused.", language);
            break;

          case "stop_music":
            musicService.stop();
            speak("Stopped.", language);
            break;

          case "resume_music":
            musicService.resume();
            speak("Resumed.", language);
            break;

          case "volume_up":
            const currentVol = musicService.getVolume();
            musicService.setVolume(Math.min(1, currentVol + 0.2));
            speak("Volume up.", language);
            break;

          case "volume_down":
            const currentVolDown = musicService.getVolume();
            musicService.setVolume(Math.max(0, currentVolDown - 0.2));
            speak("Volume down.", language);
            break;

          default:
            // Try to find music by keyword
            const recommendation = getMusicRecommendation(command);
            if (recommendation) {
              await musicService.playTrack(recommendation);
              const response = getVoiceResponse(recommendation);
              speak(response, language);
            } else {
              speak("Music not found.", language);
            }
        }
      } catch (error) {
        console.error("Music command error:", error);
        speak("Music error.", language);
      }
    },
    [],
  );

  // Process voice command with multi-language support
  const processCommand = useCallback(
    async (command: string, detectedLanguage: string = "en") => {
      if (!intentDetectorRef.current) return;

      setState((prev) => ({ ...prev, status: "processing" }));

      const voiceCommand = intentDetectorRef.current.detectIntent(
        command,
        settings.voiceLanguage,
      );
      setState((prev) => ({ ...prev, lastCommand: voiceCommand }));

      // Handle music commands
      if (
        voiceCommand.entities?.action === "music" ||
        voiceCommand.entities?.action === "music_control"
      ) {
        await handleMusicCommand(voiceCommand, command, detectedLanguage);
        setState((prev) => ({ ...prev, status: "idle" }));
        return;
      }

      // Check for music/stress relief requests
      const stressKeywords = [
        "stressed",
        "anxiety",
        "anxious",
        "worried",
        "panic",
        "overwhelmed",
        "sad",
        "depressed",
        "music",
        "song",
        "relax",
        "calm",
      ];
      const isStressRelated = stressKeywords.some((keyword) =>
        command.toLowerCase().includes(keyword),
      );

      if (
        isStressRelated &&
        (command.toLowerCase().includes("play") ||
          command.toLowerCase().includes("music") ||
          command.toLowerCase().includes("song"))
      ) {
        // Use music service for stress relief
        const musicService = MusicService.getInstance();
        const recommendation = getMusicRecommendation(command);

        if (recommendation) {
          try {
            await musicService.playTrack(recommendation);
            speak(`Playing ${recommendation.title}.`, detectedLanguage);
          } catch (error) {
            speak("Music error.", detectedLanguage);
          }
        } else {
          speak("Playing calming music.", detectedLanguage);
        }
        setState((prev) => ({ ...prev, status: "idle" }));
        return;
      }

      // If unknown or conversational, use enhanced chat API with voice assistant context
      if (voiceCommand.intent === "unknown" || isStressRelated) {
        try {
          const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userPrompt: command,
              language: detectedLanguage,
              context: "voice_assistant",
              isVoiceInput: true,
            }),
          });
          const data = await response.json();
          let text =
            data?.text ||
            "I hear you. Can you tell me more about what's going on?";

          // Clean up the response for speech (voice responses should be shorter)
          text = text.replace(/\*\*(.*?)\*\*/g, "$1"); // Remove markdown bold
          text = text.replace(/\*(.*?)\*/g, "$1"); // Remove markdown italic
          text = text.replace(/#{1,6}\s/g, ""); // Remove markdown headers
          text = text.replace(/\n+/g, ". "); // Replace newlines with periods
          text = text.replace(/•/g, ""); // Remove bullet points
          text = text.split(".").slice(0, 3).join("."); // Limit to 3 sentences for voice

          speak(text, detectedLanguage);
        } catch (e) {
          speak("Sorry, please try again.", detectedLanguage);
        }
        setState((prev) => ({ ...prev, status: "idle" }));
        return;
      }

      // Execute known intents
      await executeCommand(voiceCommand);

      // Provide voice feedback for known intents
      const response = intentDetectorRef.current.getResponse(
        voiceCommand.intent,
      );
      speak(response, detectedLanguage);
    },
    [settings.voiceLanguage],
  );

  // Execute command
  const executeCommand = useCallback(
    async (command: VoiceCommand) => {
      const { intent, entities } = command;

      switch (entities?.action) {
        case "navigate":
          switch (intent) {
            case "navigate_home":
              router.push("/");
              break;
            case "navigate_chat":
              router.push("/Chat");
              break;
            case "navigate_therapy":
              router.push("/Therapy");
              break;
            case "navigate_insights":
              speak("Insights has been removed.");
              break;
            case "navigate_guide":
              router.push("/Guide-Eval");
              break;
            case "navigate_contact":
              router.push("/Contact");
              break;
            case "navigate_settings":
              router.push("/settings");
              break;
          }
          break;

        case "game":
          // Dispatch custom event for game components to listen
          window.dispatchEvent(
            new CustomEvent("voice-game-command", {
              detail: { intent, command },
            }),
          );
          break;

        case "game_action":
          // Dispatch custom event for game actions
          window.dispatchEvent(
            new CustomEvent("voice-game-action", {
              detail: { intent, command },
            }),
          );
          break;

        case "ar_breathing":
          // Dispatch custom event for AR breathing
          window.dispatchEvent(
            new CustomEvent("voice-ar-command", {
              detail: { intent, command },
            }),
          );
          break;

        case "assistant_control":
          if (intent === "deactivate_assistant") {
            setTimeout(() => deactivateAssistant(), 2000);
          }
          break;

        case "help":
          // Help is handled by the response system
          break;

        default:
          console.log("Unknown command:", command);
      }
    },
    [router, deactivateAssistant],
  );

  // Text-to-speech with enhanced voice selection
  const speak = useCallback(
    (text: string, language?: string) => {
      if (!defaultConfig.enableTTS || !synthesisRef.current) return;

      synthesisRef.current.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = settings.voiceSpeed;
      utterance.pitch = settings.voicePitch;
      utterance.volume = settings.voiceVolume;

      const targetLanguage = language || settings.voiceLanguage;

      // Use enhanced voice selection system
      const optimalVoice = voiceSelector.getOptimalVoice(
        settings.selectedVoice || "warm-female",
        targetLanguage,
        true, // prefer female voices
      );

      if (optimalVoice) {
        utterance.voice = optimalVoice;
      }

      // Ensure TTS language is set for better pronunciation
      utterance.lang = targetLanguage;

      utterance.onstart = () => {
        setState((prev) => ({ ...prev, isSpeaking: true, status: "speaking" }));
      };

      utterance.onend = () => {
        setState((prev) => ({ ...prev, isSpeaking: false, status: "idle" }));
      };

      utterance.onerror = () => {
        setState((prev) => ({ ...prev, isSpeaking: false, status: "error" }));
      };

      synthesisRef.current.speak(utterance);
    },
    [
      defaultConfig.enableTTS,
      settings.voiceSpeed,
      settings.voicePitch,
      settings.voiceVolume,
      settings.voiceLanguage,
    ],
  );

  // Start listening
  const startListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Failed to start recognition:", err);
      }
    }
  }, []);

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  // Toggle listening
  const toggleListening = useCallback(() => {
    if (state.isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [state.isListening, startListening, stopListening]);

  // Initialize on mount
  useEffect(() => {
    initializeSpeechRecognition();
    initializeSpeechSynthesis();
    initializeIntentDetector();

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
      }
    };
  }, [
    initializeSpeechRecognition,
    initializeSpeechSynthesis,
    initializeIntentDetector,
  ]);

  // Auto-start listening on mount if enabled in settings
  useEffect(() => {
    if (settings.autoActivate) {
      // Slight delay to ensure recognition is initialized
      const t = setTimeout(() => {
        try {
          startListening();
        } catch {}
      }, 300);
      return () => clearTimeout(t);
    }
  }, [settings.autoActivate, startListening]);

  return {
    state,
    startListening,
    stopListening,
    toggleListening,
    activateAssistant,
    deactivateAssistant,
    speak,
    processCommand,
  };
};

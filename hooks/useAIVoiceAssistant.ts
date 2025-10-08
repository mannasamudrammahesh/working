"use client";

import { useState, useCallback, useRef, useEffect } from 'react';

export interface AIVoiceAssistantConfig {
  gatewayUrl?: string;
  sessionId?: string;
  language?: string;
  autoPlay?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  language: string;
  timestamp: Date;
  audioUrl?: string;
}

export interface STTResult {
  text: string;
  language: string;
  confidence: number;
}

export interface ChatResult {
  reply: string;
  language: string;
}

export const useAIVoiceAssistant = (config: AIVoiceAssistantConfig = {}) => {
  const {
    gatewayUrl = '/api',
    sessionId = 'default',
    language = 'en',
    autoPlay = true
  } = config;

  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Check browser support and load voices
  useEffect(() => {
    const checkSupport = () => {
      const hasMediaRecorder = typeof MediaRecorder !== 'undefined';
      const hasAudioContext = typeof AudioContext !== 'undefined' || typeof (window as any).webkitAudioContext !== 'undefined';
      const hasSpeechSynthesis = 'speechSynthesis' in window;
      const hasSpeechRecognition = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
      
      setIsSupported(hasMediaRecorder && hasAudioContext && hasSpeechSynthesis && hasSpeechRecognition);
      
      // Load voices for better language support
      if (hasSpeechSynthesis) {
        const loadVoices = () => {
          const voices = speechSynthesis.getVoices();
          console.log('Available voices:', voices.map(v => `${v.name} (${v.lang})`));
        };
        
        speechSynthesis.onvoiceschanged = loadVoices;
        loadVoices(); // Call immediately in case voices are already loaded
      }
    };

    checkSupport();
  }, []);

  // Speech-to-Text - Use browser's built-in Speech Recognition as fallback
  const speechToText = useCallback(async (audioBlob: Blob): Promise<STTResult> => {
    // Try the gateway first
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'audio.wav');
      formData.append('sessionId', sessionId);

      const response = await fetch(`http://localhost:3003/api/stt`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        return response.json();
      }
    } catch (error) {
      console.warn('Gateway STT failed, using browser fallback:', error);
    }

    // Fallback to browser Speech Recognition
    return new Promise((resolve, reject) => {
      if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        reject(new Error('Speech recognition not supported'));
        return;
      }

      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language;

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        const confidence = event.results[0][0].confidence;
        resolve({
          text: transcript,
          language: language,
          confidence: confidence || 0.8
        });
      };

      recognition.onerror = (event: any) => {
        reject(new Error(`Speech recognition error: ${event.error}`));
      };

      // Convert blob to audio and play it for recognition
      const audio = new Audio(URL.createObjectURL(audioBlob));
      audio.play();
      recognition.start();
    });
  }, [sessionId, language]);

  // Translation
  const translate = useCallback(async (text: string, sourceLang: string, targetLang: string): Promise<string> => {
    if (sourceLang === targetLang) return text;

    const response = await fetch(`${gatewayUrl}/translate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        source_lang: sourceLang,
        target_lang: targetLang,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Translation failed');
    }

    const data = await response.json();
    return data.translated_text;
  }, [gatewayUrl]);

  // Chat - Use the main Healix chat API instead of the voice backend
  const chat = useCallback(async (text: string, userLanguage: string): Promise<ChatResult> => {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userPrompt: text,
        language: userLanguage,
        context: 'voice_assistant',
        isVoiceInput: true,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Chat failed');
    }

    const data = await response.json();
    return {
      reply: data.text || data.reply,
      language: userLanguage
    };
  }, []);

  // Text-to-Speech - Use browser's built-in Speech Synthesis as fallback
  const textToSpeech = useCallback(async (text: string, targetLanguage: string): Promise<string> => {
    // Try the gateway first
    try {
      const response = await fetch(`http://localhost:3003/api/tts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          language: targetLanguage,
          session_id: sessionId,
        }),
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        return audioUrl;
      }
    } catch (error) {
      console.warn('Gateway TTS failed, using browser fallback:', error);
    }

    // Fallback to browser Speech Synthesis with enhanced language support
    return new Promise((resolve, reject) => {
      if (!('speechSynthesis' in window)) {
        reject(new Error('Speech synthesis not supported'));
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Enhanced language mapping for better voice selection
      const languageMap: Record<string, string[]> = {
        'en': ['en-US', 'en-GB', 'en-AU', 'en'],
        'hi': ['hi-IN', 'hi'],
        'te': ['te-IN', 'te'],
        'ta': ['ta-IN', 'ta'],
        'kn': ['kn-IN', 'kn'],
        'ml': ['ml-IN', 'ml'],
        'mr': ['mr-IN', 'mr'],
        'bn': ['bn-IN', 'bn'],
        'gu': ['gu-IN', 'gu'],
        'pa': ['pa-IN', 'pa']
      };

      const possibleLangs = languageMap[targetLanguage] || [targetLanguage];
      utterance.lang = possibleLangs[0];
      
      // Adjust speech parameters for better quality
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      // Find the best voice for the language
      const voices = speechSynthesis.getVoices();
      let selectedVoice: SpeechSynthesisVoice | undefined = undefined;
      
      // Try to find exact language match first
      for (const lang of possibleLangs) {
        selectedVoice = voices.find(v => v.lang === lang);
        if (selectedVoice) break;
      }
      
      // If no exact match, try partial match
      if (!selectedVoice) {
        for (const lang of possibleLangs) {
          selectedVoice = voices.find(v => v.lang.startsWith(lang.split('-')[0]));
          if (selectedVoice) break;
        }
      }
      
      // Fallback to default voice
      if (!selectedVoice && voices.length > 0) {
        selectedVoice = voices[0];
      }
      
      if (selectedVoice) {
        utterance.voice = selectedVoice;
        console.log(`Using voice: ${selectedVoice.name} (${selectedVoice.lang}) for language: ${targetLanguage}`);
      }

      utterance.onend = () => {
        resolve('browser-tts://played');
      };

      utterance.onerror = (event) => {
        reject(new Error(`Speech synthesis error: ${event.error}`));
      };

      // Cancel any ongoing speech before starting new one
      speechSynthesis.cancel();
      speechSynthesis.speak(utterance);
    });
  }, [sessionId]);

  // Play audio
  const playAudio = useCallback(async (audioUrl: string): Promise<void> => {
    // Handle browser TTS (already played)
    if (audioUrl === 'browser-tts://played') {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      const audio = new Audio(audioUrl);
      audio.onended = () => resolve();
      audio.onerror = () => reject(new Error('Audio playback failed'));
      audio.play();
    });
  }, []);

  // Process voice input
  const processVoiceInput = useCallback(async (audioBlob: Blob) => {
    try {
      setIsProcessing(true);
      setError(null);

      // Step 1: Speech-to-Text
      const sttResult = await speechToText(audioBlob);
      const userText = sttResult.text;
      const detectedLanguage = sttResult.language;

      if (!userText.trim()) {
        throw new Error('No speech detected');
      }

      // Add user message
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        text: userText,
        language: detectedLanguage,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, userMessage]);

      // Step 2: Translate to English if needed
      let englishText = userText;
      if (detectedLanguage !== 'en') {
        englishText = await translate(userText, detectedLanguage, 'en');
      }

      // Step 3: Generate response
      const chatResult = await chat(englishText, detectedLanguage);
      const assistantReply = chatResult.reply;

      // Add assistant message
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: assistantReply,
        language: detectedLanguage,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);

      // Step 4: Text-to-Speech
      if (autoPlay) {
        const audioUrl = await textToSpeech(assistantReply, detectedLanguage);
        assistantMessage.audioUrl = audioUrl;
        setMessages(prev => prev.map(msg => 
          msg.id === assistantMessage.id ? { ...msg, audioUrl } : msg
        ));
        
        // Play audio
        await playAudio(audioUrl);
      }

    } catch (err: any) {
      setError(err.message || 'Processing failed');
      console.error('Voice processing error:', err);
    } finally {
      setIsProcessing(false);
    }
  }, [speechToText, translate, chat, textToSpeech, playAudio, autoPlay]);

  // Start recording - Use browser Speech Recognition directly with multilingual support
  const startRecording = useCallback(async () => {
    try {
      // Use browser Speech Recognition directly for better compatibility
      if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        setError('Speech recognition not supported in this browser');
        return;
      }

      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 5; // Increased for better multilingual detection
      
      // Enhanced language mapping for speech recognition with fallbacks
      const speechRecognitionLangMap: Record<string, string[]> = {
        'en': ['en-US', 'en-GB', 'en-AU', 'en'],
        'hi': ['hi-IN', 'hi'],
        'te': ['te-IN', 'te'],
        'ta': ['ta-IN', 'ta'],
        'kn': ['kn-IN', 'kn'],
        'ml': ['ml-IN', 'ml'],
        'mr': ['mr-IN', 'mr'],
        'bn': ['bn-IN', 'bn'],
        'gu': ['gu-IN', 'gu'],
        'pa': ['pa-IN', 'pa']
      };
      
      const langOptions = speechRecognitionLangMap[language] || [language];
      recognition.lang = langOptions[0];
      console.log(`🎤 Speech recognition set to language: ${recognition.lang}`);

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
        console.log(`Started listening in ${recognition.lang}`);
      };

      recognition.onresult = async (event: any) => {
        try {
          const transcript = event.results[0][0].transcript;
          const confidence = event.results[0][0].confidence || 0.8;
          
          setIsListening(false);
          setIsProcessing(true);

          // Add user message
          const userMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            text: transcript,
            language: language,
            timestamp: new Date(),
          };
          setMessages(prev => [...prev, userMessage]);

          // Generate response
          const chatResult = await chat(transcript, language);
          const assistantReply = chatResult.reply;

          // Add assistant message
          const assistantMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            text: assistantReply,
            language: language,
            timestamp: new Date(),
          };
          setMessages(prev => [...prev, assistantMessage]);

          // Text-to-Speech if autoPlay is enabled
          if (autoPlay) {
            const audioUrl = await textToSpeech(assistantReply, language);
            assistantMessage.audioUrl = audioUrl;
            setMessages(prev => prev.map(msg => 
              msg.id === assistantMessage.id ? { ...msg, audioUrl } : msg
            ));
          }

        } catch (err: any) {
          setError(err.message || 'Processing failed');
          console.error('Voice processing error:', err);
        } finally {
          setIsProcessing(false);
        }
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        setError(`Speech recognition error: ${event.error}`);
        console.error('Speech recognition error:', event.error);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();

    } catch (err: any) {
      setError('Speech recognition failed to start');
      console.error('Recording error:', err);
    }
  }, [language, chat, textToSpeech, autoPlay]);

  // Stop recording
  const stopRecording = useCallback(() => {
    if (isListening) {
      try {
        // Stop speech recognition if it's running
        if ('speechSynthesis' in window) {
          speechSynthesis.cancel(); // Stop any ongoing speech
        }
        setIsListening(false);
      } catch (err) {
        console.error('Error stopping recording:', err);
        setIsListening(false);
      }
    }
  }, [isListening]);

  // Toggle recording
  const toggleRecording = useCallback(() => {
    if (isListening) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isListening, startRecording, stopRecording]);

  // Send text message
  const sendTextMessage = useCallback(async (text: string) => {
    try {
      setIsProcessing(true);
      setError(null);

      // Add user message
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        text,
        language,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, userMessage]);

      // Generate response
      const chatResult = await chat(text, language);
      const assistantReply = chatResult.reply;

      // Add assistant message
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: assistantReply,
        language,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);

      // Text-to-Speech if autoPlay is enabled
      if (autoPlay) {
        const audioUrl = await textToSpeech(assistantReply, language);
        assistantMessage.audioUrl = audioUrl;
        setMessages(prev => prev.map(msg => 
          msg.id === assistantMessage.id ? { ...msg, audioUrl } : msg
        ));
        
        await playAudio(audioUrl);
      }

    } catch (err: any) {
      setError(err.message || 'Message sending failed');
      console.error('Text message error:', err);
    } finally {
      setIsProcessing(false);
    }
  }, [chat, textToSpeech, playAudio, language, autoPlay]);

  // Clear messages
  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  // Play message audio
  const playMessageAudio = useCallback(async (messageId: string) => {
    const message = messages.find(msg => msg.id === messageId);
    if (message?.audioUrl) {
      await playAudio(message.audioUrl);
    }
  }, [messages, playAudio]);

  return {
    // State
    isListening,
    isProcessing,
    messages,
    error,
    isSupported,
    
    // Actions
    startRecording,
    stopRecording,
    toggleRecording,
    sendTextMessage,
    clearMessages,
    playMessageAudio,
    
    // Utilities
    translate,
    textToSpeech,
  };
};

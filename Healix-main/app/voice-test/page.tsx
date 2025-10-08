"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useUserSettings } from '@/contexts/UserSettingsContext';
import { useVoiceAssistant } from '@/hooks/useVoiceAssistant';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Settings,
  User
} from 'lucide-react';
import Link from 'next/link';

export default function VoiceTestPage() {
  const { settings } = useUserSettings();
  const [browserSupport, setBrowserSupport] = useState<{
    speechRecognition: boolean;
    speechSynthesis: boolean;
    https: boolean;
  }>({
    speechRecognition: false,
    speechSynthesis: false,
    https: false
  });

  const {
    state,
    toggleListening,
    activateAssistant,
    deactivateAssistant,
    speak
  } = useVoiceAssistant();

  // Check browser support
  useEffect(() => {
    const checkSupport = () => {
      const speechRecognition = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
      const speechSynthesis = !!window.speechSynthesis;
      const https = window.location.protocol === 'https:' || window.location.hostname === 'localhost';

      setBrowserSupport({
        speechRecognition,
        speechSynthesis,
        https
      });
    };

    checkSupport();
  }, []);

  const testSpeech = () => {
    speak(`Hello! This is a test of the text-to-speech system. Your assistant name is ${settings.assistantName}.`);
  };

  const getStatusIcon = (supported: boolean) => {
    return supported ? (
      <CheckCircle className="h-5 w-5 text-green-500" />
    ) : (
      <XCircle className="h-5 w-5 text-red-500" />
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            🎤 Voice Assistant Test
          </h1>
          <p className="text-lg text-gray-600">
            Test your voice assistant setup and troubleshoot any issues
          </p>
        </div>

        {/* Browser Support Check */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Browser Support Check
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span>Speech Recognition (Web Speech API)</span>
              {getStatusIcon(browserSupport.speechRecognition)}
            </div>
            <div className="flex items-center justify-between">
              <span>Speech Synthesis (Text-to-Speech)</span>
              {getStatusIcon(browserSupport.speechSynthesis)}
            </div>
            <div className="flex items-center justify-between">
              <span>HTTPS Connection</span>
              {getStatusIcon(browserSupport.https)}
            </div>

            {!browserSupport.speechRecognition && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Speech Recognition is not supported in this browser. Please use Chrome, Edge, or Safari.
                </AlertDescription>
              </Alert>
            )}

            {!browserSupport.https && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  HTTPS is required for voice features. Please access the site via HTTPS.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Current Settings */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Current Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span>Assistant Name:</span>
              <Badge variant="outline">{settings.assistantName}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Wake Word:</span>
              <Badge variant="outline">{settings.wakeWord}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>User Name:</span>
              <Badge variant="outline">{settings.userName || 'Not set'}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Voice Enabled:</span>
              <Badge variant={settings.voiceEnabled ? "default" : "secondary"}>
                {settings.voiceEnabled ? 'ON' : 'OFF'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Language:</span>
              <Badge variant="outline">{settings.voiceLanguage}</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Voice Assistant Status */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mic className="h-5 w-5" />
              Voice Assistant Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span>Status:</span>
              <Badge variant={
                state.status === 'listening' ? 'default' :
                state.status === 'error' ? 'destructive' : 'secondary'
              }>
                {state.status}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Listening:</span>
              <Badge variant={state.isListening ? 'default' : 'secondary'}>
                {state.isListening ? 'YES' : 'NO'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Speaking:</span>
              <Badge variant={state.isSpeaking ? 'default' : 'secondary'}>
                {state.isSpeaking ? 'YES' : 'NO'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Active:</span>
              <Badge variant={state.isActive ? 'default' : 'secondary'}>
                {state.isActive ? 'YES' : 'NO'}
              </Badge>
            </div>

            {state.transcript && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <strong>Last Transcript:</strong> "{state.transcript}"
              </div>
            )}

            {state.error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{state.error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Test Controls */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Test Controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4 flex-wrap">
              <Button
                onClick={toggleListening}
                variant={state.isListening ? "destructive" : "default"}
                className="flex items-center gap-2"
              >
                {state.isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                {state.isListening ? 'Stop Listening' : 'Start Listening'}
              </Button>

              <Button
                onClick={testSpeech}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Volume2 className="h-4 w-4" />
                Test Speech
              </Button>

              <Button
                onClick={activateAssistant}
                variant="outline"
                className="flex items-center gap-2"
              >
                <User className="h-4 w-4" />
                Activate Assistant
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>How to Test</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-semibold">Step 1: Check Browser Support</h4>
              <p className="text-sm text-gray-600">
                Make sure all items above show green checkmarks. If not, use Chrome/Edge/Safari and ensure HTTPS.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold">Step 2: Enable Microphone</h4>
              <p className="text-sm text-gray-600">
                Click "Start Listening" and allow microphone access when prompted by your browser.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold">Step 3: Test Voice Commands</h4>
              <p className="text-sm text-gray-600">
                Say <strong>"Hey {settings.assistantName}"</strong> to activate the assistant, then try commands like:
              </p>
              <ul className="text-sm text-gray-600 ml-4 space-y-1">
                <li>• "Go home"</li>
                <li>• "Open chatbot"</li>
                <li>• "Start therapy"</li>
                <li>• "Help"</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold">Step 4: Configure Settings</h4>
              <p className="text-sm text-gray-600">
                <Link href="/settings" className="text-blue-600 hover:underline">
                  Go to Settings
                </Link> to customize your assistant name, wake word, and other preferences.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

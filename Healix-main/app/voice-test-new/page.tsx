"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useVoiceAssistant } from '@/hooks/useVoiceAssistant';
import { useUserSettings } from '@/contexts/UserSettingsContext';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  PlayCircle,
  StopCircle
} from 'lucide-react';

interface TestResult {
  test: string;
  status: 'pending' | 'running' | 'passed' | 'failed';
  message: string;
  duration?: number;
}

const WAKE_WORD_TESTS = [
  { language: 'en-US', phrase: 'Hey Healix', name: 'English Wake Word' },
  { language: 'hi-IN', phrase: 'हे हीलिक्स', name: 'Hindi Wake Word' },
  { language: 'te-IN', phrase: 'హే హీలిక్స్', name: 'Telugu Wake Word' },
  { language: 'ta-IN', phrase: 'ஹே ஹீலிக்ஸ்', name: 'Tamil Wake Word' },
  { language: 'kn-IN', phrase: 'ಹೇ ಹೀಲಿಕ್ಸ್', name: 'Kannada Wake Word' }
];

const VOICE_COMMANDS = [
  { command: 'go home', expected: 'navigate_home', name: 'Navigation Command' },
  { command: 'open chatbot', expected: 'navigate_chat', name: 'Chat Command' },
  { command: 'start therapy', expected: 'navigate_therapy', name: 'Therapy Command' },
  { command: 'play music', expected: 'play_music', name: 'Music Command' },
  { command: 'help', expected: 'help', name: 'Help Command' }
];

const TTS_TESTS = [
  { language: 'en', text: 'Hello! This is a test of English voice.', name: 'English TTS' },
  { language: 'hi', text: 'नमस्ते! यह अंग्रेजी आवाज का परीक्षण है।', name: 'Hindi TTS' },
  { language: 'te', text: 'నమస్కారం! ఇది తెలుగు వాయిస్ పరీక్ష.', name: 'Telugu TTS' }
];

export default function VoiceTestPage() {
  const { settings } = useUserSettings();
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [currentTest, setCurrentTest] = useState<string>('');
  const [isTestRunning, setIsTestRunning] = useState(false);
  const [testLog, setTestLog] = useState<string[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');

  const {
    state,
    toggleListening,
    activateAssistant,
    deactivateAssistant,
    speak,
    processCommand
  } = useVoiceAssistant({
    hotword: settings.wakeWord,
    continuous: true,
    language: selectedLanguage,
    enableTTS: true,
    enableGestures: false
  });

  const addTestResult = (test: string, status: TestResult['status'], message: string, duration?: number) => {
    setTestResults(prev => [
      ...prev.filter(r => r.test !== test),
      { test, status, message, duration }
    ]);
  };

  const addToLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setTestLog(prev => [`[${timestamp}] ${message}`, ...prev.slice(0, 19)]);
  };

  const runBasicTests = async () => {
    setIsTestRunning(true);
    setTestResults([]);
    setTestLog([]);
    addToLog('Starting basic functionality tests...');

    // Test 1: Speech Recognition Availability
    setCurrentTest('Speech Recognition');
    addTestResult('Speech Recognition', 'running', 'Checking browser support...');

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      addTestResult('Speech Recognition', 'passed', 'Browser supports speech recognition');
      addToLog('✅ Speech Recognition supported');
    } else {
      addTestResult('Speech Recognition', 'failed', 'Browser does not support speech recognition');
      addToLog('❌ Speech Recognition not supported');
    }

    // Test 2: Text-to-Speech Availability
    setCurrentTest('Text-to-Speech');
    addTestResult('Text-to-Speech', 'running', 'Checking TTS support...');

    if ('speechSynthesis' in window) {
      const voices = speechSynthesis.getVoices();
      addTestResult('Text-to-Speech', 'passed', `TTS supported with ${voices.length} voices`);
      addToLog(`✅ TTS supported with ${voices.length} voices`);
    } else {
      addTestResult('Text-to-Speech', 'failed', 'Browser does not support TTS');
      addToLog('❌ TTS not supported');
    }

    // Test 3: Backend Connection
    setCurrentTest('Backend Connection');
    addTestResult('Backend Connection', 'running', 'Testing backend API...');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPrompt: 'test connection',
          language: 'en',
          context: 'test'
        })
      });

      if (response.ok) {
        addTestResult('Backend Connection', 'passed', 'Backend API responding correctly');
        addToLog('✅ Backend connection successful');
      } else {
        addTestResult('Backend Connection', 'failed', `Backend returned status: ${response.status}`);
        addToLog(`❌ Backend connection failed: ${response.status}`);
      }
    } catch (error) {
      addTestResult('Backend Connection', 'failed', 'Backend not accessible');
      addToLog('❌ Backend connection error');
    }

    // Test 4: Microphone Access
    setCurrentTest('Microphone Access');
    addTestResult('Microphone Access', 'running', 'Requesting microphone permission...');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      addTestResult('Microphone Access', 'passed', 'Microphone access granted');
      addToLog('✅ Microphone access granted');
    } catch (error) {
      addTestResult('Microphone Access', 'failed', 'Microphone access denied');
      addToLog('❌ Microphone access denied');
    }

    setCurrentTest('');
    setIsTestRunning(false);
    addToLog('Basic tests completed');
  };

  const testWakeWord = async (wakeWordTest: typeof WAKE_WORD_TESTS[0]) => {
    addToLog(`Testing wake word: ${wakeWordTest.phrase}`);
    setSelectedLanguage(wakeWordTest.language);

    addTestResult(wakeWordTest.name, 'running', 'Say the wake word...');

    // Start listening for the specific wake word
    setTimeout(() => {
      // Simulate wake word detection (in real app, this would be automatic)
      if (state.isActive) {
        addTestResult(wakeWordTest.name, 'passed', 'Wake word detected successfully');
        addToLog(`✅ ${wakeWordTest.phrase} detected`);
      } else {
        addTestResult(wakeWordTest.name, 'failed', 'Wake word not detected');
        addToLog(`❌ ${wakeWordTest.phrase} not detected`);
      }
    }, 5000);
  };

  const testTTS = async (ttsTest: typeof TTS_TESTS[0]) => {
    addToLog(`Testing TTS: ${ttsTest.language}`);
    addTestResult(ttsTest.name, 'running', 'Playing audio...');

    try {
      speak(ttsTest.text, ttsTest.language);
      addTestResult(ttsTest.name, 'passed', 'TTS audio played successfully');
      addToLog(`✅ ${ttsTest.name} played`);
    } catch (error) {
      addTestResult(ttsTest.name, 'failed', 'TTS failed to play');
      addToLog(`❌ ${ttsTest.name} failed`);
    }
  };

  const testVoiceCommand = async (commandTest: typeof VOICE_COMMANDS[0]) => {
    addToLog(`Testing command: ${commandTest.command}`);
    addTestResult(commandTest.name, 'running', 'Processing command...');

    try {
      await processCommand(commandTest.command, 'en-US');

      if (state.lastCommand?.intent.includes(commandTest.expected)) {
        addTestResult(commandTest.name, 'passed', 'Command processed correctly');
        addToLog(`✅ Command "${commandTest.command}" processed`);
      } else {
        addTestResult(commandTest.name, 'failed', 'Command not recognized correctly');
        addToLog(`❌ Command "${commandTest.command}" failed`);
      }
    } catch (error) {
      addTestResult(commandTest.name, 'failed', 'Command processing error');
      addToLog(`❌ Command processing error: ${error}`);
    }
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'passed': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'failed': return <XCircle className="h-5 w-5 text-red-500" />;
      case 'running': return <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />;
      default: return <AlertCircle className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: TestResult['status']) => {
    switch (status) {
      case 'passed': return 'bg-green-50 border-green-200';
      case 'failed': return 'bg-red-50 border-red-200';
      case 'running': return 'bg-blue-50 border-blue-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            🎤 Voice Assistant Testing Suite
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Comprehensive testing platform for Healix AI voice assistant functionality,
            including multilingual support, wake word detection, and TTS capabilities.
          </p>
        </div>

        {/* System Status */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                {state.isListening ? (
                  <Mic className="h-6 w-6 text-green-500 animate-pulse" />
                ) : (
                  <MicOff className="h-6 w-6 text-gray-400" />
                )}
              </div>
              <h3 className="font-semibold text-sm">Microphone</h3>
              <Badge variant={state.isListening ? "default" : "secondary"} className="mt-1 text-xs">
                {state.isListening ? 'Listening' : 'Inactive'}
              </Badge>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                {state.isSpeaking ? (
                  <Volume2 className="h-6 w-6 text-blue-500 animate-pulse" />
                ) : (
                  <VolumeX className="h-6 w-6 text-gray-400" />
                )}
              </div>
              <h3 className="font-semibold text-sm">Text-to-Speech</h3>
              <Badge variant={state.isSpeaking ? "default" : "secondary"} className="mt-1 text-xs">
                {state.isSpeaking ? 'Speaking' : 'Ready'}
              </Badge>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <div className={`w-3 h-3 rounded-full ${
                  state.status === 'listening' ? 'bg-green-500 animate-pulse' :
                  state.status === 'processing' ? 'bg-yellow-500 animate-pulse' :
                  state.status === 'error' ? 'bg-red-500' : 'bg-gray-400'
                }`} />
              </div>
              <h3 className="font-semibold text-sm">Status</h3>
              <Badge variant="secondary" className="mt-1 text-xs">
                {state.status}
              </Badge>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <div className={`w-3 h-3 rounded-full ${
                  state.isActive ? 'bg-green-500' : 'bg-gray-400'
                }`} />
              </div>
              <h3 className="font-semibold text-sm">Assistant</h3>
              <Badge variant={state.isActive ? "default" : "secondary"} className="mt-1 text-xs">
                {state.isActive ? 'Active' : 'Standby'}
              </Badge>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Test Controls */}
          <div className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlayCircle className="h-5 w-5" />
                  Test Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    onClick={runBasicTests}
                    disabled={isTestRunning}
                    className="w-full"
                  >
                    {isTestRunning ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Basic Tests
                  </Button>
                  <Button
                    onClick={toggleListening}
                    variant="outline"
                    className="w-full"
                  >
                    {state.isListening ? 'Stop' : 'Start'} Listening
                  </Button>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Language:</label>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="en-US">English (US)</option>
                    <option value="hi-IN">Hindi (India)</option>
                    <option value="te-IN">Telugu (India)</option>
                    <option value="ta-IN">Tamil (India)</option>
                    <option value="kn-IN">Kannada (India)</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* Wake Word Tests */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Wake Word Tests</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {WAKE_WORD_TESTS.map((test) => (
                  <div key={test.language} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <span className="font-medium text-sm">{test.name}</span>
                      <div className="text-xs text-gray-500">"{test.phrase}"</div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => testWakeWord(test)}
                    >
                      Test
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* TTS Tests */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Text-to-Speech Tests</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {TTS_TESTS.map((test) => (
                  <div key={test.language} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <span className="font-medium text-sm">{test.name}</span>
                      <div className="text-xs text-gray-500 truncate max-w-48">"{test.text}"</div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => testTTS(test)}
                    >
                      <PlayCircle className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Test Results & Logs */}
          <div className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Test Results
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 max-h-96 overflow-y-auto">
                {testResults.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <AlertCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No tests run yet. Click "Basic Tests" to start.</p>
                  </div>
                ) : (
                  testResults.map((result, index) => (
                    <div key={index} className={`p-3 rounded-lg border ${getStatusColor(result.status)}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm">{result.test}</span>
                        {getStatusIcon(result.status)}
                      </div>
                      <p className="text-xs text-gray-600">{result.message}</p>
                      {result.duration && (
                        <p className="text-xs text-gray-500 mt-1">Duration: {result.duration}ms</p>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Live Transcript */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Live Transcript</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-3 bg-gray-50 rounded-lg min-h-24">
                  {state.transcript ? (
                    <p className="text-sm">{state.transcript}</p>
                  ) : (
                    <p className="text-gray-500 text-sm italic">
                      {state.isListening ? 'Listening for speech...' : 'Start listening to see transcript'}
                    </p>
                  )}
                </div>
                {state.lastCommand && (
                  <div className="mt-3 p-2 bg-blue-50 rounded border">
                    <div className="text-xs text-blue-600 font-medium">Last Command:</div>
                    <div className="text-sm">{state.lastCommand.intent}</div>
                    <div className="text-xs text-gray-500">
                      Confidence: {(state.lastCommand.confidence * 100).toFixed(0)}%
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Test Log */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Test Log</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1 max-h-48 overflow-y-auto text-xs font-mono">
                  {testLog.length === 0 ? (
                    <p className="text-gray-500 italic">Test log will appear here...</p>
                  ) : (
                    testLog.map((log, index) => (
                      <div key={index} className="text-gray-700">{log}</div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Error Display */}
        {state.error && (
          <Alert className="mt-6" variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        )}

        {/* Instructions */}
        <Card className="mt-6 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Testing Instructions</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-600 space-y-2">
            <p><strong>1. Basic Tests:</strong> Click "Basic Tests" to verify core functionality</p>
            <p><strong>2. Wake Word Testing:</strong> Click test buttons and say the wake words aloud</p>
            <p><strong>3. TTS Testing:</strong> Click play buttons to test text-to-speech in different languages</p>
            <p><strong>4. Manual Testing:</strong> Use "Start Listening" and try various voice commands</p>
            <p><strong>5. Language Switching:</strong> Change language and test wake words/commands</p>
            <div className="mt-4 p-3 bg-blue-50 rounded">
              <p className="font-medium text-blue-800">Wake Words to Test:</p>
              <ul className="mt-1 text-blue-700">
                <li>• English: "Hey Healix"</li>
                <li>• Hindi: "हे हीलिक्स"</li>
                <li>• Telugu: "హే హీలిక్స్"</li>
                <li>• Tamil: "ஹே ஹீலிக்ஸ்"</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

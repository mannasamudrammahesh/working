"use client";

import React, { useState, useEffect } from 'react';
import { useAIVoiceAssistant, ChatMessage } from '@/hooks/useAIVoiceAssistant';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mic, MicOff, Send, Volume2, VolumeX, Trash2, Settings, Languages } from 'lucide-react';
import { useUserSettings } from '@/contexts/UserSettingsContext';

interface AIVoiceAssistantProps {
  className?: string;
  compact?: boolean;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
}

const languageNames: Record<string, string> = {
  en: 'English',
  hi: 'Hindi',
  te: 'Telugu',
  ta: 'Tamil',
  kn: 'Kannada',
  ml: 'Malayalam',
  mr: 'Marathi',
  bn: 'Bengali',
  gu: 'Gujarati',
  pa: 'Punjabi',
};

export default function AIVoiceAssistant({ 
  className = '', 
  compact = false, 
  position = 'bottom-right' 
}: AIVoiceAssistantProps) {
  const { settings } = useUserSettings();
  const [isExpanded, setIsExpanded] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState(settings.voiceLanguage || 'en');

  const {
    isListening,
    isProcessing,
    messages,
    error,
    isSupported,
    toggleRecording,
    sendTextMessage,
    clearMessages,
    playMessageAudio,
  } = useAIVoiceAssistant({
    sessionId: `ai-voice-${Date.now()}`,
    language: selectedLanguage,
    autoPlay: true,
  });

  const positionClasses = {
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSendMessage = async () => {
    if (textInput.trim()) {
      await sendTextMessage(textInput.trim());
      setTextInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isSupported) {
    return (
      <div className={`fixed ${positionClasses[position]} z-50`}>
        <Card className="w-80">
          <CardContent className="p-4">
            <p className="text-sm text-red-600">
              Your browser doesn't support all required features for voice assistant.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (compact && !isExpanded) {
    return (
      <div className={`fixed ${positionClasses[position]} z-50`}>
        <Button
          onClick={() => setIsExpanded(true)}
          className={`rounded-full w-14 h-14 p-0 shadow-lg ${
            isListening ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-500 hover:bg-blue-600'
          }`}
        >
          {isListening ? (
            <MicOff className="h-6 w-6" />
          ) : (
            <Mic className="h-6 w-6" />
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className={`fixed ${positionClasses[position]} z-50 ${className}`}>
      <Card className="w-96 max-h-[600px] shadow-xl">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Volume2 className="h-5 w-5" />
              AI Voice Assistant
            </CardTitle>
            <div className="flex items-center gap-2">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="text-xs px-2 py-1 border rounded"
              >
                {Object.entries(languageNames).map(([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>
              {compact && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsExpanded(false)}
                >
                  ×
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Error Display */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Messages */}
          <div className="h-64 overflow-y-auto space-y-3 border rounded-md p-3 bg-gray-50">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <Mic className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Start a conversation by speaking or typing</p>
                <p className="text-xs mt-1">Say "Hey {settings.assistantName || 'Healix'}" to activate</p>
              </div>
            ) : (
              messages.map((message: ChatMessage) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-white border'
                    }`}
                  >
                    <p className="text-sm">{message.text}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {languageNames[message.language] || message.language}
                        </Badge>
                        <span className="text-xs opacity-70">
                          {formatTime(message.timestamp)}
                        </span>
                      </div>
                      {message.audioUrl && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => playMessageAudio(message.id)}
                          className="h-6 w-6 p-0"
                        >
                          <Volume2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Controls */}
          <div className="space-y-3">
            {/* Voice Control */}
            <div className="flex items-center gap-2">
              <Button
                onClick={toggleRecording}
                disabled={isProcessing}
                className={`flex-1 ${
                  isListening
                    ? 'bg-red-500 hover:bg-red-600'
                    : 'bg-green-500 hover:bg-green-600'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="h-4 w-4 mr-2" />
                    Stop Listening
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4 mr-2" />
                    Start Listening
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={clearMessages}
                disabled={isProcessing}
                className="px-3"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            {/* Text Input */}
            <div className="flex gap-2">
              <Input
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
                disabled={isProcessing}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!textInput.trim() || isProcessing}
                className="px-3"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>

            {/* Status */}
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>
                {isProcessing ? 'Processing...' : isListening ? 'Listening...' : 'Ready'}
              </span>
              <span>
                {messages.length} messages
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

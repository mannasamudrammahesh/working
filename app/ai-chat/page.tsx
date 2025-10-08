"use client";

import React from 'react';
import AIVoiceAssistant from '@/components/AIVoiceAssistant';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Home } from 'lucide-react';
import Link from 'next/link';

export default function AIChatPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Home
                </Button>
              </Link>
              <div className="h-6 w-px bg-gray-300" />
              <h1 className="text-xl font-semibold text-gray-900">
                AI Voice Assistant
              </h1>
            </div>
            <Link href="/">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Home
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Multilingual AI Voice Assistant
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Experience natural conversations in English, Hindi, Telugu, and more languages. 
            Our AI assistant uses advanced speech recognition, translation, and text-to-speech 
            technologies to provide seamless multilingual communication.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-blue-500 mb-4">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2">Speech Recognition</h3>
            <p className="text-gray-600 text-sm">
              Powered by OpenAI Whisper for accurate speech-to-text conversion in multiple languages.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-green-500 mb-4">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2">Real-time Translation</h3>
            <p className="text-gray-600 text-sm">
              Helsinki-NLP Opus-MT models provide seamless translation between languages.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-purple-500 mb-4">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2">Conversational AI</h3>
            <p className="text-gray-600 text-sm">
              DialoGPT-medium provides natural, context-aware responses for engaging conversations.
            </p>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h3 className="text-lg font-semibold mb-4">How to Use</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-2">Voice Commands:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Click the microphone button to start listening</li>
                <li>• Speak naturally in your preferred language</li>
                <li>• The assistant will respond in the same language</li>
                <li>• Click stop when you're done speaking</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Text Chat:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Type your message in the text input</li>
                <li>• Press Enter or click Send</li>
                <li>• Responses will be spoken automatically</li>
                <li>• Click the speaker icon to replay audio</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Supported Languages */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Supported Languages</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { code: 'en', name: 'English' },
              { code: 'hi', name: 'Hindi' },
              { code: 'te', name: 'Telugu' },
              { code: 'ta', name: 'Tamil' },
              { code: 'kn', name: 'Kannada' },
              { code: 'ml', name: 'Malayalam' },
              { code: 'mr', name: 'Marathi' },
              { code: 'bn', name: 'Bengali' },
              { code: 'gu', name: 'Gujarati' },
              { code: 'pa', name: 'Punjabi' },
            ].map((lang) => (
              <div key={lang.code} className="text-center p-3 bg-gray-50 rounded-md">
                <div className="font-medium text-sm">{lang.name}</div>
                <div className="text-xs text-gray-500">{lang.code.toUpperCase()}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Voice Assistant Widget */}
      <AIVoiceAssistant compact={false} position="bottom-right" />
    </div>
  );
}

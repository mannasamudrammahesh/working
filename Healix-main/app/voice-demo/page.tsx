"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import VoiceAssistantWidget from '@/components/VoiceAssistantWidget';
import VoiceGameController from '@/components/VoiceGameController';
import VoiceARController from '@/components/VoiceARController';
import GestureController from '@/components/GestureController';
import { useUserSettings } from '@/contexts/UserSettingsContext';
import { 
  Mic, 
  Gamepad2, 
  Activity, 
  Hand, 
  Volume2,
  Brain,
  MessageSquare,
  Home,
  Heart
} from 'lucide-react';

export default function VoiceDemoPage() {
  const { settings } = useUserSettings();
  const [activeGame, setActiveGame] = useState<'moodpet' | 'anxiety_battler' | null>(null);
  const [arBreathingActive, setArBreathingActive] = useState(false);
  const [lastGameAction, setLastGameAction] = useState<string | null>(null);
  const [lastGesture, setLastGesture] = useState<string | null>(null);

  const handleGameStart = (gameType: string) => {
    setActiveGame(gameType as 'moodpet' | 'anxiety_battler');
  };

  const handleGameAction = (action: string) => {
    setLastGameAction(action);
    // Here you would integrate with your actual game logic
    console.log(`Game action: ${action}`);
  };

  const handleStartBreathing = () => {
    setArBreathingActive(true);
    console.log('AR breathing started');
  };

  const handleStopBreathing = () => {
    setArBreathingActive(false);
    console.log('AR breathing stopped');
  };

  const handleGesture = (gesture: string) => {
    setLastGesture(gesture);
    console.log(`Gesture detected: ${gesture}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            🎤 {settings.assistantName} Voice Assistant Demo
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Experience hands-free control of your mental health features through voice commands and gestures.
          </p>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <Mic className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <h3 className="font-semibold">Voice Assistant</h3>
              <Badge variant="secondary" className="mt-1">Active</Badge>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <Gamepad2 className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <h3 className="font-semibold">Game Controller</h3>
              <Badge variant={activeGame ? "default" : "secondary"} className="mt-1">
                {activeGame ? activeGame : 'Inactive'}
              </Badge>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <Activity className="h-8 w-8 mx-auto mb-2 text-purple-500" />
              <h3 className="font-semibold">AR Breathing</h3>
              <Badge variant={arBreathingActive ? "default" : "secondary"} className="mt-1">
                {arBreathingActive ? 'Active' : 'Inactive'}
              </Badge>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <Hand className="h-8 w-8 mx-auto mb-2 text-orange-500" />
              <h3 className="font-semibold">Gestures</h3>
              <Badge variant="secondary" className="mt-1">Ready</Badge>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Controllers */}
          <div className="space-y-6">
            {/* Voice Game Controller */}
            <VoiceGameController
              gameType={activeGame}
              onGameAction={handleGameAction}
              onGameStart={handleGameStart}
            />

            {/* Voice AR Controller */}
            <VoiceARController
              onStartBreathing={handleStartBreathing}
              onStopBreathing={handleStopBreathing}
              isActive={arBreathingActive}
            />

            {/* Gesture Controller */}
            <GestureController
              onGesture={handleGesture}
              enabled={true}
            />
          </div>

          {/* Right Column - Demo Area */}
          <div className="space-y-6">
            {/* Voice Commands Reference */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  Voice Commands Reference
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Home className="h-4 w-4" />
                    Navigation
                  </h4>
                  <div className="grid grid-cols-1 gap-1">
                    <Badge variant="outline" className="justify-start">"Go home"</Badge>
                    <Badge variant="outline" className="justify-start">"Open chatbot"</Badge>
                    <Badge variant="outline" className="justify-start">"Start therapy"</Badge>
                    <Badge variant="outline" className="justify-start">"Show insights"</Badge>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Gamepad2 className="h-4 w-4" />
                    Games
                  </h4>
                  <div className="grid grid-cols-1 gap-1">
                    <Badge variant="outline" className="justify-start">"Start Mood Pet"</Badge>
                    <Badge variant="outline" className="justify-start">"Play Anxiety Battler"</Badge>
                    <Badge variant="outline" className="justify-start">"Attack" / "Defend" / "Heal"</Badge>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Activity className="h-4 w-4" />
                    Wellness
                  </h4>
                  <div className="grid grid-cols-1 gap-1">
                    <Badge variant="outline" className="justify-start">"Start AR breathing"</Badge>
                    <Badge variant="outline" className="justify-start">"Stop breathing exercise"</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {lastGameAction && (
                  <div className="flex items-center gap-2 p-2 bg-green-50 rounded">
                    <Gamepad2 className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Game Action: {lastGameAction}</span>
                  </div>
                )}
                
                {lastGesture && (
                  <div className="flex items-center gap-2 p-2 bg-orange-50 rounded">
                    <Hand className="h-4 w-4 text-orange-500" />
                    <span className="text-sm">Gesture: {lastGesture}</span>
                  </div>
                )}

                {arBreathingActive && (
                  <div className="flex items-center gap-2 p-2 bg-purple-50 rounded">
                    <Activity className="h-4 w-4 text-purple-500" />
                    <span className="text-sm">AR Breathing: Active</span>
                  </div>
                )}

                {!lastGameAction && !lastGesture && !arBreathingActive && (
                  <div className="text-center text-gray-500 py-4">
                    <Volume2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Say "Hey {settings.assistantName}" to get started!</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Integration Examples */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Integration Examples</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm space-y-2">
                  <p><strong>Chatbot Integration:</strong></p>
                  <code className="block p-2 bg-gray-100 rounded text-xs">
                    window.addEventListener('voice-chat-command', (e) => {`{`}<br/>
                    &nbsp;&nbsp;openChatbot();<br/>
                    {`}`});
                  </code>
                </div>

                <div className="text-sm space-y-2">
                  <p><strong>Game Integration:</strong></p>
                  <code className="block p-2 bg-gray-100 rounded text-xs">
                    window.addEventListener('voice-game-action', (e) => {`{`}<br/>
                    &nbsp;&nbsp;game.performAction(e.detail.intent);<br/>
                    {`}`});
                  </code>
                </div>

                <div className="text-sm space-y-2">
                  <p><strong>AR Integration:</strong></p>
                  <code className="block p-2 bg-gray-100 rounded text-xs">
                    window.addEventListener('voice-ar-command', (e) => {`{`}<br/>
                    &nbsp;&nbsp;arBreathing.toggle(e.detail.intent);<br/>
                    {`}`});
                  </code>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Voice Assistant Widget */}
        <VoiceAssistantWidget 
          position="bottom-right"
          compact={false}
        />
      </div>
    </div>
  );
}

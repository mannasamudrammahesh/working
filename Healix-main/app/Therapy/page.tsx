"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Info, Heart, Mic, Sword } from "lucide-react";
import { BackButton } from "@/components/ui/back-button";
import OptimizedMoodPetCompanion from "@/components/OptimizedMoodPetCompanion";
import VoiceAssistant from "@/components/VoiceAssistant";
import HealixLogo from "@/components/HealixLogo";
import BossBattleGame from "@/components/BossBattleGame";
import PerformanceMonitor from "@/components/PerformanceMonitor";

export default function TherapyPage() {
  const [activeTab, setActiveTab] = useState("bossbattle");
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);

  const toggleVoiceAssistant = () => {
    setShowVoiceAssistant(!showVoiceAssistant);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto p-6">
        {/* Navigation Header - Match Home Layout */}
        <nav className="relative">
          <div className="flex p-10 items-center justify-between font-bold pb-40">
            <div className="flex items-center gap-3">
              <HealixLogo width={35} height={35} textSize="text-2xl" />
            </div>
            <div className="flex items-center">
              <BackButton />
            </div>
          </div>
        </nav>

        {/* Header Section */}
        <div className="text-center mb-8 -mt-32">
          <div className="mb-4">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Mental Health Therapy Hub
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Your comprehensive mental wellness companion featuring interactive
            therapy, guided activities, and AI-powered support for your mental
            health journey.
          </p>
        </div>

        {/* Voice Assistant Toggle */}
        <div className="flex items-center justify-center mb-8">
          <Button
            onClick={toggleVoiceAssistant}
            variant={showVoiceAssistant ? "default" : "outline"}
            size="lg"
            className="flex items-center gap-3 px-8 py-3 text-lg shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <Mic className="h-5 w-5" />
            {showVoiceAssistant
              ? "Voice Assistant Active"
              : "Activate Voice Assistant"}
            {showVoiceAssistant && (
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            )}
          </Button>
        </div>

        {/* Voice Assistant Instructions */}
        {showVoiceAssistant && (
          <Alert className="mb-8 max-w-2xl mx-auto border-2 border-blue-200 bg-blue-50">
            <Info className="h-5 w-5 text-blue-600" />
            <AlertTitle className="text-blue-800">
              Voice Assistant Active
            </AlertTitle>
            <AlertDescription className="text-blue-700">
              Say <strong>"Hey Healix"</strong> to activate voice commands. Ask
              about anxiety, depression, stress, or sleep issues. Make sure your
              microphone is enabled in your browser!
            </AlertDescription>
          </Alert>
        )}

        {/* Main Content Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-8"
        >
          <TabsList className="grid w-full max-w-4xl mx-auto grid-cols-2 h-16 bg-white/80 backdrop-blur-sm shadow-lg border-2 border-gray-200">
            <TabsTrigger
              value="bossbattle"
              className="flex items-center gap-3 text-lg font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300"
            >
              <Sword className="h-5 w-5" />
              Boss Battle
            </TabsTrigger>
            <TabsTrigger
              value="moodpet"
              className="flex items-center gap-3 text-lg font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-red-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300"
            >
              <Heart className="h-5 w-5" />
              MoodPet Companion
            </TabsTrigger>
          </TabsList>

          <TabsContent value="bossbattle" className="space-y-6">
            <div className="max-w-6xl mx-auto">
              <BossBattleGame />
            </div>
          </TabsContent>

          <TabsContent value="moodpet" className="space-y-6">
            <div className="max-w-6xl mx-auto">
              <OptimizedMoodPetCompanion />
            </div>
          </TabsContent>
        </Tabs>

        {/* Voice Assistant */}
        {showVoiceAssistant && <VoiceAssistant />}

        {/* Performance Monitor for debugging */}
        {process.env.NODE_ENV === "development" && <PerformanceMonitor />}
      </div>
    </div>
  );
}

"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useUser } from '@clerk/nextjs';

export interface UserSettings {
  assistantName: string;
  userName: string;
  voiceEnabled: boolean;
  voiceLanguage: string;
  selectedVoice: string;
  voiceSpeed: number;
  voicePitch: number;
  voiceVolume: number;
  gestureEnabled: boolean;
  autoActivate: boolean;
  wakeWord: string;
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
  soundEffects: boolean;
  privacyMode: boolean;
}

const defaultSettings: UserSettings = {
  assistantName: 'Healix',
  userName: '',
  voiceEnabled: true,
  voiceLanguage: 'en-US',
  selectedVoice: 'warm-female',
  voiceSpeed: 0.9,
  voicePitch: 1.1,
  voiceVolume: 0.8,
  gestureEnabled: false,
  autoActivate: true,
  wakeWord: 'healix',
  theme: 'system',
  notifications: true,
  soundEffects: true,
  privacyMode: false,
};

interface UserSettingsContextType {
  settings: UserSettings;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  resetSettings: () => void;
  isLoading: boolean;
}

const UserSettingsContext = createContext<UserSettingsContextType | undefined>(undefined);

export const useUserSettings = () => {
  const context = useContext(UserSettingsContext);
  if (!context) {
    throw new Error('useUserSettings must be used within a UserSettingsProvider');
  }
  return context;
};

interface UserSettingsProviderProps {
  children: ReactNode;
}

export const UserSettingsProvider: React.FC<UserSettingsProviderProps> = ({ children }) => {
  const { user, isLoaded } = useUser();
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  // Load settings from localStorage or user metadata
  useEffect(() => {
    if (!isLoaded) return;

    const loadSettings = async () => {
      try {
        let userSettings = defaultSettings;

        if (user) {
          // Try to load from user metadata first
          const metadata = user.publicMetadata as any;
          if (metadata?.userSettings) {
            userSettings = { ...defaultSettings, ...metadata.userSettings };
          } else {
            // Fallback to localStorage
            const stored = localStorage.getItem(`healix-settings-${user.id}`);
            if (stored) {
              userSettings = { ...defaultSettings, ...JSON.parse(stored) };
            }
          }

          // Set user name from Clerk user data
          if (user.firstName || user.lastName) {
            userSettings.userName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
          } else if (user.username) {
            userSettings.userName = user.username;
          }
        } else {
          // For non-authenticated users, use localStorage
          const stored = localStorage.getItem('healix-settings-guest');
          if (stored) {
            userSettings = { ...defaultSettings, ...JSON.parse(stored) };
          }
        }

        setSettings(userSettings);
      } catch (error) {
        console.error('Error loading user settings:', error);
        setSettings(defaultSettings);
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, [user, isLoaded]);

  // Save settings to localStorage and user metadata
  const saveSettings = async (newSettings: UserSettings) => {
    try {
      if (user) {
        // Save to user metadata (using unsafeMetadata as fallback)
        try {
          await user.update({
            unsafeMetadata: {
              ...user.unsafeMetadata,
              userSettings: newSettings,
            },
          });
        } catch (metadataError) {
          console.warn('Could not save to user metadata, using localStorage only:', metadataError);
        }

        // Also save to localStorage as backup
        localStorage.setItem(`healix-settings-${user.id}`, JSON.stringify(newSettings));
      } else {
        // For non-authenticated users, save to localStorage
        localStorage.setItem('healix-settings-guest', JSON.stringify(newSettings));
      }
    } catch (error) {
      console.error('Error saving user settings:', error);
      // Fallback to localStorage only
      const key = user ? `healix-settings-${user.id}` : 'healix-settings-guest';
      localStorage.setItem(key, JSON.stringify(newSettings));
    }
  };

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);
    saveSettings(updatedSettings);
  };

  const resetSettings = () => {
    const resetSettings = { ...defaultSettings };
    if (user && (user.firstName || user.lastName || user.username)) {
      resetSettings.userName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || '';
    }
    setSettings(resetSettings);
    saveSettings(resetSettings);
  };

  return (
    <UserSettingsContext.Provider value={{
      settings,
      updateSettings,
      resetSettings,
      isLoading,
    }}>
      {children}
    </UserSettingsContext.Provider>
  );
};

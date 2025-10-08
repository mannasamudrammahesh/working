# 🎵 Healix Audio Setup Guide

## 📁 Step 1: Create Directory Structure

First, create the required folder structure in your project:

```bash
# Navigate to your project directory
cd "C:\Users\mahi\Downloads\Team Healix\Healix-main"

# Create the audio directory structure
mkdir -p public\audio\therapy\meditation
```

Or manually create these folders:
```
Team Healix\Healix-main\
└── public\
    └── audio\
        └── therapy\
            └── meditation\
```

## 📂 Step 2: Copy Your Audio File

Copy your `healix.mp3` file to the meditation folder:

**From:** `C:\Users\mahi\Downloads\healix.mp3`
**To:** `C:\Users\mahi\Downloads\Team Healix\Healix-main\public\audio\therapy\meditation\healix.mp3`

### Manual Steps:
1. Open File Explorer
2. Navigate to `C:\Users\mahi\Downloads\`
3. Copy `healix.mp3`
4. Navigate to `C:\Users\mahi\Downloads\Team Healix\Healix-main\public\audio\therapy\meditation\`
5. Paste the file here
6. Ensure the file is named exactly `healix.mp3`

## 🎯 Step 3: Verify Integration

Your Healix audio is now integrated! Here's what I've configured:

### **In Music Therapy Page:**
- ✅ Added as the **first track** in meditation category
- ✅ Titled "Healix Meditation" by "Healix Therapy"
- ✅ Appears at the top of the music library
- ✅ Users can manually select and play it

### **In Voice Assistant:**
- ✅ **Prioritized for peaceful music requests**
- ✅ **Plays when users say "play a song" or "peaceful song"**
- ✅ **Smart keyword detection** for "healix", "peaceful", "calm", "relax"
- ✅ **Stress relief integration** - plays when users mention stress/anxiety

## 🎤 Voice Commands That Will Play Your Audio

Users can say any of these commands to play your `healix.mp3`:

### **Direct Commands:**
- **"Hey Healix, play a song"** ✅
- **"Hey Healix, play peaceful music"** ✅
- **"Hey Healix, play meditation music"** ✅
- **"Hey Healix, play calm music"** ✅
- **"Hey Healix, play relaxing music"** ✅

### **Contextual Requests:**
- **"Hey Healix, I'm stressed, play some music"** ✅
- **"Hey Healix, I need to relax"** ✅
- **"Hey Healix, help me calm down"** ✅
- **"Hey Healix, I'm feeling anxious"** ✅

### **General Music Requests:**
- **"Hey Healix, play music"** ✅ (will play your track first)
- **"Hey Healix, start music therapy"** ✅

## 🔧 Step 4: Test Your Setup

### **Manual Testing:**
1. Start your development server: `npm run dev`
2. Navigate to `/music` page
3. Look for "Healix Meditation" at the top of the track list
4. Click to play and verify it works

### **Voice Assistant Testing:**
1. Go to any page with the voice assistant widget
2. Click the microphone button to activate
3. Say: **"Hey Healix, play a peaceful song"**
4. Your `healix.mp3` should start playing
5. The assistant should respond: *"Playing your custom Healix meditation track for deep relaxation and mental wellness."*

## 📋 Technical Details

### **File Configuration:**
```typescript
{
  id: '1',
  title: 'Healix Meditation',
  artist: 'Healix Therapy',
  duration: '10:00',
  url: '/audio/therapy/meditation/healix.mp3',
  category: 'meditation',
  description: 'Custom Healix meditation track for deep relaxation and mental wellness',
  benefits: ['Reduces stress and anxiety', 'Promotes deep relaxation', 'Enhances mindfulness', 'Improves mental clarity'],
  keywords: ['healix', 'meditation', 'peaceful', 'calm', 'relax', 'song', 'music', 'therapy', 'wellness', 'mindfulness', 'zen', 'tranquil']
}
```

### **Priority Logic:**
- **Peaceful/Song requests** → Your Healix audio plays first
- **Stress/Anxiety mentions** → Your Healix audio is prioritized
- **Meditation category** → Your audio appears first in the list
- **Manual selection** → Available in music therapy interface

## 🎵 User Experience

### **Voice Assistant Response:**
When users request peaceful music, they'll hear:
> *"Playing your custom Healix meditation track for deep relaxation and mental wellness."*

### **Music Therapy Interface:**
- Your track appears as **"Healix Meditation"** at the top
- Shows benefits: *"Reduces stress and anxiety, Promotes deep relaxation, Enhances mindfulness, Improves mental clarity"*
- Category badge shows **"meditation"**
- Users can play, pause, adjust volume, and seek through the track

## 🔍 Troubleshooting

### **Audio Not Playing?**
1. **Check file path:** Ensure `healix.mp3` is in `public/audio/therapy/meditation/`
2. **Check file name:** Must be exactly `healix.mp3` (lowercase)
3. **Check file format:** Ensure it's a valid MP3 file
4. **Browser console:** Look for 404 errors or audio loading issues

### **Voice Commands Not Working?**
1. **Activate voice assistant:** Click microphone button first
2. **Say wake word:** Start with "Hey Healix" 
3. **Clear speech:** Speak clearly and wait for response
4. **Check permissions:** Ensure microphone access is granted

### **File Not Found Error?**
```
Error: Failed to load audio: /audio/therapy/meditation/healix.mp3
```
**Solution:** Double-check the file path and ensure the file exists in the correct location.

## ✅ Success Confirmation

Your setup is complete when:
- ✅ File exists at: `public/audio/therapy/meditation/healix.mp3`
- ✅ Music therapy page shows "Healix Meditation" as first track
- ✅ Voice command "Hey Healix, play a peaceful song" plays your audio
- ✅ Manual playback works in the music interface
- ✅ Voice assistant responds with custom message about your track

Your Healix meditation audio is now fully integrated into both the manual music therapy interface and the AI voice assistant system!

# 🚀 Healix Quick Start Guide

## ⚡ Fastest Way to Get Started

### Step 1: Run the Automated Startup Script
```powershell
.\start_healix.ps1
```

That's it! The script will:
- ✅ Check prerequisites (Python, Node.js)
- ✅ Start the backend server
- ✅ Start the frontend server
- ✅ Verify both are running
- ✅ Display access URLs

---

## 🎯 What to Expect

### Backend Terminal:
```
🚀 Starting Healix AI Backend...
============================================================
📝 Loading Whisper model for Speech-to-Text...
✅ Whisper base model loaded successfully
🧠 Loading Enhanced DialoGPT for Dynamic Conversations...
✅ Enhanced DialoGPT loaded successfully
   ✓ Dynamic response generation enabled
   ✓ NO predefined responses
   ✓ Multilingual support (EN, HI, TE, TA, KN, GU)
🎉 Healix AI Backend started successfully!
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### Frontend Terminal:
```
ready - started server on 0.0.0.0:3000
```

---

## 🌐 Access the Application

1. **Open Browser:** http://localhost:3000
2. **Allow Microphone:** Grant permission when prompted
3. **Select Language:** Choose from Settings (English, Hindi, Telugu)
4. **Test Voice Assistant:**
   - English: Say "Hey Healix"
   - Hindi: Say "हे हीलिक्स"
   - Telugu: Say "హే హీలిక్స్"

---

## 🧪 Quick Test

### Test Backend:
```powershell
curl http://localhost:8000/health
```

### Test Voice Assistant:
1. Click the microphone icon
2. Say "Hey Healix"
3. Ask: "I'm feeling stressed"
4. Listen to the AI response

---

## 🐛 Quick Troubleshooting

### Backend Not Starting?
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python main.py
```

### Frontend Not Starting?
```powershell
cd Healix-main
npm install
npm run dev
```

### Voice Not Working?
1. Check microphone permissions
2. Use Chrome or Edge browser
3. Ensure backend is running
4. Check browser console (F12)

---

## 📚 More Information

- **Full Setup Guide:** `SETUP_AND_FIX_GUIDE.md`
- **All Fixes:** `FIXES_IMPLEMENTED.md`
- **Test Suite:** `python backend/test_multilingual.py`

---

## ✅ Success Checklist

- [ ] Backend running (http://localhost:8000)
- [ ] Frontend running (http://localhost:3000)
- [ ] Microphone permission granted
- [ ] Wake word activates assistant
- [ ] AI responds in selected language

---

**Need Help?** Check the full documentation in `SETUP_AND_FIX_GUIDE.md`

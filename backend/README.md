# AI Voice Assistant Backend

Python FastAPI backend providing speech-to-text, translation, conversational AI, and text-to-speech services.

## 🚀 Quick Start

```bash
# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

## 📋 Dependencies

- **FastAPI**: Web framework
- **Whisper**: Speech-to-text
- **Transformers**: DialoGPT and Opus-MT models
- **TTS**: Text-to-speech
- **PyTorch**: ML framework
- **Uvicorn**: ASGI server

## 🔧 API Endpoints

### Speech-to-Text
```bash
POST /stt
Content-Type: multipart/form-data

# Form data:
- audio_file: Audio file (WAV, MP3, etc.)
- session_id: Session identifier
```

### Translation
```bash
POST /translate
Content-Type: application/json

{
  "text": "Hello world",
  "source_lang": "en",
  "target_lang": "hi"
}
```

### Chat
```bash
POST /chat
Content-Type: application/json

{
  "text": "How are you?",
  "session_id": "user-123",
  "language": "en"
}
```

### Text-to-Speech
```bash
POST /tts?text=Hello&language=en&session_id=user-123
```

## 🌐 Supported Languages

- English (en)
- Hindi (hi)
- Telugu (te)
- Tamil (ta)
- Kannada (kn)
- Malayalam (ml)
- Marathi (mr)
- Bengali (bn)
- Gujarati (gu)
- Punjabi (pa)

## 🔧 Configuration

Set environment variables for customization:

```bash
# Optional: Custom model paths
WHISPER_MODEL=base
DIALOGPT_MODEL=microsoft/DialoGPT-medium
```

## 📊 Performance

- **STT Latency**: ~2-5 seconds
- **Translation**: ~1-2 seconds
- **Chat Response**: ~3-8 seconds
- **TTS Generation**: ~2-4 seconds

## 🐛 Troubleshooting

### Common Issues

1. **Model Loading Errors:**
   ```bash
   # Clear model cache
   rm -rf ~/.cache/huggingface/
   ```

2. **Memory Issues:**
   ```bash
   # Use smaller models
   export WHISPER_MODEL=tiny
   ```

3. **CUDA Errors:**
   ```bash
   # Force CPU usage
   export CUDA_VISIBLE_DEVICES=""
   ```

## 📈 Monitoring

Access the interactive API docs at: `http://localhost:8000/docs`

Health check: `http://localhost:8000/health`

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import multer from 'multer';
import axios from 'axios';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const PYTHON_BACKEND_URL = process.env.PYTHON_BACKEND_URL || 'http://localhost:8000';

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept audio files
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'));
    }
  }
});

// Error handling middleware
app.use((error: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', error);
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
    }
  }
  res.status(500).json({ error: 'Internal server error' });
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    backend_url: PYTHON_BACKEND_URL
  });
});

// Speech-to-Text endpoint
app.post('/api/stt', upload.single('audio'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    const sessionId = req.body.sessionId || 'default';
    
    // Create FormData for Python backend
    const FormData = require('form-data');
    const formData = new FormData();
    formData.append('audio_file', req.file.buffer, {
      filename: 'audio.wav',
      contentType: req.file.mimetype
    });
    formData.append('session_id', sessionId);

    const response = await axios.post(`${PYTHON_BACKEND_URL}/stt`, formData, {
      headers: {
        ...formData.getHeaders(),
      },
      timeout: 30000, // 30 second timeout
    });

    res.json(response.data);
  } catch (error: any) {
    console.error('STT Error:', error.message);
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else if (error.code === 'ECONNREFUSED') {
      res.status(503).json({ error: 'Python backend is not running' });
    } else {
      res.status(500).json({ error: 'STT processing failed' });
    }
  }
});

// Translation endpoint
app.post('/api/translate', async (req: Request, res: Response) => {
  try {
    const { text, source_lang, target_lang } = req.body;
    
    if (!text || !source_lang || !target_lang) {
      return res.status(400).json({ error: 'Missing required fields: text, source_lang, target_lang' });
    }

    const response = await axios.post(`${PYTHON_BACKEND_URL}/translate`, {
      text,
      source_lang,
      target_lang
    }, {
      timeout: 10000,
    });

    res.json(response.data);
  } catch (error: any) {
    console.error('Translation Error:', error.message);
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else if (error.code === 'ECONNREFUSED') {
      res.status(503).json({ error: 'Python backend is not running' });
    } else {
      res.status(500).json({ error: 'Translation failed' });
    }
  }
});

// Chat endpoint
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { text, session_id, language } = req.body;
    
    if (!text || !session_id) {
      return res.status(400).json({ error: 'Missing required fields: text, session_id' });
    }

    const response = await axios.post(`${PYTHON_BACKEND_URL}/chat`, {
      text,
      session_id,
      language: language || 'en'
    }, {
      timeout: 15000,
    });

    res.json(response.data);
  } catch (error: any) {
    console.error('Chat Error:', error.message);
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else if (error.code === 'ECONNREFUSED') {
      res.status(503).json({ error: 'Python backend is not running' });
    } else {
      res.status(500).json({ error: 'Chat processing failed' });
    }
  }
});

// Text-to-Speech endpoint
app.post('/api/tts', async (req: Request, res: Response) => {
  try {
    const { text, language, session_id } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: 'Missing required field: text' });
    }

    const response = await axios.post(`${PYTHON_BACKEND_URL}/tts`, null, {
      params: {
        text,
        language: language || 'en',
        session_id: session_id || 'default'
      },
      responseType: 'stream',
      timeout: 20000,
    });

    // Set appropriate headers for audio streaming
    res.set({
      'Content-Type': 'audio/wav',
      'Content-Disposition': `attachment; filename="speech_${session_id || 'default'}.wav"`,
      'Cache-Control': 'no-cache'
    });

    response.data.pipe(res);
  } catch (error: any) {
    console.error('TTS Error:', error.message);
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else if (error.code === 'ECONNREFUSED') {
      res.status(503).json({ error: 'Python backend is not running' });
    } else {
      res.status(500).json({ error: 'TTS processing failed' });
    }
  }
});

// Get sessions endpoint
app.get('/api/sessions', async (req: Request, res: Response) => {
  try {
    const response = await axios.get(`${PYTHON_BACKEND_URL}/sessions`, {
      timeout: 5000,
    });
    res.json(response.data);
  } catch (error: any) {
    console.error('Sessions Error:', error.message);
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else if (error.code === 'ECONNREFUSED') {
      res.status(503).json({ error: 'Python backend is not running' });
    } else {
      res.status(500).json({ error: 'Failed to fetch sessions' });
    }
  }
});

// Clear session endpoint
app.delete('/api/sessions/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const response = await axios.delete(`${PYTHON_BACKEND_URL}/sessions/${sessionId}`, {
      timeout: 5000,
    });
    res.json(response.data);
  } catch (error: any) {
    console.error('Clear Session Error:', error.message);
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else if (error.code === 'ECONNREFUSED') {
      res.status(503).json({ error: 'Python backend is not running' });
    } else {
      res.status(500).json({ error: 'Failed to clear session' });
    }
  }
});

// 404 handler
app.use('*', (req: Request, res: Response) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 AI Voice Assistant Gateway running on port ${PORT}`);
  console.log(`📡 Backend URL: ${PYTHON_BACKEND_URL}`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
});

export default app;

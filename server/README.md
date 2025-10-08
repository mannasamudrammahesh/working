# AI Voice Assistant Gateway

Node.js TypeScript gateway server that proxies requests between the React frontend and Python backend.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
npm start
```

## 📋 Dependencies

- **Express**: Web framework
- **CORS**: Cross-origin resource sharing
- **Multer**: File upload handling
- **Axios**: HTTP client for backend communication
- **Helmet**: Security headers
- **Compression**: Response compression

## 🔧 Configuration

Create `.env` file:

```env
PORT=3001
NODE_ENV=development
PYTHON_BACKEND_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000
```

## 🌐 API Endpoints

### Proxy Endpoints

All endpoints proxy to the Python backend:

- `POST /api/stt` → `POST /stt`
- `POST /api/translate` → `POST /translate`
- `POST /api/chat` → `POST /chat`
- `POST /api/tts` → `POST /tts`
- `GET /api/sessions` → `GET /sessions`
- `DELETE /api/sessions/:id` → `DELETE /sessions/:id`

### Health Check

```bash
GET /health
```

Returns gateway status and backend connectivity.

## 🔒 Security Features

- **CORS**: Configured for frontend origin
- **Helmet**: Security headers
- **File Validation**: Audio file type checking
- **Size Limits**: 10MB file upload limit
- **Error Handling**: Graceful error responses

## 📊 Error Handling

The gateway provides consistent error responses:

```json
{
  "error": "Error description",
  "detail": "Additional error details"
}
```

Common error codes:
- `400`: Bad request
- `502`: Backend unavailable
- `503`: Service unavailable
- `500`: Internal server error

## 🐛 Troubleshooting

### Backend Connection Issues

```bash
# Check if Python backend is running
curl http://localhost:8000/health

# Check gateway logs
npm run dev
```

### File Upload Issues

- Ensure file size < 10MB
- Check file type is audio format
- Verify CORS configuration

### CORS Issues

Update `FRONTEND_URL` in `.env` to match your frontend URL.

## 📈 Performance

- **Request Timeout**: 30 seconds for STT, 20 seconds for TTS
- **File Size Limit**: 10MB
- **Compression**: Enabled for all responses
- **Caching**: No caching (real-time processing)

## 🔧 Development

### Scripts

```bash
npm run dev      # Start with ts-node
npm run build    # Compile TypeScript
npm run start    # Run compiled JavaScript
npm run watch    # Watch mode for development
```

### TypeScript Configuration

- Target: ES2020
- Module: CommonJS
- Strict mode enabled
- Source maps for debugging

## 🚀 Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Variables

Set production environment variables:

```env
NODE_ENV=production
PORT=3001
PYTHON_BACKEND_URL=https://your-backend-url.com
FRONTEND_URL=https://your-frontend-url.com
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

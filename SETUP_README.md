# Gwan (formerly Resolv) - Setup for Emergent Platform

## Overview
Gwan is an AI-powered accountability partner app for building lasting habits. This app has been successfully configured to run on the Emergent platform.

## Project Structure
```
/app
├── backend/          # FastAPI backend (minimal API server)
│   ├── server.py     # Main FastAPI application
│   ├── requirements.txt
│   └── .env          # Backend environment variables
├── frontend/         # React + Vite frontend application
│   ├── src/          # React source code
│   ├── public/       # Static assets
│   ├── package.json
│   ├── vite.config.ts
│   └── .env          # Frontend environment variables
└── README.md
```

## Services Running

### Backend (Port 8001)
- **Framework**: FastAPI
- **Purpose**: API server for health checks and future endpoints
- **Endpoint**: `/api/health` - Health check endpoint
- **Managed by**: Supervisor (`backend` program)

### Frontend (Port 3000)
- **Framework**: React 19 + Vite + TypeScript
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **Features**: 
  - Goal tracking
  - Daily check-ins
  - Streak management
  - AI chat (requires Anthropic API key)
  - Community features
- **Managed by**: Supervisor (`frontend` program)

### MongoDB (Port 27017)
- **Purpose**: Database for future backend integration
- **Connection String**: `mongodb://localhost:27017/resolv`
- **Managed by**: Supervisor (`mongodb` program)

## Environment Configuration

### Frontend (.env)
```
REACT_APP_BACKEND_URL=https://d9aba242-f4ed-4798-9369-33e97e4f803c.preview.emergentagent.com
VITE_BACKEND_URL=https://d9aba242-f4ed-4798-9369-33e97e4f803c.preview.emergentagent.com
VITE_ANTHROPIC_API_KEY=<optional - for AI chat features>
```

### Backend (.env)
```
MONGO_URL=mongodb://localhost:27017/resolv
```

## Service Management

### Check Status
```bash
sudo supervisorctl status
```

### Restart Services
```bash
# Restart all services
sudo supervisorctl restart all

# Restart specific service
sudo supervisorctl restart frontend
sudo supervisorctl restart backend
```

### View Logs
```bash
# Frontend logs
tail -f /var/log/supervisor/frontend.out.log
tail -f /var/log/supervisor/frontend.err.log

# Backend logs
tail -f /var/log/supervisor/backend.out.log
tail -f /var/log/supervisor/backend.err.log
```

## Key Features

### 1. Mascot Character: Gwan
- Renamed from "Kira" to "Gwan"
- AI-powered accountability partner
- Multiple emotional states (excited, proud, concerned, determined, playful, sleeping, thinking)
- Provides contextual feedback and encouragement

### 2. Habit Tracking
- Create custom goals with emojis
- Daily check-ins with mood tracking
- Streak tracking and visualization
- Skip reasons and pattern detection

### 3. Data Storage
- Currently uses browser localStorage and IndexedDB
- All data persists locally in the user's browser
- MongoDB ready for future backend integration

### 4. AI Integration (Optional)
- Requires Anthropic API key (Claude)
- Provides personalized accountability messages
- Falls back to smart contextual responses if no API key

## Development

### Frontend Development
```bash
cd /app/frontend
yarn install
yarn start  # Runs on port 3000
```

### Backend Development
```bash
cd /app/backend
pip install -r requirements.txt
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

## Important Notes

### ⚠️ DO NOT MODIFY
- Supervisor configuration in `/etc/supervisor/conf.d/`
- Environment variable: `REACT_APP_BACKEND_URL` (auto-configured for Emergent)
- Port configurations (3000 for frontend, 8001 for backend)

### Current State
- ✅ Frontend fully functional with local storage
- ✅ Backend running with health check endpoint
- ✅ All services managed by Supervisor
- ✅ Hot reload enabled for development
- ⚠️ AI chat requires Anthropic API key (optional)
- 📝 MongoDB ready for future backend integration

## Access Points

- **Frontend**: Available at your Emergent preview URL
- **Backend API**: `https://<your-preview-url>/api/health`
- **Local Frontend**: `http://localhost:3000`
- **Local Backend**: `http://localhost:8001`

## Changes Made for Emergent Platform

1. **Restructured** from flat React app to `/frontend` and `/backend` structure
2. **Configured Vite** for Emergent's proxy and WebSocket HMR
3. **Created minimal FastAPI backend** for health checks
4. **Set up environment variables** for Emergent platform
5. **Updated package.json** with proper start script
6. **Renamed mascot** from "Kira" to "Gwan" throughout the codebase

## Next Steps (Optional)

1. **Add Anthropic API Key** to enable AI chat features:
   ```bash
   echo 'VITE_ANTHROPIC_API_KEY=your_key_here' >> /app/frontend/.env
   sudo supervisorctl restart frontend
   ```

2. **Implement Backend API** for data persistence:
   - User authentication
   - Goal CRUD operations
   - Check-in history
   - Analytics endpoints

3. **Connect to MongoDB** for persistent storage across sessions

---

**Note**: This app is production-ready for local storage mode. Backend integration is optional and can be added incrementally.

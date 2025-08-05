# 🚀 Quick Setup Instructions

## 🎯 For Immediate Testing (GitHub Codespaces)

### Step 1: Start the Backend
```bash
# Option A: Use the startup script
./start-backend.sh

# Option B: Manual setup
cd backend
pip install --break-system-packages fastapi uvicorn python-multipart ultralytics pillow opencv-python
python main.py
```

### Step 2: Start the Frontend
```bash
# Option A: Use the startup script
./start-frontend.sh

# Option B: Manual setup
cd frontend
npm install
# Update .env with your Codespace URL
echo "VITE_API_BASE_URL=https://YOUR-CODESPACE-NAME-8000.app.github.dev" > .env
npm run dev
```

### Step 3: Access Your Application
- **Frontend**: `https://YOUR-CODESPACE-NAME-5173.app.github.dev`
- **Backend API**: `https://YOUR-CODESPACE-NAME-8000.app.github.dev`
- **API Docs**: `https://YOUR-CODESPACE-NAME-8000.app.github.dev/docs`

## 🔧 Configuration

### Update Frontend Environment
Edit `frontend/.env`:
```env
VITE_API_BASE_URL=https://YOUR-CODESPACE-NAME-8000.app.github.dev
```

### Add Your YOLO Model
1. Place your `best.pt` file in the `backend/` directory
2. If you don't have one, the app will use YOLOv8n as fallback

## 🧪 Quick Test

1. **Health Check**: Visit the frontend and look for the green status indicator
2. **Risk Assessment**: Upload any image to test object detection
3. **Zone Locator**: Select "Fire Extinguisher" and find safe zones

## 🐛 Troubleshooting

### Backend Won't Start
```bash
# Install missing dependencies
pip install --break-system-packages -r backend/requirements.txt

# Or use the test server
cd backend
python test_server.py
```

### Frontend Can't Connect
1. Check if backend is running on port 8000
2. Update the `VITE_API_BASE_URL` in `frontend/.env`
3. Ensure CORS is enabled (already configured)

### Missing Dependencies
```bash
# Backend
cd backend && pip install --break-system-packages fastapi uvicorn

# Frontend  
cd frontend && npm install
```

## 🎉 Success Indicators

✅ **Backend**: See "Space Station Maintenance Assistant API is running! 🚀"  
✅ **Frontend**: Green status indicator on landing page  
✅ **Integration**: Upload works and returns detection results

---

**Ready to maintain space stations with AI! 🛰️**
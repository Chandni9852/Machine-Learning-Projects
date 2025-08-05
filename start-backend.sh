#!/bin/bash

echo "🛰️ Starting Space Station AI Backend..."
echo "======================================"

# Navigate to backend directory
cd backend

# Check if virtual environment exists, create if not
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install dependencies
echo "Installing Python dependencies..."
pip install -r requirements.txt

# Check if best.pt exists
if [ ! -f "best.pt" ]; then
    echo "⚠️  Warning: best.pt model file not found!"
    echo "The application will use YOLOv8n as fallback."
    echo "Place your custom best.pt file in the backend directory for optimal performance."
fi

# Start the FastAPI server
echo "🚀 Starting FastAPI server on port 8000..."
echo "API will be available at: http://localhost:8000"
echo "API Documentation: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop the server"
echo "======================================"

python main.py
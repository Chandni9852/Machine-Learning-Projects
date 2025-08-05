#!/bin/bash

echo "🚀 Starting Space Station AI Frontend..."
echo "======================================="

# Navigate to frontend directory
cd frontend

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing npm dependencies..."
    npm install
fi

# Check if .env file exists and prompt for Codespace URL
if [ ! -f ".env" ]; then
    echo ""
    echo "⚠️  Environment file not found!"
    echo "Creating .env file..."
    echo ""
    echo "If you're using GitHub Codespaces, please enter your Codespace name:"
    echo "Example: If your Codespace URL is 'https://mycodespace-5173.app.github.dev'"
    echo "Then enter: mycodespace"
    echo ""
    read -p "Enter your Codespace name (or press Enter for localhost): " codespace_name
    
    if [ -z "$codespace_name" ]; then
        echo "VITE_API_BASE_URL=http://localhost:8000" > .env
        echo "Using localhost for backend URL"
    else
        echo "VITE_API_BASE_URL=https://${codespace_name}-8000.app.github.dev" > .env
        echo "Using Codespace URL: https://${codespace_name}-8000.app.github.dev"
    fi
    
    echo "VITE_APP_NAME=Space Station Maintenance Assistant" >> .env
    echo ""
    echo "✅ Environment file created!"
fi

# Display current backend URL
echo ""
echo "Current backend URL:"
cat .env | grep VITE_API_BASE_URL
echo ""

# Start the development server
echo "🚀 Starting React development server..."
echo "Frontend will be available at: http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop the server"
echo "======================================="

npm run dev
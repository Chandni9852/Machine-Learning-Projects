#!/usr/bin/env python3
"""
Simple test script to verify the FastAPI setup works without YOLO dependencies
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

app = FastAPI(title="Space Station Test API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/ping")
async def ping():
    return {
        "message": "Space Station Maintenance Assistant API is running! 🚀",
        "status": "healthy",
        "api_version": "1.0.0"
    }

@app.get("/")
async def root():
    return {
        "message": "Welcome to Space Station Maintenance Assistant API 🛰️",
        "endpoints": [
            "/api/ping - Health check",
            "/docs - API documentation"
        ],
        "version": "1.0.0"
    }

if __name__ == "__main__":
    print("🛰️ Starting Space Station Test Server...")
    print("This is a minimal test server without YOLO dependencies")
    print("Access at: http://localhost:8000")
    uvicorn.run("test_server:app", host="0.0.0.0", port=8000, reload=True)
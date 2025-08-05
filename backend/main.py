from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional, Dict, Any
import uvicorn
import os
from dotenv import load_dotenv

from predict import detector

# Load environment variables
load_dotenv()

app = FastAPI(
    title="Space Station Maintenance Assistant API",
    description="AI-powered maintenance assistant for space stations using YOLOv8 object detection",
    version="1.0.0"
)

# CORS middleware for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models for request/response
class PingResponse(BaseModel):
    message: str
    status: str
    api_version: str

class LocatorRequest(BaseModel):
    object_type: str

class PredictionResponse(BaseModel):
    detected_objects: list
    total_objects: int
    inferred_zone: str
    fire_risk_score: float
    risk_level: str
    recommendations: list

class SafeZonesResponse(BaseModel):
    object_type: str
    safe_zones: list
    total_safe_zones: int
    recommendations: list

# Health check endpoint
@app.get("/api/ping", response_model=PingResponse)
async def ping():
    """Health check endpoint to verify API is running"""
    return PingResponse(
        message="Space Station Maintenance Assistant API is running! 🚀",
        status="healthy",
        api_version="1.0.0"
    )

@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "message": "Welcome to Space Station Maintenance Assistant API 🛰️",
        "endpoints": [
            "/api/ping - Health check",
            "/api/predict - Object detection and risk assessment",
            "/api/locator - Safe zone recommendations",
            "/docs - API documentation"
        ],
        "version": "1.0.0"
    }

@app.post("/api/predict", response_model=PredictionResponse)
async def predict_objects(file: UploadFile = File(...)):
    """
    Upload an image for object detection and risk assessment
    
    Args:
        file: Image file (JPG, PNG, etc.)
        
    Returns:
        Detection results with risk assessment
    """
    try:
        # Validate file type
        if not file.content_type.startswith('image/'):
            raise HTTPException(
                status_code=400, 
                detail="File must be an image (JPG, PNG, etc.)"
            )
        
        # Read image data
        image_data = await file.read()
        
        if len(image_data) == 0:
            raise HTTPException(
                status_code=400,
                detail="Empty file uploaded"
            )
        
        # Process image with YOLO detector
        results = detector.predict_objects(image_data)
        
        if 'error' in results:
            raise HTTPException(
                status_code=500,
                detail=f"Prediction failed: {results['error']}"
            )
        
        return PredictionResponse(**results)
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Internal server error: {str(e)}"
        )

@app.post("/api/locator", response_model=SafeZonesResponse)
async def get_safe_zones(request: LocatorRequest):
    """
    Get safe zone recommendations for specific object types
    
    Args:
        request: Object containing object_type
        
    Returns:
        Safe zone recommendations and relocation advice
    """
    try:
        if not request.object_type:
            raise HTTPException(
                status_code=400,
                detail="object_type is required"
            )
        
        # Get safe zones from detector
        results = detector.get_safe_zones(request.object_type)
        
        return SafeZonesResponse(**results)
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Internal server error: {str(e)}"
        )

@app.get("/api/zones")
async def get_all_zones():
    """Get information about all available zones"""
    try:
        zones_info = []
        for zone, risk_score in detector.zone_risks.items():
            zones_info.append({
                'zone': zone.replace('_', ' ').title(),
                'risk_score': risk_score,
                'risk_level': detector._get_risk_level(risk_score),
                'description': _get_zone_description(zone)
            })
        
        return {
            'zones': sorted(zones_info, key=lambda x: x['risk_score']),
            'total_zones': len(zones_info)
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Internal server error: {str(e)}"
        )

@app.get("/api/objects")
async def get_supported_objects():
    """Get list of supported object types for locator"""
    return {
        'supported_objects': [
            'fire_extinguisher',
            'oxygen_tank', 
            'electrical_panel',
            'fuel_cell',
            'communication_device',
            'emergency_kit',
            'battery',
            'control_panel',
            'power_supply'
        ],
        'high_risk_objects': list(detector.high_risk_objects),
        'critical_safety_objects': list(detector.critical_safety_objects)
    }

def _get_zone_description(zone: str) -> str:
    """Get description for a zone"""
    descriptions = {
        'engine_bay': 'Main propulsion and engine systems',
        'electrical_compartment': 'Power distribution and electrical systems',
        'fuel_storage': 'Fuel tanks and related systems',
        'communications': 'Communication equipment and control systems',
        'living_quarters': 'Crew living and sleeping areas',
        'laboratory': 'Research and experimental facilities',
        'observation_deck': 'Viewing areas and external monitoring',
        'storage_bay': 'General storage and supply areas',
        'docking_port': 'Spacecraft docking and airlock systems',
        'solar_array_control': 'Solar panel control and monitoring'
    }
    return descriptions.get(zone, 'General space station area')

# Error handlers
@app.exception_handler(404)
async def not_found_handler(request, exc):
    return JSONResponse(
        status_code=404,
        content={"message": "Endpoint not found", "status": "error"}
    )

@app.exception_handler(500)
async def internal_error_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"message": "Internal server error", "status": "error"}
    )

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
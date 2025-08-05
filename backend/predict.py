import cv2
import numpy as np
from ultralytics import YOLO
from PIL import Image
import torch
import os
from typing import List, Dict, Tuple, Optional

class SpaceStationDetector:
    def __init__(self, model_path: str = "best.pt"):
        """Initialize the YOLO detector for space station maintenance objects"""
        self.model_path = model_path
        self.model = None
        self.load_model()
        
        # Define risk zones and object classifications
        self.high_risk_objects = {
            'fire_extinguisher', 'oxygen_tank', 'electrical_panel', 
            'control_panel', 'power_supply', 'battery', 'fuel_cell'
        }
        
        self.critical_safety_objects = {
            'fire_extinguisher', 'oxygen_tank', 'emergency_kit', 
            'communication_device', 'life_support'
        }
        
        # Zone risk mapping (mock data for demo)
        self.zone_risks = {
            'engine_bay': 0.9,
            'electrical_compartment': 0.85,
            'fuel_storage': 0.88,
            'communications': 0.3,
            'living_quarters': 0.2,
            'laboratory': 0.4,
            'observation_deck': 0.1,
            'storage_bay': 0.25,
            'docking_port': 0.6,
            'solar_array_control': 0.7
        }

    def load_model(self):
        """Load the YOLO model"""
        try:
            if os.path.exists(self.model_path):
                self.model = YOLO(self.model_path)
                print(f"Model loaded successfully from {self.model_path}")
            else:
                # Fallback to YOLOv8n if custom model not found
                print(f"Custom model {self.model_path} not found, using YOLOv8n")
                self.model = YOLO('yolov8n.pt')
        except Exception as e:
            print(f"Error loading model: {e}")
            self.model = YOLO('yolov8n.pt')

    def predict_objects(self, image_data: bytes) -> Dict:
        """Detect objects in the uploaded image and assess risks"""
        try:
            # Convert bytes to PIL Image
            image = Image.open(io.BytesIO(image_data))
            
            # Convert to numpy array for YOLO
            img_array = np.array(image)
            
            # Run YOLO prediction
            results = self.model(img_array)
            
            detected_objects = []
            fire_risk_score = 0.0
            
            for result in results:
                boxes = result.boxes
                if boxes is not None:
                    for box in boxes:
                        # Extract detection info
                        conf = float(box.conf.cpu().numpy()[0])
                        cls_id = int(box.cls.cpu().numpy()[0])
                        class_name = self.model.names[cls_id]
                        
                        # Get bounding box coordinates
                        x1, y1, x2, y2 = box.xyxy.cpu().numpy()[0].astype(int)
                        
                        detected_objects.append({
                            'object': class_name,
                            'confidence': round(conf, 3),
                            'bbox': [int(x1), int(y1), int(x2), int(y2)],
                            'risk_level': self._assess_object_risk(class_name)
                        })
                        
                        # Calculate fire risk based on detected objects
                        fire_risk_score += self._calculate_fire_risk(class_name, conf)
            
            # Infer zone based on detected objects
            inferred_zone = self._infer_zone(detected_objects)
            
            # Normalize fire risk score
            fire_risk_score = min(fire_risk_score, 1.0)
            
            return {
                'detected_objects': detected_objects,
                'total_objects': len(detected_objects),
                'inferred_zone': inferred_zone,
                'fire_risk_score': round(fire_risk_score, 3),
                'risk_level': self._get_risk_level(fire_risk_score),
                'recommendations': self._generate_recommendations(detected_objects, fire_risk_score)
            }
            
        except Exception as e:
            print(f"Prediction error: {e}")
            return {
                'error': str(e),
                'detected_objects': [],
                'total_objects': 0,
                'inferred_zone': 'unknown',
                'fire_risk_score': 0.0,
                'risk_level': 'unknown'
            }

    def _assess_object_risk(self, object_name: str) -> str:
        """Assess risk level of detected object"""
        if object_name.lower() in self.high_risk_objects:
            return 'high'
        elif object_name.lower() in self.critical_safety_objects:
            return 'critical'
        else:
            return 'low'

    def _calculate_fire_risk(self, object_name: str, confidence: float) -> float:
        """Calculate fire risk contribution of detected object"""
        risk_multipliers = {
            'fire_extinguisher': -0.1,  # Reduces risk
            'oxygen_tank': 0.3,
            'electrical_panel': 0.25,
            'battery': 0.2,
            'fuel_cell': 0.4,
            'wire': 0.15,
            'electronics': 0.2
        }
        
        base_risk = risk_multipliers.get(object_name.lower(), 0.1)
        return base_risk * confidence

    def _infer_zone(self, detected_objects: List[Dict]) -> str:
        """Infer space station zone based on detected objects"""
        object_names = [obj['object'].lower() for obj in detected_objects]
        
        # Zone inference logic
        if any(obj in ['electrical_panel', 'battery', 'power_supply'] for obj in object_names):
            return 'electrical_compartment'
        elif any(obj in ['fuel_cell', 'fuel_tank'] for obj in object_names):
            return 'fuel_storage'
        elif any(obj in ['bed', 'chair', 'table'] for obj in object_names):
            return 'living_quarters'
        elif any(obj in ['computer', 'monitor', 'keyboard'] for obj in object_names):
            return 'communications'
        elif any(obj in ['bottle', 'container'] for obj in object_names):
            return 'storage_bay'
        else:
            return 'general_area'

    def _get_risk_level(self, fire_risk_score: float) -> str:
        """Convert numeric risk score to categorical level"""
        if fire_risk_score >= 0.7:
            return 'critical'
        elif fire_risk_score >= 0.4:
            return 'high'
        elif fire_risk_score >= 0.2:
            return 'medium'
        else:
            return 'low'

    def _generate_recommendations(self, detected_objects: List[Dict], fire_risk_score: float) -> List[str]:
        """Generate safety recommendations based on detection results"""
        recommendations = []
        
        if fire_risk_score > 0.5:
            recommendations.append("⚠️ High fire risk detected - conduct immediate safety inspection")
            recommendations.append("🔥 Ensure fire suppression systems are active and accessible")
        
        for obj in detected_objects:
            if obj['risk_level'] == 'critical':
                recommendations.append(f"🚨 Critical object detected: {obj['object']} - verify safety protocols")
            elif obj['risk_level'] == 'high':
                recommendations.append(f"⚡ High-risk object: {obj['object']} - monitor closely")
        
        if not recommendations:
            recommendations.append("✅ No critical risks detected - maintain routine monitoring")
            
        return recommendations

    def get_safe_zones(self, object_type: str) -> Dict:
        """Get safe relocation zones for specific object types"""
        object_type = object_type.lower()
        
        # Safety requirements for different object types
        safety_requirements = {
            'fire_extinguisher': ['low_risk', 'accessible', 'central'],
            'oxygen_tank': ['low_risk', 'ventilated', 'secure'],
            'electrical_panel': ['dry', 'accessible', 'isolated'],
            'fuel_cell': ['isolated', 'ventilated', 'monitored'],
            'communication_device': ['central', 'powered', 'accessible'],
            'emergency_kit': ['accessible', 'central', 'visible']
        }
        
        # Get zones that meet safety requirements
        safe_zones = []
        requirements = safety_requirements.get(object_type, ['low_risk'])
        
        for zone, risk_score in self.zone_risks.items():
            zone_safety = self._evaluate_zone_safety(zone, requirements, risk_score)
            if zone_safety['is_safe']:
                safe_zones.append({
                    'zone': zone.replace('_', ' ').title(),
                    'risk_score': risk_score,
                    'safety_rating': zone_safety['rating'],
                    'reasons': zone_safety['reasons']
                })
        
        # Sort by safety rating
        safe_zones.sort(key=lambda x: x['risk_score'])
        
        return {
            'object_type': object_type.replace('_', ' ').title(),
            'safe_zones': safe_zones[:5],  # Top 5 safest zones
            'total_safe_zones': len(safe_zones),
            'recommendations': self._get_relocation_recommendations(object_type)
        }

    def _evaluate_zone_safety(self, zone: str, requirements: List[str], risk_score: float) -> Dict:
        """Evaluate if a zone meets safety requirements"""
        zone_properties = {
            'communications': ['central', 'powered', 'accessible'],
            'living_quarters': ['accessible', 'central'],
            'laboratory': ['controlled', 'monitored'],
            'observation_deck': ['isolated', 'visible'],
            'storage_bay': ['secure', 'accessible'],
            'docking_port': ['isolated', 'monitored'],
        }
        
        zone_props = zone_properties.get(zone, [])
        met_requirements = len(set(requirements) & set(zone_props))
        safety_rating = met_requirements / len(requirements) if requirements else 1.0
        
        # Factor in risk score
        if risk_score < 0.3:
            safety_rating += 0.2
        elif risk_score > 0.7:
            safety_rating -= 0.3
            
        is_safe = safety_rating >= 0.6 and risk_score < 0.6
        
        reasons = []
        if risk_score < 0.3:
            reasons.append("Low risk zone")
        if met_requirements > 0:
            reasons.append(f"Meets {met_requirements}/{len(requirements)} safety requirements")
        if not reasons:
            reasons.append("Basic safety compliance")
            
        return {
            'is_safe': is_safe,
            'rating': round(safety_rating, 2),
            'reasons': reasons
        }

    def _get_relocation_recommendations(self, object_type: str) -> List[str]:
        """Get specific recommendations for object relocation"""
        recommendations = {
            'fire_extinguisher': [
                "🚨 Place in easily accessible locations",
                "🔄 Ensure clear evacuation routes",
                "📍 Mark location clearly with signage"
            ],
            'oxygen_tank': [
                "💨 Ensure proper ventilation",
                "🔒 Secure against movement during emergencies",
                "🌡️ Monitor temperature conditions"
            ],
            'electrical_panel': [
                "⚡ Keep away from water sources",
                "🔧 Maintain clear access for maintenance",
                "🚪 Ensure adequate clearance space"
            ]
        }
        
        return recommendations.get(object_type, [
            "📋 Follow standard safety protocols",
            "✅ Verify zone compatibility",
            "🔍 Regular safety inspections"
        ])

# Global detector instance
detector = SpaceStationDetector()

import io
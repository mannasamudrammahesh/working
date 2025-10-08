#!/usr/bin/env python3
"""
Advanced Emotion Detection Service for MoodPet
Integrates Hugging Face transformers, OpenCV, and MediaPipe for real-time emotion analysis
"""

import cv2
import numpy as np
import base64
import json
import time
from flask import Flask, request, jsonify
from flask_cors import CORS
from typing import Dict, List, Tuple, Optional
import logging
from io import BytesIO
from PIL import Image
import mediapipe as mp

# Try to import transformers (Hugging Face)
try:
    from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
    HF_AVAILABLE = True
except ImportError:
    HF_AVAILABLE = False
    print("Hugging Face transformers not available. Using fallback emotion detection.")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

class EmotionDetector:
    def __init__(self):
        # Initialize MediaPipe Face Detection
        self.mp_face_detection = mp.solutions.face_detection
        self.mp_drawing = mp.solutions.drawing_utils
        self.face_detection = self.mp_face_detection.FaceDetection(
            model_selection=0, min_detection_confidence=0.5
        )
        
        # Initialize Hugging Face emotion classifier if available
        self.emotion_classifier = None
        if HF_AVAILABLE:
            try:
                # Use a lightweight emotion detection model
                self.emotion_classifier = pipeline(
                    "text-classification",
                    model="j-hartmann/emotion-english-distilroberta-base",
                    device=-1  # Use CPU
                )
                logger.info("Hugging Face emotion classifier loaded successfully")
            except Exception as e:
                logger.warning(f"Failed to load HF model: {e}. Using fallback.")
                self.emotion_classifier = None
        
        # Emotion mapping for consistent output
        self.emotion_mapping = {
            'joy': 'happy',
            'happiness': 'happy',
            'sadness': 'sad',
            'anger': 'angry',
            'fear': 'fearful',
            'surprise': 'surprised',
            'disgust': 'disgusted',
            'neutral': 'neutral',
            'love': 'loving',
            'excitement': 'excited',
            'optimism': 'optimistic'
        }
        
        # Fallback emotion detection based on facial features
        self.face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        self.eye_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_eye.xml')
        self.smile_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_smile.xml')
        
    def detect_emotion_from_text(self, text: str) -> Dict:
        """Detect emotion from text using Hugging Face model"""
        if not self.emotion_classifier or not text.strip():
            return {"emotion": "neutral", "confidence": 0.5, "method": "fallback"}
        
        try:
            results = self.emotion_classifier(text)
            if results:
                emotion_raw = results[0]['label'].lower()
                emotion = self.emotion_mapping.get(emotion_raw, emotion_raw)
                confidence = results[0]['score']
                
                return {
                    "emotion": emotion,
                    "confidence": confidence,
                    "method": "huggingface",
                    "raw_emotion": emotion_raw
                }
        except Exception as e:
            logger.error(f"Error in HF emotion detection: {e}")
        
        return {"emotion": "neutral", "confidence": 0.5, "method": "fallback"}
    
    def detect_emotion_from_face(self, image: np.ndarray) -> Dict:
        """Detect emotion from facial features using OpenCV"""
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Detect faces
        faces = self.face_cascade.detectMultiScale(gray, 1.3, 5)
        
        if len(faces) == 0:
            return {"emotion": "neutral", "confidence": 0.0, "method": "no_face_detected"}
        
        # Analyze the first detected face
        (x, y, w, h) = faces[0]
        roi_gray = gray[y:y+h, x:x+w]
        roi_color = image[y:y+h, x:x+w]
        
        # Detect eyes and smile
        eyes = self.eye_cascade.detectMultiScale(roi_gray)
        smiles = self.smile_cascade.detectMultiScale(roi_gray, 1.8, 20)
        
        # Simple emotion inference based on features
        emotion = "neutral"
        confidence = 0.6
        
        if len(smiles) > 0:
            emotion = "happy"
            confidence = 0.8
        elif len(eyes) < 2:
            emotion = "sad"  # Eyes might be closed or hidden
            confidence = 0.7
        
        # Additional analysis based on face dimensions
        face_ratio = w / h
        if face_ratio > 1.2:
            emotion = "surprised"
            confidence = 0.6
        
        return {
            "emotion": emotion,
            "confidence": confidence,
            "method": "opencv_facial_features",
            "face_detected": True,
            "face_count": len(faces),
            "eyes_detected": len(eyes),
            "smiles_detected": len(smiles)
        }
    
    def detect_emotion_advanced(self, image: np.ndarray) -> Dict:
        """Advanced emotion detection using MediaPipe and facial geometry"""
        rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        results = self.face_detection.process(rgb_image)
        
        if not results.detections:
            return {"emotion": "neutral", "confidence": 0.0, "method": "no_face_detected"}
        
        # Get the first detection
        detection = results.detections[0]
        confidence = detection.score[0]
        
        # Extract bounding box
        bbox = detection.location_data.relative_bounding_box
        h, w, _ = image.shape
        x = int(bbox.xmin * w)
        y = int(bbox.ymin * h)
        width = int(bbox.width * w)
        height = int(bbox.height * h)
        
        # Analyze facial region
        face_roi = image[y:y+height, x:x+width]
        
        # Simple emotion analysis based on face geometry
        emotion = self._analyze_face_geometry(face_roi, bbox)
        
        return {
            "emotion": emotion["emotion"],
            "confidence": max(confidence, emotion["confidence"]),
            "method": "mediapipe_geometry",
            "face_detected": True,
            "bbox": {"x": x, "y": y, "width": width, "height": height}
        }
    
    def _analyze_face_geometry(self, face_roi: np.ndarray, bbox) -> Dict:
        """Analyze facial geometry for emotion detection"""
        if face_roi.size == 0:
            return {"emotion": "neutral", "confidence": 0.5}
        
        # Convert to grayscale for analysis
        gray_face = cv2.cvtColor(face_roi, cv2.COLOR_BGR2GRAY)
        
        # Calculate facial features
        height, width = gray_face.shape
        
        # Analyze brightness (can indicate mood)
        brightness = np.mean(gray_face)
        
        # Analyze contrast (can indicate expression intensity)
        contrast = np.std(gray_face)
        
        # Simple heuristics for emotion detection
        if brightness > 120 and contrast > 30:
            return {"emotion": "happy", "confidence": 0.7}
        elif brightness < 80:
            return {"emotion": "sad", "confidence": 0.6}
        elif contrast > 50:
            return {"emotion": "surprised", "confidence": 0.6}
        else:
            return {"emotion": "neutral", "confidence": 0.5}
    
    def get_emotion_color(self, emotion: str) -> str:
        """Get color associated with emotion"""
        emotion_colors = {
            "happy": "#FFD700",      # Gold
            "sad": "#4169E1",        # Royal Blue
            "angry": "#DC143C",      # Crimson
            "fearful": "#9370DB",    # Medium Purple
            "surprised": "#FF69B4",  # Hot Pink
            "disgusted": "#8FBC8F",  # Dark Sea Green
            "neutral": "#808080",    # Gray
            "loving": "#FF1493",     # Deep Pink
            "excited": "#FF4500",    # Orange Red
            "optimistic": "#32CD32"  # Lime Green
        }
        return emotion_colors.get(emotion, "#808080")
    
    def get_animal_emotion_mapping(self, emotion: str) -> Dict:
        """Map human emotion to animal representation"""
        animal_mappings = {
            "happy": {
                "animal": "golden_retriever",
                "animation": "tail_wagging",
                "color": "#FFD700",
                "description": "Playful and joyful like a golden retriever"
            },
            "sad": {
                "animal": "blue_whale",
                "animation": "slow_swimming",
                "color": "#4169E1",
                "description": "Deep and contemplative like a blue whale"
            },
            "angry": {
                "animal": "red_dragon",
                "animation": "fire_breathing",
                "color": "#DC143C",
                "description": "Fierce and powerful like a dragon"
            },
            "fearful": {
                "animal": "purple_rabbit",
                "animation": "hiding",
                "color": "#9370DB",
                "description": "Cautious and alert like a rabbit"
            },
            "surprised": {
                "animal": "pink_owl",
                "animation": "wide_eyes",
                "color": "#FF69B4",
                "description": "Wise and observant like an owl"
            },
            "neutral": {
                "animal": "gray_cat",
                "animation": "sitting",
                "color": "#808080",
                "description": "Calm and balanced like a cat"
            },
            "loving": {
                "animal": "pink_dolphin",
                "animation": "jumping",
                "color": "#FF1493",
                "description": "Caring and intelligent like a dolphin"
            },
            "excited": {
                "animal": "orange_tiger",
                "animation": "prowling",
                "color": "#FF4500",
                "description": "Energetic and bold like a tiger"
            }
        }
        return animal_mappings.get(emotion, animal_mappings["neutral"])

# Global detector instance
detector = EmotionDetector()

@app.route('/api/detect-emotion', methods=['POST'])
def detect_emotion():
    """Detect emotion from image and/or text"""
    try:
        data = request.get_json()
        
        results = {
            "timestamp": time.time(),
            "emotions_detected": []
        }
        
        # Detect from text if provided
        if 'text' in data and data['text']:
            text_emotion = detector.detect_emotion_from_text(data['text'])
            results["emotions_detected"].append({
                "source": "text",
                **text_emotion
            })
        
        # Detect from image if provided
        if 'image' in data and data['image']:
            try:
                # Decode base64 image
                image_data = base64.b64decode(data['image'].split(',')[1])
                image = Image.open(BytesIO(image_data))
                image_np = np.array(image)
                
                # Convert RGB to BGR for OpenCV
                if len(image_np.shape) == 3:
                    image_np = cv2.cvtColor(image_np, cv2.COLOR_RGB2BGR)
                
                # Try advanced detection first
                face_emotion = detector.detect_emotion_advanced(image_np)
                
                # Fallback to basic detection if needed
                if face_emotion["confidence"] < 0.5:
                    face_emotion = detector.detect_emotion_from_face(image_np)
                
                results["emotions_detected"].append({
                    "source": "face",
                    **face_emotion
                })
                
            except Exception as e:
                logger.error(f"Error processing image: {e}")
                results["emotions_detected"].append({
                    "source": "face",
                    "emotion": "neutral",
                    "confidence": 0.0,
                    "method": "error",
                    "error": str(e)
                })
        
        # Determine primary emotion
        if results["emotions_detected"]:
            # Prioritize face detection, then text
            primary_emotion = max(results["emotions_detected"], key=lambda x: x["confidence"])
            emotion = primary_emotion["emotion"]
        else:
            emotion = "neutral"
            primary_emotion = {"emotion": "neutral", "confidence": 0.5}
        
        # Get additional emotion info
        emotion_color = detector.get_emotion_color(emotion)
        animal_mapping = detector.get_animal_emotion_mapping(emotion)
        
        results.update({
            "primary_emotion": emotion,
            "confidence": primary_emotion["confidence"],
            "emotion_color": emotion_color,
            "animal_mapping": animal_mapping,
            "status": "success"
        })
        
        return jsonify(results)
        
    except Exception as e:
        logger.error(f"Error in emotion detection: {str(e)}")
        return jsonify({
            "status": "error",
            "message": str(e),
            "primary_emotion": "neutral",
            "confidence": 0.0
        }), 500

@app.route('/api/emotion-animals', methods=['GET'])
def get_emotion_animals():
    """Get available emotion-animal mappings"""
    emotions = ["happy", "sad", "angry", "fearful", "surprised", "neutral", "loving", "excited"]
    mappings = {}
    
    for emotion in emotions:
        mappings[emotion] = detector.get_animal_emotion_mapping(emotion)
    
    return jsonify({
        "status": "success",
        "emotion_animals": mappings
    })

@app.route('/api/process-mood-interaction', methods=['POST'])
def process_mood_interaction():
    """Process user interaction for mood analysis"""
    try:
        data = request.get_json()
        interaction_type = data.get('type', 'general')
        user_input = data.get('input', '')
        
        # Analyze mood from interaction
        mood_analysis = {
            "interaction_type": interaction_type,
            "mood_indicators": [],
            "recommended_activities": [],
            "animal_response": ""
        }
        
        # Detect emotion from text input
        if user_input:
            emotion_result = detector.detect_emotion_from_text(user_input)
            emotion = emotion_result["emotion"]
            
            # Get animal mapping
            animal_mapping = detector.get_animal_emotion_mapping(emotion)
            
            # Recommend activities based on emotion
            activity_recommendations = {
                "happy": ["play_fetch", "dance_party", "celebration"],
                "sad": ["gentle_comfort", "soft_music", "warm_hug"],
                "angry": ["breathing_exercise", "calm_meditation", "stress_relief"],
                "fearful": ["safety_assurance", "gentle_encouragement", "protective_stance"],
                "surprised": ["exploration_game", "discovery_activity", "curious_play"],
                "neutral": ["general_interaction", "mood_boost", "friendly_chat"]
            }
            
            mood_analysis.update({
                "detected_emotion": emotion,
                "confidence": emotion_result["confidence"],
                "animal_mapping": animal_mapping,
                "recommended_activities": activity_recommendations.get(emotion, ["general_interaction"]),
                "animal_response": f"Your {animal_mapping['animal']} companion is {animal_mapping['description']} and ready to help!"
            })
        
        return jsonify({
            "status": "success",
            "mood_analysis": mood_analysis
        })
        
    except Exception as e:
        logger.error(f"Error in mood interaction: {str(e)}")
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "service": "Emotion Detection Service",
        "version": "1.0.0",
        "huggingface_available": HF_AVAILABLE,
        "features": ["text_emotion", "face_emotion", "animal_mapping", "mood_analysis"]
    })

if __name__ == '__main__':
    print("Starting Emotion Detection Service...")
    print("Service will be available at http://localhost:5002")
    print(f"Hugging Face available: {HF_AVAILABLE}")
    app.run(host='0.0.0.0', port=5002, debug=True)

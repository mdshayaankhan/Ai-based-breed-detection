"""
Flask API Backend for Cattle Breed Classification
Connects the trained model to the React frontend
"""
import os
import json
import datetime
import numpy as np
import tensorflow as tf
from flask import Flask, request, jsonify, send_file, abort
from flask_cors import CORS
from PIL import Image
import io
import warnings
from urllib.parse import quote
warnings.filterwarnings("ignore")

try:
    from waitress import serve
    USE_WAITRESS = True
except ImportError:
    USE_WAITRESS = False

# ==================== CONFIGURATION ====================
app = Flask(__name__)
CORS(app)  # Enable CORS for frontend connection

# Constants
MODEL_PATH = "Best_Cattle_Breed.h5"
DATA_DIR = "Dataset/Indian_bovine_breeds/"
IMAGE_SIZE = (224, 224)
BREED_INFO_PATH = "breed_info.json"
HISTORY_PATH = "prediction_history.json"

# Three-tier confidence thresholds (kept for reference but not used)
HIGH_CONFIDENCE_THRESHOLD = 70.0
LOW_CONFIDENCE_THRESHOLD = 15.0

# ==================== UTILITIES ====================

def load_json_file(path, default=None):
    try:
        if os.path.exists(path):
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
    except Exception:
        pass
    return default


def save_json_file(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def append_history(entry):
    history = load_json_file(HISTORY_PATH, []) or []
    history.append(entry)
    save_json_file(HISTORY_PATH, history)


def get_breed_image_path(breed: str):
    """Return a representative image file path for a given breed from the dataset."""
    if not breed:
        return None

    # Normalize breed folder naming (spaces -> underscores)
    safe_breed = breed.replace(" ", "_")
    # Prevent path traversal
    safe_breed = safe_breed.replace("/", "").replace("\\", "")
    # Ensure we only resolve within dataset folder
    breed_dir = os.path.join(DATA_DIR, safe_breed)
    if not os.path.isdir(breed_dir):
        return None

    # Find common image extensions
    candidates = []
    for entry in os.listdir(breed_dir):
        if entry.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')):
            candidates.append(entry)

    if not candidates:
        return None

    # Prefer first sorted image for consistency
    candidates.sort()
    return os.path.join(breed_dir, candidates[0])


def generate_placeholder_image(breed: str = ""):
    """Generate a simple PNG placeholder image with the breed name."""
    width, height = 360, 240
    img = Image.new("RGB", (width, height), (240, 240, 240))
    try:
        from PIL import ImageDraw, ImageFont
        draw = ImageDraw.Draw(img)
        text = breed or "No Image"
        # Use a default font if available
        font = ImageFont.load_default()
        text_width, text_height = draw.textsize(text, font=font)
        text_x = (width - text_width) // 2
        text_y = (height - text_height) // 2
        draw.text((text_x, text_y), text, fill=(80, 80, 80), font=font)
    except Exception:
        # If PIL font rendering fails, ignore and return plain image
        pass
    return img


# ==================== LOAD MODEL & CLASSES ====================
print("🔄 Loading model and class names...")

# Load trained model
if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(f"❌ Model file '{MODEL_PATH}' not found. Please train the model first.")

model = tf.keras.models.load_model(MODEL_PATH)
print(f"✅ Model loaded successfully from {MODEL_PATH}")

# Load class names
if os.path.isdir(DATA_DIR):
    # Preferred: derive class names from dataset folders when available
    CLASS_NAMES = sorted([
        d for d in os.listdir(DATA_DIR)
        if os.path.isdir(os.path.join(DATA_DIR, d))
    ])
    print(f"✅ Loaded {len(CLASS_NAMES)} cattle breeds from dataset directory")
else:
    # Fallback for deployments where the full Dataset folder is not present
    CLASS_NAMES = [
        "Alambadi",
        "Amritmahal",
        "Ayrshire",
        "Banni",
        "Bargur",
        "Bhadawari",
        "Brown_Swiss",
        "Dangi",
        "Deoni",
        "Gir",
        "Guernsey",
        "Hallikar",
        "Hariana",
        "Holstein_Friesian",
        "Jaffrabadi",
        "Jersey",
        "Kangayam",
        "Kankrej",
        "Kasargod",
        "Kenkatha",
        "Kherigarh",
        "Khillari",
        "Krishna_Valley",
        "Malnad_gidda",
        "Mehsana",
        "Murrah",
        "Nagori",
        "Nagpuri",
        "Nili_Ravi",
        "Nimari",
        "Ongole",
        "Pulikulam",
        "Rathi",
        "Red_Dane",
        "Red_Sindhi",
        "Sahiwal",
        "Surti",
        "Tharparkar",
        "Toda",
        "Umblachery",
        "Vechur",
    ]
    print(f"❌ Dataset directory '{DATA_DIR}' not found; using built-in list of {len(CLASS_NAMES)} cattle breeds")

# Load breed info database
BREED_INFO = load_json_file(BREED_INFO_PATH, {}) or {}
if BREED_INFO:
    print(f"✅ Loaded breed info for {len(BREED_INFO)} breeds from {BREED_INFO_PATH}")
else:
    print(f"⚠️ Breed info file '{BREED_INFO_PATH}' not found or invalid. Breed details will be limited.")

# ==================== HELPER FUNCTIONS ====================

def preprocess_image(image_bytes):
    """
    Preprocess uploaded image for model prediction
    """
    try:
        # Open image from bytes
        img = Image.open(io.BytesIO(image_bytes))
        
        # Convert to RGB if necessary
        if img.mode != 'RGB':
            img = img.convert('RGB')
        
        # Resize to model input size
        img = img.resize(IMAGE_SIZE)
        
        # Convert to numpy array
        img_array = np.array(img, dtype=np.float32)
        
        # Preprocess for EfficientNetV2
        img_array = tf.keras.applications.efficientnet_v2.preprocess_input(img_array)
        
        # Add batch dimension
        img_array = np.expand_dims(img_array, axis=0)
        
        return img_array
    except Exception as e:
        raise ValueError(f"Error preprocessing image: {str(e)}")

# ==================== API ENDPOINTS ====================

@app.route('/health', methods=['GET'])
def health_check():
    """
    Health check endpoint
    """
    return jsonify({
        "status": "healthy",
        "model_loaded": model is not None,
        "num_classes": len(CLASS_NAMES),
        "model_path": MODEL_PATH
    })

@app.route('/breeds', methods=['GET'])
def get_breeds():
    """
    Get list of all supported cattle breeds
    """
    return jsonify({
        "breeds": CLASS_NAMES,
        "total": len(CLASS_NAMES),
        "breed_info": BREED_INFO
    })


@app.route('/history', methods=['GET'])
def get_history():
    """
    Return prediction history saved on the server.
    """
    history = load_json_file(HISTORY_PATH, []) or []
    return jsonify({"history": history})

@app.route('/history', methods=['DELETE'])
def clear_history():
    """
    Clear prediction history saved on the server.
    """
    save_json_file(HISTORY_PATH, [])
    return jsonify({"success": True, "message": "History cleared"})


@app.route('/predict', methods=['POST'])
def predict():
    """
    Main prediction endpoint
    Accepts image upload and returns breed prediction with three-tier confidence
    """
    try:
        # Check if image is in request
        if 'image' not in request.files:
            return jsonify({
                "error": "No image file provided",
                "message": "Please upload an image file"
            }), 400
        
        file = request.files['image']
        
        # Check if file is valid
        if file.filename == '':
            return jsonify({
                "error": "Empty filename",
                "message": "Please select a valid image"
            }), 400
        
        # Read image bytes
        image_bytes = file.read()
        
        # Preprocess image
        try:
            processed_image = preprocess_image(image_bytes)
        except ValueError as e:
            return jsonify({
                "error": "Invalid image",
                "message": str(e)
            }), 400
        
        # Make prediction
        predictions = model.predict(processed_image, verbose=0)
        scores = predictions[0]

        # Build top-3 prediction list
        top_indices = np.argsort(scores)[::-1][:3]
        top_predictions = []
        for idx in top_indices:
            breed = CLASS_NAMES[idx] if idx < len(CLASS_NAMES) else f"Unknown_Class_{idx}"
            top_predictions.append({
                "breed": breed,
                "confidence": round(float(scores[idx] * 100), 2)
            })

        # Use highest confidence prediction as primary response
        top = top_predictions[0]
        breed_name = top["breed"]
        confidence = top["confidence"]

        if confidence < LOW_CONFIDENCE_THRESHOLD:
            breed_name = "Unrecognized / Not Cattle"
            breed_details = {
                "characteristics": "The confidence score is too low. The image may contain a human face, a different animal (like a dog or cat), or an unclear subject rather than a recognizable cattle breed.",
                "origin": "N/A",
                "milk_yield": "N/A",
                "primary_use": "N/A"
            }
            top_predictions = []
        else:
            # Attach breed details from database (if available)
            breed_details = dict(BREED_INFO.get(breed_name, {}) or {})
            # Ensure the frontend can use a local image URL rather than external placeholder URLs.
            breed_details["image"] = f"{request.url_root.rstrip('/')}/breed_image/{quote(breed_name)}"

        # Save to history (local JSON store)
        try:
            append_history({
                "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
                "image_filename": file.filename,
                "breed": breed_name,
                "confidence": confidence,
                "top_predictions": top_predictions,
            })
        except Exception:
            # History should not prevent prediction
            pass

        # Build response
        response = {
            "success": True,
            "breed": breed_name,
            "confidence": confidence,
            "details": breed_details,
            "top_predictions": top_predictions
        }

        return jsonify(response)
    
    except Exception as e:
        return jsonify({
            "error": "Prediction failed",
            "message": str(e)
        }), 500

@app.route('/breed_image/<breed>', methods=['GET'])
def serve_breed_image(breed: str):
    """Serve a sample image for a given breed from the dataset."""
    image_path = get_breed_image_path(breed)
    if not image_path:
        # Return a simple placeholder image rather than a 404 so frontend can always display something.
        placeholder = generate_placeholder_image(breed)
        buffer = io.BytesIO()
        placeholder.save(buffer, format="PNG")
        buffer.seek(0)
        return send_file(buffer, mimetype="image/png")

    try:
        return send_file(image_path)
    except Exception:
        abort(500, description="Unable to load breed image")


@app.route('/config', methods=['GET'])
def get_config():
    """
    Get current confidence threshold configuration
    """
    return jsonify({
        "high_confidence_threshold": HIGH_CONFIDENCE_THRESHOLD,
        "low_confidence_threshold": LOW_CONFIDENCE_THRESHOLD,
        "image_size": IMAGE_SIZE,
        "model_path": MODEL_PATH
    })

# ==================== MAIN ====================

if __name__ == '__main__':
    print("\n" + "="*60)
    print("🐄 Cattle Breed Classification API Server")
    print("="*60)
    print(f"✅ Model: {MODEL_PATH}")
    print(f"✅ Classes: {len(CLASS_NAMES)} cattle breeds")
    print(f"✅ High Confidence: ≥{HIGH_CONFIDENCE_THRESHOLD}%")
    print(f"✅ Low Confidence: <{LOW_CONFIDENCE_THRESHOLD}%")
    print("="*60)
    print("🚀 Server starting on http://localhost:5000")
    print("📡 Endpoints:")
    print("   - POST /predict    (Upload image for prediction)")
    print("   - GET  /health     (Health check)")
    print("   - GET  /breeds     (List all breeds)")
    print("   - GET  /config     (Get configuration)")
    print("="*60)
    print("\n💡 Frontend should connect to: http://localhost:5000")
    print("💡 Test with: curl -X POST -F 'image=@test.jpg' http://localhost:5000/predict")
    print("\n🔄 Starting Flask server...\n")
    
    # Determine port from environment (useful for platforms like Render)
    port = int(os.environ.get("PORT", "5000"))

    # Use waitress for more stable production serving
    if USE_WAITRESS:
        print("✅ Using Waitress WSGI server for stable hosting")
        serve(app, host='0.0.0.0', port=port, threads=4)
    else:
        print("⚠️ Using Flask development server")
        app.run(host='0.0.0.0', port=port, debug=False, use_reloader=False)

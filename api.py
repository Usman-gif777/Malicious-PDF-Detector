from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return "✅ Simple API is running!"

@app.route('/health')
def health():
    return jsonify({"status": "running", "port": 5000, "time": datetime.now().isoformat()})

@app.route('/predict', methods=['POST'])
def predict():
    """Simple test endpoint"""
    try:
        # Check if file was sent
        if 'file' not in request.files:
            return jsonify({"error": "No file uploaded"}), 400
        
        file = request.files['file']
        filename = file.filename
        
        if filename == '':
            return jsonify({"error": "No file selected"}), 400
        
        # Simple analysis (always returns SAFE for testing)
        import random
        is_malicious = random.random() > 0.7  # 30% chance malicious
        
        return jsonify({
            "filename": filename,
            "prediction": "MALICIOUS" if is_malicious else "SAFE",
            "confidence": round(random.uniform(0.7, 0.95), 2),
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "risk_factors": ["JavaScript detected"] if is_malicious else ["No risks"],
            "key_indicators": {
                "file_size": random.randint(1000, 50000),
                "has_javascript": is_malicious,
                "has_openaction": is_malicious,
                "total_suspicious": 2 if is_malicious else 0,
                "entropy": round(random.uniform(4.0, 8.0), 2)
            },
            "message": "✅ Test successful! API is working."
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("🚀 SIMPLE TEST API")
    print("🌐 http://localhost:5000")
    print("📤 POST files to: /predict")
    print("\nStarting server...")
    app.run(host='0.0.0.0', port=5000, debug=True)
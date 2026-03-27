from flask import Flask, request, jsonify
import numpy as np
from PIL import Image
import random

app = Flask(__name__)

CATEGORIES = ["Plastic", "Metal", "Paper", "E-Waste"]

PRICE_LIST = {
    "Plastic": 10,
    "Metal": 20,
    "Paper": 5,
    "E-Waste": 30
}

def predict_image(image):
    return random.choice(CATEGORIES)

@app.route("/predict", methods=["POST"])
def predict():
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["file"]
    image = Image.open(file.stream)

    waste_type = predict_image(image)
    price = PRICE_LIST[waste_type]

    return jsonify({
        "waste_type": waste_type,
        "estimated_price": price
    })

if __name__ == "__main__":
    app.run(port=5001)
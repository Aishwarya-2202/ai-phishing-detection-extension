from flask import Flask, request, jsonify
from flask_cors import CORS
import re

app = Flask(__name__)
CORS(app)


def analyze_url(url):

    risk = 0

    url = url.lower()

    # Suspicious keywords
    keywords = [
        "login", "verify", "update", "secure",
        "account", "bank", "paypal", "amazon"
    ]

    for word in keywords:
        if word in url:
            risk += 20

    # Suspicious domain patterns
    if "-" in url:
        risk += 10

    # No HTTPS
    if not url.startswith("https"):
        risk += 15

    # Very long URL
    if len(url) > 50:
        risk += 10

    # Known safe domains
    safe_sites = ["google.com", "youtube.com", "github.com"]

    for safe in safe_sites:
        if safe in url:
            risk = 0

    return min(risk, 100)


@app.route("/analyze", methods=["POST"])
def analyze():

    data = request.json
    url = data.get("url", "")

    risk_score = analyze_url(url)

    return jsonify({
        "risk": risk_score
    })


if __name__ == "__main__":
    app.run(debug=True)
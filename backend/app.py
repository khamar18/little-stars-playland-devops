
from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)

# MySQL database connection
def get_db_connection():
    return mysql.connector.connect(
        host="kids-mysql",
        user="root",
        password="devops",
        database="kids_game"
    )

@app.route("/")
def home():
    return jsonify({
        "message": "Little Stars Playland Backend is running!"
    })

@app.route("/health")
def health():
    return jsonify({
        "status": "healthy"
    })

# Save game score
@app.route("/scores", methods=["POST"])
def save_score():
    data = request.get_json()

    if not data or "game" not in data or "score" not in data:
        return jsonify({"error": "Game and score are required"}), 400

    connection = get_db_connection()
    cursor = connection.cursor()

    query = "INSERT INTO scores (game_name, score) VALUES (%s, %s)"
    cursor.execute(query, (data["game"], data["score"]))

    connection.commit()
    cursor.close()
    connection.close()

    return jsonify({
        "message": "Score saved successfully",
        "game": data["game"],
        "score": data["score"]
    }), 201

# Retrieve all scores
@app.route("/scores", methods=["GET"])
def get_scores():
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    cursor.execute("SELECT * FROM scores ORDER BY id DESC")
    scores = cursor.fetchall()

    cursor.close()
    connection.close()

    return jsonify(scores)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)


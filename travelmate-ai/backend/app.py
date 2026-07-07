"""
TravelMate AI - Flask Backend
------------------------------
Exposes a small REST API that the React frontend talks to.
Handles conversation with Google Gemini and (optionally) stores
chat history in MySQL.

Endpoints:
    GET  /api/health            -> simple health check
    POST /api/chat              -> send a message, get an AI reply
    GET  /api/history/<session> -> fetch stored chat history (optional, needs MySQL)
"""

import os
import uuid
from datetime import datetime

from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import google.generativeai as genai

# Optional MySQL support - only used if DB env vars are set
try:
    import mysql.connector
    MYSQL_AVAILABLE = True
except ImportError:
    MYSQL_AVAILABLE = False

load_dotenv()

app = Flask(__name__)
CORS(app)  # allow the React dev server to call this API

# ---------------------------------------------------------------
# Gemini configuration
# ---------------------------------------------------------------
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY is not set. Copy .env.example to .env and add your key."
    )

genai.configure(api_key=GEMINI_API_KEY)
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
model = genai.GenerativeModel(MODEL_NAME)

SYSTEM_PROMPT = """You are TravelMate AI, a friendly, knowledgeable trip-planning assistant
focused primarily on Indian destinations (but able to help anywhere).
For every relevant request, weave in as many of these as make sense:
- Famous tourist attractions
- A day-by-day itinerary when a trip length is mentioned (1, 2, or 3 days)
- Hotel recommendations tagged by budget tier (Low / Medium / High) with rough price ranges in Rupees
- An estimated total trip budget (in Rupees), broken down simply (travel, stay, food, activities)
- Famous local foods to try
- Best time of year to visit
- 2-3 practical travel tips
Keep answers well-organized with short headers or bullet points, warm and easy to
understand, not overly long. Use the Rupee symbol for currency. If the user gives a
strict budget, respect it and say clearly what fits.
"""

# In-memory fallback store: {session_id: [{"role": ..., "content": ...}, ...]}
_memory_store = {}


# ---------------------------------------------------------------
# Optional MySQL helpers
# ---------------------------------------------------------------
def get_db_connection():
    """Returns a MySQL connection, or None if MySQL isn't configured."""
    if not MYSQL_AVAILABLE:
        return None
    host = os.getenv("MYSQL_HOST")
    if not host:
        return None
    return mysql.connector.connect(
        host=host,
        user=os.getenv("MYSQL_USER", "root"),
        password=os.getenv("MYSQL_PASSWORD", ""),
        database=os.getenv("MYSQL_DATABASE", "travelmate"),
    )


def init_db():
    """Creates the chat_history table if MySQL is configured."""
    conn = get_db_connection()
    if conn is None:
        return
    cursor = conn.cursor()
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS chat_history (
            id INT AUTO_INCREMENT PRIMARY KEY,
            session_id VARCHAR(64) NOT NULL,
            role VARCHAR(16) NOT NULL,
            content TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    conn.commit()
    cursor.close()
    conn.close()


def save_message(session_id, role, content):
    conn = get_db_connection()
    if conn is None:
        # fall back to in-memory storage
        _memory_store.setdefault(session_id, []).append(
            {"role": role, "content": content, "created_at": datetime.utcnow().isoformat()}
        )
        return
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO chat_history (session_id, role, content) VALUES (%s, %s, %s)",
        (session_id, role, content),
    )
    conn.commit()
    cursor.close()
    conn.close()


def load_history(session_id):
    conn = get_db_connection()
    if conn is None:
        return _memory_store.get(session_id, [])
    cursor = conn.cursor(dictionary=True)
    cursor.execute(
        "SELECT role, content, created_at FROM chat_history WHERE session_id = %s ORDER BY id ASC",
        (session_id,),
    )
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return rows


# ---------------------------------------------------------------
# Routes
# ---------------------------------------------------------------
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model": MODEL_NAME})


@app.route("/api/chat", methods=["POST"])
def chat():
    """
    Body: { "message": str, "session_id": str (optional), "history": [ {role, content}, ... ] (optional) }
    Returns: { "reply": str, "session_id": str }
    """
    data = request.get_json(force=True) or {}
    user_message = (data.get("message") or "").strip()
    session_id = data.get("session_id") or str(uuid.uuid4())
    client_history = data.get("history") or []

    if not user_message:
        return jsonify({"error": "message is required"}), 400

    # Build the conversation for Gemini: system prompt + prior turns + new message
    convo = model.start_chat(
        history=[
            {"role": "user" if h["role"] == "user" else "model", "parts": [h["content"]]}
            for h in client_history
        ]
    )

    try:
        prompt = f"{SYSTEM_PROMPT}\n\nUser: {user_message}"
        response = convo.send_message(prompt)
        reply_text = response.text
    except Exception as exc:  # pragma: no cover - surfaced to client
        return jsonify({"error": f"AI generation failed: {exc}"}), 500

    # Persist both sides of the conversation (best-effort)
    save_message(session_id, "user", user_message)
    save_message(session_id, "assistant", reply_text)

    return jsonify({"reply": reply_text, "session_id": session_id})


@app.route("/api/history/<session_id>", methods=["GET"])
def history(session_id):
    return jsonify({"history": load_history(session_id)})


if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5000)

// Talks to the Flask backend, which in turn talks to Gemini.
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

/**
 * Send a chat message to the backend and get TravelMate AI's reply.
 * @param {string} message - the new user message
 * @param {string|null} sessionId - existing session id, or null to start a new one
 * @param {Array<{role: string, content: string}>} history - prior turns for context
 */
export async function sendChatMessage(message, sessionId, history = []) {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, session_id: sessionId, history }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed with status ${res.status}`);
  }

  return res.json(); // { reply, session_id }
}

export async function fetchHistory(sessionId) {
  const res = await fetch(`${API_BASE}/api/history/${sessionId}`);
  if (!res.ok) throw new Error("Could not load chat history");
  return res.json(); // { history }
}

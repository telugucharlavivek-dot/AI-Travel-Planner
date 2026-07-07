# TravelMate AI

An AI-powered trip planning chatbot: suggests destinations, builds itineraries,
recommends hotels by budget, estimates trip cost, and answers travel questions.

```
travelmate-ai/
├── backend/                 Flask API + Gemini integration
│   ├── app.py
│   ├── requirements.txt
│   ├── schema.sql           optional MySQL table for chat history
│   └── .env.example
├── frontend/                React + Tailwind chat UI
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── api/travelApi.js
│   │   └── components/
│   │       ├── Sidebar.jsx
│   │       ├── ChatBubble.jsx
│   │       └── QuickQuestions.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── .env.example
└── README.md
```

## 1. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # then paste your Gemini API key into .env
python app.py
```

The API runs at `http://localhost:5000`.

Get a free Gemini API key at https://aistudio.google.com/app/apikey.

**MySQL is optional.** Leave `MYSQL_HOST` blank in `.env` to use in-memory
chat history instead. To enable MySQL, create the database with `schema.sql`
and fill in the `MYSQL_*` variables.

## 2. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env            # defaults to http://localhost:5000
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`).

## 3. How it works

1. The user types a message or taps a quick question / fills the trip form.
2. The React app calls `POST /api/chat` on the Flask backend with the message
   and prior conversation history.
3. Flask builds a prompt (system instructions + history + new message) and
   sends it to Gemini via `google-generativeai`.
4. Gemini's reply is returned to the frontend and rendered as a chat bubble.
   It's also saved to MySQL (or memory) so `/api/history/<session_id>` can
   retrieve it later.

## 4. Customizing

- Edit `SYSTEM_PROMPT` in `backend/app.py` to change the assistant's behavior.
- Edit `QUICK_QUESTIONS` in `frontend/src/components/QuickQuestions.jsx` to
  change the suggested prompts.
- Colors and fonts live in `frontend/tailwind.config.js` and
  `frontend/src/index.css`.

## Notes

- This scaffold uses `gemini-1.5-flash` by default (fast, low-cost). Swap the
  `GEMINI_MODEL` env var for `gemini-1.5-pro` for higher-quality answers.
- CORS is enabled on the Flask app for local development. Restrict it before
  deploying publicly.

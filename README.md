# StudyBuddy — AI Notes Assistant

Simple student tool: paste notes or upload a PDF and get a summary, quizzes, explanations, flashcards, and an optional voice tutor.

Backend: FastAPI + OpenAI. Frontend: React (Vite).

Quick start (backend):

1. Create a Python virtualenv and install dependencies:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

2. Set your OpenAI API key:

```bash
export OPENAI_API_KEY="sk-..."
```

3. Run the backend:

```bash
uvicorn app:app --reload --port 8000
```

Frontend (local dev):

1. Change into `frontend` and install:

```bash
cd frontend
npm install
npm run dev
```

The React dev server defaults to `http://localhost:5173` and will talk to the backend at `http://localhost:8000`.

Notes and next steps:
- Provide an OpenAI billing-enabled API key.
- For production, secure the API key on the server and enable CORS policy restrictions.
- Consider adding rate limits and file size checks for production use.
# HackathonAIpractice
creating a realworld solution using AI

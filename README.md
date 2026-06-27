# RAG Document Q&A — Phase 1 Setup

This is the foundation: MERN boilerplate with Firebase Authentication (JWT-based, via Firebase ID tokens), Redux Toolkit for state, Axios for API calls, and a FastAPI skeleton for the AI service.

---

## 1. Prerequisites
- Node.js (v18+)
- Python (3.11.9)
- MongoDB Atlas account (free M0 cluster)
- Firebase project (free Spark plan)

---

## 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/) → Create a new project.
2. Enable **Authentication** → Sign-in method → **Email/Password**.
3. Get frontend config: Project Settings → General → Your apps → Add app (Web) → copy the config values into `frontend/.env`.
4. Get backend service account: Project Settings → Service Accounts → Generate new private key → download the JSON file → save it as `backend/config/firebase-service-account.json` (this file is git-ignored, never commit it).

---

## 3. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
```

Fill in `.env`:
- `MONGO_URI` — your MongoDB Atlas connection string
- `FIREBASE_SERVICE_ACCOUNT_PATH` — path to the downloaded service account JSON (default is fine if placed in `config/`)

Run:
```bash
npm run dev
```

Backend runs on `http://localhost:5000`. Test with:
```bash
curl http://localhost:5000/api/health
```

---

## 4. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
```

Fill in `.env` with your Firebase web app config (from step 2.3) and confirm `VITE_API_BASE_URL=http://localhost:5000/api`.

Run:
```bash
npm run dev
```

Frontend runs on `http://localhost:5173`.

---

## 5. AI Service Setup (FastAPI skeleton)

```bash
cd ai-service
python -m venv venv
source venv/bin/activate   # on Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Run:
```bash
uvicorn main:app --reload --port 8000
```

Test with:
```bash
curl http://localhost:8000/health
```

---

## 6. What's Working in Phase 1

- User can sign up / log in via Firebase Auth (email + password)
- On login/signup, frontend gets a Firebase ID token and calls `/api/users/sync` to create/fetch the user in MongoDB
- All protected backend routes verify the Firebase ID token via middleware
- Redux Toolkit manages auth state (`user`, `status`, `error`)
- Axios instance automatically attaches the Firebase ID token to every request
- Dashboard page (protected route) confirms the backend connection
- FastAPI service running with health check and placeholder endpoints for Phase 2/3

---

## 7. What's Next (Phase 2)

- File upload (PDF/DOCX) → S3 storage
- Document metadata stored in MongoDB
- Text extraction + chunking
- Embedding generation (Gemini API) + storage in ChromaDB

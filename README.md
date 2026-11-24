# CareerTrack AI

CareerTrack AI is a full-stack job-application tracker with built-in AI assistance. It helps you
log every application, understand how well your résumé matches a role, and prepare for interviews —
with secure email/password accounts so each user only sees their own data.

---

## Features

### 📋 Applications tracker
- Dashboard with totals and status breakdown (Applied, Interviewing, Offer, Rejected).
- Add applications via the **+ Quick Add** form or the Applications page — everything is saved to
  MongoDB and persists across refresh.
- Applications table and a detail view with a per-application timeline of events.
- Edit and delete applications.
- All application data is **scoped to the logged-in user**.

### 🎯 Résumé match
- Paste a job description and either paste résumé text or upload a **PDF/TXT** résumé.
- Returns a match score, matching skills, missing skills, and tailored suggestions.
- Powered by Google Gemini with structured JSON output.

### 💬 Interview questions
- Generate tailored interview questions grouped into categories (Technical, Behavioral,
  Role & Company) based on role, company, and level.
- Reachable from the **AI Tools** page, and from an application via **Prepare with AI Coach**
  (pre-fills the role and company).

### 🔐 Accounts, sign-up, and demo login
- Email/password **Sign Up** and **Login** with **bcrypt-hashed** passwords and **JWT** session tokens.
- A prominent **"Demo Login (Alex Johnson)"** button lets users or recruiters try the app in one
  click — no account required. The demo account is seeded with sample applications.
- Private routes are protected; the navbar shows the current user with a **Log out** action.

---

## Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | React 18, Vite 5, React Router v6, Tailwind CSS, lucide-react |
| Backend    | Node.js, Express 5 (CommonJS), MongoDB + Mongoose 9 |
| Auth       | `bcryptjs` (password hashing), `jsonwebtoken` (JWT bearer tokens) |
| AI         | `@google/genai` (Google Gemini) with structured JSON schemas |

---

## Project Structure

```
jobtacker/
├── JOBAPP-frontend/            # React + Vite client
│   └── src/
│       ├── api/                # API clients (jobs, ai, auth, session)
│       ├── components/         # Reusable UI (Navbar, Sidebar, Input, Button, ...)
│       ├── context/            # AuthContext (session state)
│       ├── layouts/            # App shell (Sidebar + Navbar + Outlet)
│       └── pages/              # Dashboard, Applications, ApplicationDetails, AITools, Login
└── job-tracker-backend/        # Express API
    ├── middleware/auth.js      # requireAuth (Bearer token guard)
    ├── models/                 # User, Job (Mongoose models)
    ├── routes/                 # authRoutes, jobRoutes, aiRoutes
    ├── utils/auth.js           # hash/verify password, sign token
    ├── db.js                   # MongoDB connection
    └── server.js               # App entrypoint
```

---

## Prerequisites

- **Node.js** 18+ and npm
- A **MongoDB** database (local or MongoDB Atlas)
- A **Google Gemini API key** ([Google AI Studio](https://aistudio.google.com/app/apikey))

---

## Environment Variables

The backend reads its config from `job-tracker-backend/.env` (already listed in `.gitignore`).
Create that file with:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_google_gemini_api_key

# Auth
JWT_SECRET=change_me_to_a_long_random_string
JWT_EXPIRES_IN=7d

# Optional: override the default Gemini model
# GEMINI_MODEL=gemini-3.8-flash
```

> The frontend optionally reads `VITE_API_URL` (defaults to `http://localhost:5000/api`).
> You only need a `JOBAPP-frontend/.env` if your API runs somewhere other than localhost:5000:
>
> ```env
> VITE_API_URL=http://localhost:5000/api
> ```

---

## Running Locally

### 1. Backend

```bash
cd job-tracker-backend
npm install
npm start
```

The API starts on `http://localhost:5000` (or your `PORT`).

### 2. Frontend

In a second terminal:

```bash
cd JOBAPP-frontend
npm install
npm run dev
```

Vite serves the app (typically `http://localhost:5173`). Open it, then either **Sign Up**,
**Log In**, or click **Demo Login (Alex Johnson)** to explore immediately.

### 3. Production build (frontend)

```bash
cd JOBAPP-frontend
npm run build     # outputs to dist/
npm run preview   # preview the production build
```

---

## API Overview

Auth (`/api/auth`)
- `POST /register` — create an account → `{ token, user }`
- `POST /login` — email/password login → `{ token, user }`
- `POST /demo` — one-click Alex Johnson demo session → `{ token, user }`
- `GET /me` — resolve the current user from the token

Jobs (`/api/jobs`, requires `Authorization: Bearer <token>`)
- `GET /` — list the user's applications
- `POST /` — create an application
- `PUT /:id` — update an application
- `DELETE /:id` — delete an application

AI (`/api/ai`)
- `POST /resume-match` — résumé ↔ job-description match analysis
- `POST /interview-questions` — generate tailored interview questions

---

## Notes

- Supported résumé uploads are **PDF** and **TXT** (DOCX is not supported by the native API).
- If Gemini is temporarily over capacity (503/429), the AI endpoints respond with a clearly labeled
  fallback result so the UI still shows useful output.

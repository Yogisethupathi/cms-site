# CMS Redo — Full Project (Frontend + Backend)

This is the complete project: the original React/Vite site-builder frontend plus the
Node.js/Express/MongoDB backend API that powers it.

```
cms redo/
├── frontend/     # React + Vite site builder (Home, Editor, CanvaEditor, components)
└── backend/      # Express + MongoDB REST API (auth, sites, uploads, custom domains)
```

## Quick start

**1. Backend**

```bash
cd backend
cp .env.example .env      # set MONGO_URI, JWT_SECRET, CLIENT_ORIGIN=http://localhost:5173
npm install
npm run dev                # http://localhost:5000
npm run seed                # optional demo account: demo@example.com / password123
```

**2. Frontend**

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

## Current state

- **Frontend**: unchanged from the original — it still persists site data to
  `localStorage` (see `frontend/src/Home.jsx` and `frontend/src/Editor.jsx`).
- **Backend**: a complete, ready-to-run API (`backend/README.md` has the full
  endpoint reference) that mirrors every piece of state the frontend keeps in
  `localStorage` today — sites, trash, custom domains, image uploads, auth.

They are **not wired together yet** — the frontend doesn't call the backend's API
yet. See `backend/README.md` → "Wiring it into the existing frontend" for exactly
which `localStorage` calls map to which endpoints. Say the word and I can do that
integration for you (swap the `localStorage` calls for `fetch`/`axios` calls to this
API, add a login screen, etc.).

See `frontend/README.md` and `backend/README.md` for details on each half.

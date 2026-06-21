# 🚀 Deployment Guide — FinTech Nexus

This deploys the **frontend to Vercel**, the **backend to Render**, and (optionally) the **database to MongoDB Atlas**. The app works in demo mode without a database, so you can ship the frontend + backend first and add Mongo later.

---

## 0. Push to GitHub

```bash
cd FinTech-Nexus
git init
git add .
git commit -m "FinTech Nexus — production-ready"
git branch -M main
git remote add origin https://github.com/<you>/FinTech-Nexus.git
git push -u origin main
```

> `node_modules`, `.env`, and build output are git-ignored. Confirm with `git status` before committing — you should NOT see `.env` or `node_modules`.

---

## 1. (Optional) MongoDB Atlas

1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/atlas) and a free **M0** cluster.
2. **Database Access** → add a user (username + password).
3. **Network Access** → add IP `0.0.0.0/0` (allow from anywhere — Render uses dynamic IPs).
4. **Connect → Drivers** → copy the URI:
   `mongodb+srv://<user>:<pass>@cluster.mongodb.net/fintech-nexus`
5. Keep it for step 2 (`MONGODB_URI`). Skip this whole section to run in in-memory demo mode.

---

## 2. Backend → Render

**Option A — Blueprint (uses `backend/render.yaml`):**
1. Render Dashboard → **New → Blueprint** → connect your repo. Render reads `render.yaml`.
2. Fill the prompted env vars (`CLIENT_ORIGIN`, optional `MONGODB_URI`). `JWT_SECRET` is auto-generated.

**Option B — Manual:**
1. Render Dashboard → **New → Web Service** → connect your repo.
2. Settings:
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
3. **Environment** → add:
   | Key | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `JWT_SECRET` | a long random string (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) |
   | `JWT_EXPIRES_IN` | `7d` |
   | `CLIENT_ORIGIN` | your Vercel URL (set after step 3, e.g. `https://fintech-nexus.vercel.app`) |
   | `MONGODB_URI` | your Atlas URI (optional) |
4. Deploy. Confirm `https://<your-api>.onrender.com/health` returns `{"status":"ok"}`.
5. **(If using Atlas)** seed demo data once via Render **Shell**: `npm run seed`.

> Free Render instances sleep after inactivity; the first request after idle may take ~30s.

---

## 3. Frontend → Vercel

1. [vercel.com](https://vercel.com) → **Add New → Project** → import your repo.
2. Settings:
   - **Root Directory:** `client`
   - **Framework Preset:** Vite (auto-detected)
   - **Build Command:** `npm run build` · **Output:** `dist`
3. **Environment Variables** → add:
   | Key | Value |
   |---|---|
   | `VITE_API_URL` | `https://<your-api>.onrender.com/api` |
4. Deploy. Vercel gives you `https://<your-app>.vercel.app`.
5. SPA routing is handled by `client/vercel.json` (rewrites all paths to `index.html`).

---

## 4. Connect the two (CORS)

1. Copy your Vercel URL.
2. In Render → backend → **Environment**, set `CLIENT_ORIGIN` to that exact URL (no trailing slash). For multiple origins use a comma-separated list.
3. Redeploy the backend.
4. Open the Vercel URL, sign in with `demo@fintechnexus.app` / `demo1234`. ✅

---

## 5. Railway (alternative to Render)

1. [railway.app](https://railway.app) → **New Project → Deploy from GitHub repo**.
2. Set **Root Directory** to `backend`, **Start Command** `npm start`.
3. Add the same env vars as Render. Railway sets `PORT` automatically — the app reads it.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Login fails / CORS error in console | `CLIENT_ORIGIN` on the backend must exactly match the frontend URL. |
| `401` on every request | `VITE_API_URL` is wrong, or the backend restarted (in-memory tokens reset — log in again). |
| Backend won't boot in prod | `JWT_SECRET` is required in production — set it. |
| Data resets | Expected in demo mode. Set `MONGODB_URI` for persistence. |
| Render first request slow | Free tier cold start (~30s). Upgrade or ping `/health` to keep warm. |

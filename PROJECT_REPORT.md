# 📊 Project Report — FinTech Nexus

## 1. Overview

FinTech Nexus is a **unified crypto + fiat wallet** delivered as a full-stack web application. It demonstrates a complete fintech product surface — authentication, a financial dashboard, transactions, payments, a crypto tracker, banking/KYC, and profile management — wrapped in a premium, recruiter-grade UI.

The defining design decision is that the entire product runs in a **clearly-labeled sandbox demo mode**: no real money moves, and the app boots and works end-to-end with **zero external services** (no database or API keys required). This makes it trivial to run, review, and deploy while keeping it safe.

## 2. Problem With the Original Project

The starting repository was a non-functional college/hackathon project:

- Backend `package.json` was missing almost every imported dependency (`mongoose`, `cors`, `dotenv`, `bcryptjs`) and had no `dev`/`start` scripts.
- `src/index.js` imported a non-existent `BankRoutes.js` and declared `bankRoutes` twice → crash on boot.
- **Secrets were hardcoded in source** (Razorpay key + secret, JWT secret, Mongo URI).
- Env naming mismatch (`MONGO_URL` vs `MONGO_URI`); routes 500'd silently.
- Frontend imported uninstalled packages (`@thirdweb-dev/react`, `js-cookie`) and a missing `PrivateRoute` → build failure.
- Routes contained spaces (`/flash loans`, `/crypto tracker`); auth state was split between cookies and localStorage.

## 3. Architecture

### 3.1 Backend (Express)

A layered, interview-explainable structure:

- **config/** — environment loading with safe dev fallbacks and hard production guards (refuses to boot without `JWT_SECRET` in prod); a resilient DB connector that never throws on a missing/unreachable Mongo.
- **data/** — an in-memory store seeded with a realistic demo user, plus a **dual-mode repository layer**. Controllers call repositories; each repository transparently uses Mongoose when a DB connection is live and the in-memory store otherwise.
- **models/** — clean Mongoose schemas (User, Transaction, Bank, Transfer, RequestMoney).
- **middleware/** — JWT auth, dependency-free request validation, async wrapper, and a centralized error handler that hides stack traces in production.
- **controllers/** — auth, transactions, payments, bank/KYC, crypto, and a single dashboard `overview` aggregator.
- **services/** — a crypto market service that fetches from a configured provider or serves deterministic mock data.
- **app.js / index.js** — Helmet, env-based CORS, rate limiting, `/health`, and a bootstrap that seeds demo data only when no DB is connected.

### 3.2 Frontend (React + Vite)

- **context/AuthContext** — single source of truth for auth; JWT stored consistently in `localStorage`, session restored via `/auth/me`.
- **lib/** — a reusable Axios client with a request interceptor (token) and response interceptor (normalized errors + global 401 → logout), plus formatting helpers.
- **components/** — responsive app shell (sidebar + topbar), UI primitives (cards, badges, modal, empty states), skeleton loaders, an error boundary, and a protected-route guard.
- **pages/** — Landing, Login, Register, Dashboard, Transactions, Payments, Crypto, Bank/KYC, Profile, 404.

### 3.3 Data Flow

`React page → Axios (lib/api) → Express route → controller → repository → (Mongo | in-memory) → JSON → render (Recharts / cards)`

## 4. Key Features

| Area | Highlights |
|---|---|
| Auth | Register/login, bcrypt hashing, JWT sessions, protected routes, demo account. |
| Dashboard | Net worth (fiat + crypto), income/expense, savings rate, crypto trend, spending pie, recent activity, previews. |
| Transactions | Add (modal), search, type/category filters, delete, **CSV export**, live summary. |
| Payments | Demo send/request, payment QR (qrcode.react), transfer & request history with statuses. |
| Crypto | Price cards, 24h change, sparklines, allocation pie, watchlist, risk disclaimer, live-or-mock source badge. |
| Bank & KYC | Mock bank linking, KYC progress ring, security checklist, account holder details. |
| Profile | Editable details, preferred currency, linked UPI ID & wallet address. |
| UX | Glassmorphism dark theme, neon cyan/blue/violet gradients, skeletons, toasts, empty states, mobile-first responsive. |

## 5. Security

- All secrets in environment variables; `.env` git-ignored, `.env.example` documents keys.
- bcrypt password hashing; hashes never serialized to clients.
- JWT-signed sessions; mandatory secret in production.
- Helmet, env-based CORS allow-list, rate limiting.
- 100% sandbox: no real money movement, no real banking/crypto APIs.

## 6. Testing & Verification

- **Backend** smoke-tested via curl: health, register validation (rejects weak passwords with `400`), login, dashboard aggregation, demo send-money, and crypto market — all pass.
- **Frontend** production build succeeds with vendor code-splitting.
- **End-to-end** browser test (Playwright) navigated Landing → Login → Dashboard → Transactions → Crypto → Payments → KYC → Profile and asserted key content on every page with **zero runtime/console errors**.

## 7. Tech Stack

React 18 · Vite 5 · Tailwind CSS · React Router 6 · Axios · Recharts · qrcode.react · react-hot-toast — Node.js · Express 4 · JWT · bcryptjs · Mongoose 8 (optional) · Helmet · CORS · rate-limit — MongoDB Atlas (optional) · Vercel (frontend) · Render/Railway (backend).

## 8. Future Scope

- Real provider integrations behind feature flags (CoinGecko, Plaid/UPI sandboxes).
- Budgets, recurring transactions, PDF statements.
- 2FA, refresh tokens, httpOnly cookie sessions.
- WebSocket live pricing; notifications.
- Automated test suite (Vitest + Supertest) and CI/CD.
- Internationalization and multi-currency FX.

## 9. What I'd Explain in an Interview

- **Repository pattern** decoupling controllers from persistence — enabling a zero-dependency demo and a one-line switch to MongoDB.
- **Resilience**: the server degrades gracefully instead of crashing when the DB is down.
- **Security posture**: secrets externalized, prod guards, hashing, JWT, CORS, rate limiting.
- **Frontend state discipline**: a single auth context, interceptor-driven session handling, and reusable design tokens that keep the UI consistent and polished.

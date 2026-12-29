# Musafir Tech — Full-Stack Web Platform

A complete, animated, full-stack website and CMS built from scratch for **Musafir Tech** (`SINCE 2026`).

## Tech Stack

- **Frontend (`client/`):** Next.js 15 (App Router), TypeScript, Tailwind CSS v4, ShadCN UI primitives (CVA + Radix Slot), Framer Motion
- **Auth & Authorization:** Better Auth (`better-auth`) + MongoDB Adapter (`better-auth/adapters/mongodb`), Email + Password only (no Google Sign-In UI), JWT (`better-auth/plugins` `jwt()` + `jsonwebtoken`), Role-Based Access Control (`admin` / `editor` / `user`)
- **Backend (`server/`):** Node.js, Express.js, TypeScript, MongoDB, Mongoose
- **AI Chatbot:** Gemini API (`gemini-2.5-flash`) grounded on live services, portfolio, and team data, with graceful local advisor fallback
- **Notifications:** Nodemailer SMTP + zero-config FormSubmit HTTPS fallback to `musaafir.tech@gmail.com`

## Pages Included

- `/` — Home (animated scroll-linked hero deck, live stats, capabilities marquee, USD/BDT services, 3 real client projects, process flow, team spotlight)
- `/about` — About Us, Team profiles, and Companies Worked With
- `/services` — Service packages in **USD & BDT** (`1 USD = ৳120`) with Slide-Over Cart & Cash on Delivery / Invoice checkout
- `/portfolio` — Strictly the 3 real builds (**GreenLoop**, **StudioSpace**, **SalonBook**), each opening an animated multi-screenshot modal with captions & **1–5 flexible links** (Live Site, GitHub Client, GitHub Server, Live API)
- `/faq` — Searchable & category-filtered animated accordion
- `/ai-assistant` — Full-page Musafir AI advisor (plus floating widget across public pages)
- `/contact` — Inquiry form with instant email alerts & one-tap WhatsApp / clipboard copy fallbacks
- `/admin` — Hidden from the main navbar; linked discreetly via **`Admin Portal`** in the Footer bottom bar. Protected by Email + Password login, JWT, and RBAC.

## Quick Start

### 1. Backend (`server/`)

```bash
cd server
cp .env.example .env
# Edit .env with your MONGODB_URI, secrets, GEMINI_API_KEY, and SMTP credentials
bun install
bun run build
bun run seed   # Optional: seeds MongoDB catalog + RBAC admin user
bun run start  # Starts Express API on http://localhost:5000
```

> **Note:** If MongoDB is not running locally, the server automatically falls back to the built-in seed catalog and configured admin hash so you can still preview the entire UI immediately.

### 2. Frontend (`client/`)

```bash
cd client
cp .env.example .env.local
bun install
bun run build
bun run start  # Starts Next.js app on http://localhost:3000
```

For development with hot reload, run `bun run dev` inside `client/` and `server/` in separate terminals.

## Admin Portal Access

- **Location:** `/admin` (linked from **`Admin Portal`** in the website Footer bottom bar)
- **Default Email:** `musaafir.tech@gmail.com`
- **Default Password:** `admin@musafirtech123` (stored server-side as a salted `scrypt` hash — change via `ADMIN_PASSWORD` in `server/.env` before public launch!)
- **Portfolio CMS:** Add or edit projects with multi-image galleries (URL + live thumbnail + Title + Description + reorder) and **1–5 links** (Live Site, GitHub Client, GitHub Server, GitHub Repo, API/Demo, Docs, Other).

## Security Note — Gemini API Key

Do **not** commit or expose any Gemini API key in client-side code. Always place a rotated key from Google AI Studio inside `server/.env` as `GEMINI_API_KEY=...` (or your hosting provider's secret environment variables).

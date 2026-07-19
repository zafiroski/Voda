# 💧 Voda — Drinking Water Quality Tracker for Macedonia

A full-stack web app for laboratory staff to record daily drinking-water
measurements per city and automatically decide whether the water is **safe to
drink**, plus a **public interactive map** where anyone can hover over their city
to see the latest status.

## Features

- **Public map** (`/`) — interactive map of Macedonia; hover a city to see
  `GOOD` / `NOT GOOD` / `NO DATA` and the last-tested date. No login required.
- **Automatic verdict** — each reading is compared against EU/WHO drinking-water
  thresholds and marked `Safe` / `Unsafe` / `Incomplete`, with the failing
  parameter named (e.g. `Nitrate 62 > 50 mg/L`). Verdict previews live as you type.
- **Lab dashboard** — every city with its latest verdict at a glance.
- **Data entry & history** — per-city reading history with trend charts (Recharts).
- **Reports** — filter by city/date, download **CSV**, or print/save as **PDF**.
- **Roles** — `ADMIN` manages cities, parameters (with configurable thresholds),
  and users; `LAB_TECH` enters and views readings. Every reading records its author.

## Tech stack

Next.js 16 (App Router, TypeScript) · Tailwind CSS · Prisma 6 + SQLite ·
Auth.js v5 (credentials) · Recharts · Zod · Vitest.

## Getting started

Requires **Node ≥ 20** (developed on Node 24).

```bash
npm install            # installs deps and generates the Prisma client
npm run db:migrate     # creates the SQLite database (prisma/dev.db)
npm run db:seed        # seeds admin user, cities, and standard parameters
npm run dev            # starts the app on http://localhost:3210
```

The app runs on **port 3210** (not the default 3000) — set in `package.json`
and `AUTH_URL`.

### Default admin login

Seeded from `.env` (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`):

- **Email:** `zoranzafiroski@gmail.com`
- **Password:** `watertracker123`  ← change after first login.

## Environment

Copy `.env.example` to `.env` and adjust. Key vars: `DATABASE_URL`,
`AUTH_SECRET`, `AUTH_URL`, and the `SEED_ADMIN_*` values.

To move from SQLite to Postgres: set `provider = "postgresql"` in
`prisma/schema.prisma` and point `DATABASE_URL` at your Postgres instance, then
re-run the migrate + seed commands.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Dev server on port 3210 |
| `npm run build` / `npm start` | Production build / serve (port 3210) |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Seed admin, cities, parameters |
| `npm run db:reset` | Reset DB and re-seed |
| `npm test` | Run Vitest unit tests |
| `npm run lint` | ESLint |

## Project layout

```
app/
  page.tsx              Public map (no auth)
  login/                Sign-in
  (app)/                Authenticated area (dashboard, readings, cities, reports, admin)
  api/                  REST endpoints (readings, cities, parameters, users, export, auth)
  generated/prisma/     Generated Prisma client (git-ignored)
components/             UI + admin managers + MacedoniaMap
lib/                    domain, verdict logic, prisma, auth helpers, export, map projection
prisma/                 schema, migrations, seed
```

Standard water parameters and their thresholds live in `lib/domain.ts` and are
also editable at runtime in **Admin → Parameters**.

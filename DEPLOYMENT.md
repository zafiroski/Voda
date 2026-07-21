# Deploying Voda to Vercel

Runbook for deploying the app to Vercel. The only unavoidable change is the
database — everything else is configuration.

## The blocker: SQLite won't work on Vercel

Vercel runs the app as **serverless functions** with an ephemeral, read-only
filesystem. SQLite (`DATABASE_URL="file:./dev.db"`) writes to a local file, so:

- The `dev.db` file is git-ignored and wouldn't even ship.
- Any writes (new readings, users) would vanish between invocations and
  wouldn't be shared across function instances.

The app **can** deploy to Vercel, but the database must first move to a hosted
network database. Postgres is the natural choice (the schema comment already
anticipates this).

### What's already fine (no changes needed)

- **Auth on serverless** — `proxy.ts` uses only the edge-safe `auth.config.ts`
  (no Prisma/bcrypt); the heavy `authorize()` lives in `auth.ts` on the Node
  runtime. That split is exactly what Vercel needs.
- **`bcryptjs`** is pure JS (not the native `bcrypt`), so no binary-compilation
  issues in the serverless bundle.
- **The `proxy.ts` matcher** already excludes `/api`, and API routes self-guard
  — no edge/runtime conflict.

---

## Step 1 — Point Prisma at Postgres

In `prisma/schema.prisma`, change the datasource. Add `directUrl` too, because
serverless needs a **pooled** connection at runtime but migrations want a
**direct** one:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")   // pooled connection — used at runtime
  directUrl = env("DIRECT_URL")     // direct connection — used for migrations
}
```

No other schema edits needed — every column type (`String`, `Float`,
`Boolean`, `DateTime`, `Int`) maps cleanly to Postgres, and `role` /
`comparison` / `verdict` are already stored as strings rather than
SQLite-unfriendly enums.

## Step 2 — Regenerate migrations for Postgres

The two existing migrations are SQLite-dialect SQL and **won't apply to
Postgres**. For a POC the cleanest move is to start the migration history fresh:

```bash
rm -rf prisma/migrations
# DATABASE_URL must point at a Postgres instance here (local Docker or the cloud one)
npx prisma migrate dev --name init
```

Commit the newly generated `prisma/migrations/` folder.

## Step 3 — Make the Vercel build run migrations

The Prisma client is generated to `app/generated/prisma` (git-ignored), so it
**must** be regenerated in CI — `postinstall` already does that. Add the migrate
step to the build:

```jsonc
"scripts": {
  "build": "prisma migrate deploy && next build",   // was: "next build"
  "postinstall": "prisma generate"                  // already present
}
```

`prisma migrate deploy` applies committed migrations without prompting — safe
for CI.

> **Caveat:** this runs on *every* deploy, including previews, which will hit
> the same DB unless previews get their own database. Fine for a POC.

## Step 4 — Environment variables in Vercel

Project → **Settings → Environment Variables**:

| Variable          | Value                                                                   |
| ----------------- | ----------------------------------------------------------------------- |
| `DATABASE_URL`    | Postgres **pooled** connection string                                   |
| `DIRECT_URL`      | Postgres **direct** connection string                                   |
| `AUTH_SECRET`     | `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `AUTH_TRUST_HOST` | `true`                                                                  |

- `AUTH_URL` is optional — Auth.js v5 auto-detects the host on Vercel.
- `SEED_ADMIN_*` don't need to live in Vercel; set them locally only when
  running the seed (Step 5).
- `.env` is git-ignored, so no local secrets ship — set them fresh in Vercel.

## Step 5 — Seed the production database (one-off)

After the first deploy applies the schema, load the admin user + cities +
parameters by running the seed locally against the prod DB:

```bash
DATABASE_URL="postgres://…your-prod-url…" \
SEED_ADMIN_EMAIL="admin@…" SEED_ADMIN_PASSWORD="…" SEED_ADMIN_NAME="Admin" \
npx prisma db seed
```

## Step 6 — Deploy

- Push to GitHub, then **Import Project** in Vercel (framework preset
  auto-detects Next.js), or run `vercel --prod` from the CLI.
- Set the project's **Node version to 20.x or 22.x** (Settings → General).
  Next 16 requires Node ≥ 20.9; Vercel doesn't offer Node 24 yet, so local
  `nvm use 24` won't match — 22.x is the closest.

---

## Database provider — decision still open

Options considered (not yet chosen):

- **Neon (Vercel-integrated)** — provisioned via the Vercel Marketplace; Vercel
  auto-injects `DATABASE_URL`. This is what "Vercel Postgres" now is under the
  hood. Built-in pooling, generous free tier.
- **Supabase** — hosted Postgres with a dashboard; paste the pooled connection
  string into Vercel env vars manually.
- **Existing Postgres** — bring your own connection string.

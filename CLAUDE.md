@AGENTS.md

# Voda — project notes

Drinking-water quality tracker for Macedonia. Lab staff record daily per-city
readings; the app auto-computes a Safe/Unsafe verdict against EU/WHO thresholds.
A public map at `/` lets anyone hover a city to see GOOD/NOT GOOD/NO DATA.

Always refer to the country as **"Macedonia"** (never "North Macedonia") in
UI copy and comments.

## Running (Node ≥ 20 — use `nvm use 24`)

- Dev server runs on **port 3210** (not 3000): `npm run dev`
- DB: SQLite via Prisma 6. `npm run db:migrate`, `npm run db:seed`, `npm run db:reset`
- Tests: `npm test` (Vitest). Lint: `npm run lint`. Build: `npm run build`
- Prisma client is generated to `app/generated/prisma` (git-ignored) — import via `@/app/generated/prisma`.

## Conventions

- **Use arrow functions**, not the `function` keyword — including Next.js route
  handlers (`export const GET = async (req) => {...}`).
- **Descriptive names** — no cryptic single-letter component/helper names.
- SQLite has no enums: `role`, `comparison`, `verdict` are `String` columns
  validated in app code (`lib/domain.ts`, Zod schemas in `lib/validation.ts`).

## Key files

- `lib/domain.ts` — roles, comparisons, standard parameters, city seed + coords
- `lib/verdict.ts` — pure pass/fail + verdict logic (unit-tested)
- `lib/macedonia-map.ts` — generated SVG outline + `projectPoint` for map pins
- `auth.ts` / `auth.config.ts` / `proxy.ts` — Auth.js v5 (credentials, JWT, roles).
  `proxy.ts` is the Next 16 route-protection convention (formerly `middleware.ts`).

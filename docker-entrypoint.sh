#!/bin/sh
# Applies pending migrations to the SQLite database on the mounted volume, then
# (optionally) seeds it, then hands off to the CMD (the Next.js server).
set -e

echo "[voda] Applying database migrations (prisma migrate deploy)…"
npx --no-install prisma migrate deploy

if [ "${RUN_SEED:-false}" = "true" ]; then
  echo "[voda] Seeding database (RUN_SEED=true)…"
  npx --no-install prisma db seed
fi

echo "[voda] Starting server…"
exec "$@"

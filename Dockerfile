# syntax=docker/dockerfile:1
# Voda — drinking-water quality tracker. Runs Next.js 16 via `next start`, with
# SQLite persisted on a named volume (see docker-compose.yml). Migrations are
# applied at container start by docker-entrypoint.sh.

# --- Stage 1: build ------------------------------------------------------------
FROM node:22-slim AS builder

# Prisma's query engine needs OpenSSL available at generate/build time.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Install dependencies first for better layer caching. prisma/ is copied before
# `npm ci` because the postinstall hook runs `prisma generate` against
# prisma/schema.prisma, emitting the Linux client to app/generated/prisma.
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

# Copy the rest and build. .dockerignore excludes the host's app/generated, so
# the Linux client generated above (and its query engine) survives this copy.
COPY . .
RUN npm run build

# --- Stage 2: runtime ----------------------------------------------------------
FROM node:22-slim AS runner

# The Prisma query engine also needs OpenSSL present at runtime.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0

# Carry the fully built app across: .next, the whole node_modules (so the Prisma
# CLI and tsx are available for `migrate deploy` / `db seed` at start), and
# app/generated (the Linux Prisma client + query engine binary).
COPY --from=builder /app ./

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 3210
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["npm", "run", "start"]

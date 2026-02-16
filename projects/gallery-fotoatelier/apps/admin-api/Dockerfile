# ============================================================================
# Multi-stage Dockerfile Template — Use for every app in the monorepo
# ============================================================================
# Build: docker build -f apps/admin-api/Dockerfile -t myapp-api .
# ============================================================================

# --- Stage 1: Base ---
FROM node:20-alpine AS base
RUN corepack enable
WORKDIR /app

# --- Stage 2: Dependencies ---
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY turbo.json ./

# Copy all package.json files for workspace resolution
COPY packages/shared/package.json packages/shared/
COPY packages/database/package.json packages/database/
COPY packages/queue/package.json packages/queue/
# CUSTOMIZE: Add your app's package.json
COPY apps/admin-api/package.json apps/admin-api/

RUN pnpm install --frozen-lockfile

# --- Stage 3: Build ---
FROM deps AS builder
COPY . .
# CUSTOMIZE: Filter to your app
RUN pnpm turbo build --filter=@gallery-fotoatelier/admin-api

# --- Stage 4: Production ---
FROM base AS runner
WORKDIR /app

# Don't run as root
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 appuser

# Copy only what's needed for production
# CUSTOMIZE: Adjust paths for your app
COPY --from=builder --chown=appuser:nodejs /app/apps/admin-api/dist ./dist
COPY --from=builder --chown=appuser:nodejs /app/apps/admin-api/package.json ./
COPY --from=builder --chown=appuser:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:nodejs /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder --chown=appuser:nodejs /app/packages/database/dist ./packages/database/dist

USER appuser

# CUSTOMIZE: Port for your app
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

CMD ["node", "dist/server.js"]

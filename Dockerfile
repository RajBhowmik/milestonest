FROM node:20-slim AS frontend-build

RUN apt-get update && apt-get install -y --no-install-recommends \
    dumb-init openssl ca-certificates curl && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app/frontend

COPY frontend/package.json frontend/package-lock.json* ./

RUN if [ -f package-lock.json ]; then \
      npm ci --no-audit --no-fund || \
      (echo "lockfile out of sync — regenerating" && rm -f package-lock.json && npm install --no-audit --no-fund); \
    else \
      npm install --no-audit --no-fund; \
    fi

COPY frontend/ ./

RUN npm run build

# ---

FROM node:20-slim AS backend-deps

RUN apt-get update && apt-get install -y --no-install-recommends \
    dumb-init openssl ca-certificates curl && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app/backend

COPY backend/package.json backend/package-lock.json* ./

RUN if [ -f package-lock.json ]; then \
      npm ci --no-audit --no-fund || \
      (echo "lockfile out of sync — regenerating" && rm -f package-lock.json && npm install --no-audit --no-fund); \
    else \
      npm install --no-audit --no-fund; \
    fi

COPY backend/ ./

RUN npx prisma generate

# ---

FROM node:20-slim AS production

RUN apt-get update && apt-get install -y --no-install-recommends \
    dumb-init openssl ca-certificates curl && \
    rm -rf /var/lib/apt/lists/*

RUN addgroup --system --gid 1001 appgroup && \
    adduser --system --uid 1001 --ingroup appgroup appuser

WORKDIR /app/backend

COPY --from=backend-deps /app/backend ./
COPY --from=frontend-build /app/frontend/dist ../frontend/dist

ENV NODE_ENV=production
ENV PORT=3001

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD curl -f http://localhost:3001/api/health || exit 1

RUN chmod -R a+rwX /app 2>/dev/null || true
USER appuser

CMD ["sh", "-c", "npx prisma db push && dumb-init node server.js"]
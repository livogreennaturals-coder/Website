# =============================================================================
# Livogreen — Multi-Stage Production Dockerfile
# =============================================================================
#
# STAGE 1 — deps:     Install all pnpm workspace dependencies
# STAGE 2 — frontend: Build the React + Vite frontend (static files)
# STAGE 3 — backend:  Bundle the Express API server via esbuild
# STAGE 4 — prod:     Lean runtime image — no source code, no dev tools
#
# Build:  docker build -t livogreen-app .
# Run:    docker run -p 8080:8080 --env-file .env.docker livogreen-app
# =============================================================================

# ---------------------------------------------------------------------------
# STAGE 1: Install all workspace dependencies
# ---------------------------------------------------------------------------
FROM node:22-alpine AS deps
WORKDIR /app

# Install pnpm globally
RUN npm install -g pnpm@9

# Copy workspace manifest files first (enables layer caching)
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json tsconfig.base.json ./

# Copy every package.json in the workspace (needed by pnpm before install)
COPY lib/db/package.json            ./lib/db/
COPY lib/api-spec/package.json      ./lib/api-spec/
COPY lib/api-zod/package.json       ./lib/api-zod/
COPY lib/api-client-react/package.json ./lib/api-client-react/
COPY scripts/package.json           ./scripts/
COPY artifacts/api-server/package.json ./artifacts/api-server/
COPY artifacts/livogreen/package.json  ./artifacts/livogreen/

# Install all dependencies (dev + prod) for building
RUN pnpm install --no-frozen-lockfile

# ---------------------------------------------------------------------------
# STAGE 2: Build the React frontend
# ---------------------------------------------------------------------------
FROM deps AS frontend-build

# Copy frontend source files
COPY artifacts/livogreen/ ./artifacts/livogreen/
COPY attached_assets/     ./attached_assets/
COPY lib/                 ./lib/

# PORT and BASE_PATH are required by vite.config.ts at build time
# BASE_PATH=/ means the app is served at the root URL (no sub-path prefix)
ARG BASE_PATH=/
ENV PORT=8080 \
    BASE_PATH=${BASE_PATH} \
    NODE_ENV=production

RUN pnpm --filter @workspace/livogreen run build
# Output: artifacts/livogreen/dist/public/

# ---------------------------------------------------------------------------
# STAGE 3: Bundle the Express backend
# ---------------------------------------------------------------------------
FROM deps AS backend-build

COPY lib/                   ./lib/
COPY artifacts/api-server/  ./artifacts/api-server/

RUN pnpm --filter @workspace/api-server run build
# Output: artifacts/api-server/dist/index.mjs + pino workers

# ---------------------------------------------------------------------------
# STAGE 4: Lean production image
# ---------------------------------------------------------------------------
FROM node:22-alpine AS production
WORKDIR /app

# Install only the packages that esbuild externalized (not bundled into dist)
# nodemailer is externalized — all other runtime deps are bundled by esbuild
RUN npm install nodemailer@^8 && \
    npm cache clean --force

# Copy the bundled backend (single .mjs file + pino workers)
COPY --from=backend-build /app/artifacts/api-server/dist/ ./dist/

# Copy the built frontend static files
# The backend will serve these when SERVE_STATIC=true
COPY --from=frontend-build /app/artifacts/livogreen/dist/public/ ./public/

# Runtime environment
ENV PORT=8080 \
    NODE_ENV=production \
    SERVE_STATIC=true

# Expose the single port (API + static files on same port)
EXPOSE 8080

# Health check — verifies the server is responding before routing traffic
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:8080/api/health || exit 1

CMD ["node", "--enable-source-maps", "./dist/index.mjs"]

# Setup

**Everything runs in Docker.** Python, uv, Node, pnpm and PostgreSQL installed on the laptop are not used.

The only things needed on the laptop are Docker with Compose, and Git with an SSH key for pushing.

**Today only the `web` service exists.** `compose.yaml` and the commands for `api`, `drawing`, `worker`, `db` and `e2e` below are the target for the backend tasks. Web checks that work now:

```bash
docker compose run --rm web pnpm --filter web lint
docker compose run --rm web pnpm --filter web typecheck
docker compose run --rm web pnpm --filter web test
docker compose run --rm web pnpm --filter web build
```

## `docker/python.Dockerfile`

```dockerfile
FROM ghcr.io/astral-sh/uv:python3.13-trixie-slim
ARG UID=1000
RUN useradd --create-home --uid $UID app \
 && mkdir -p /opt/venv /data && chown app:app /opt/venv /data
ENV UV_PROJECT_ENVIRONMENT=/opt/venv UV_LINK_MODE=copy
USER app
WORKDIR /app
```

## `docker/web.Dockerfile`

```dockerfile
FROM node:24-slim
RUN npm install -g pnpm@12 \
 && mkdir -p /app/node_modules /app/apps/web/node_modules /app/apps/web/.next /pnpm-store \
 && chown -R node:node /app /pnpm-store
USER node
RUN pnpm config set store-dir /pnpm-store --global
WORKDIR /app
```

The `node` user has UID 1000. If `id -u` on your machine is not 1000, set `UID` for the Python image and adjust the web image.

## `compose.yaml`

```yaml
name: drawingautomation

x-python: &python
  build: {context: docker, dockerfile: python.Dockerfile}
  volumes: [".:/app", "venv:/opt/venv", "storage:/data"]
  init: true

x-api-env: &api-env
  DATABASE_URL: postgresql+psycopg://drawing:${POSTGRES_PASSWORD:?}@db:5432/drawing
  DRAWING_SERVICE_URL: http://drawing:8001
  DRAWING_SERVICE_TOKEN: ${DRAWING_SERVICE_TOKEN:?}
  ADMIN_KEY: ${ADMIN_KEY:?}
  COOKIE_SECURE: ${COOKIE_SECURE:-false}
  AI_MONTHLY_BUDGET_USD: ${AI_MONTHLY_BUDGET_USD:-5.00}
  AI_DAILY_BUDGET_USD: ${AI_DAILY_BUDGET_USD:-0.50}
  STORAGE_LOCAL_DIR: /data

services:
  db:
    image: postgres:18
    environment:
      POSTGRES_USER: drawing
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?}
      POSTGRES_DB: drawing
    volumes: ["pgdata:/var/lib/postgresql"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h 127.0.0.1 -U drawing"]
      interval: 5s
      retries: 20

  api:
    <<: *python
    command: uv run --no-sync uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload
    environment: *api-env
    ports: ["127.0.0.1:${API_PORT:-8100}:8000"]
    depends_on:
      db: {condition: service_healthy}

  worker:
    <<: *python
    command: uv run --no-sync procrastinate --app=api.jobs.app worker
    environment: *api-env
    depends_on:
      db: {condition: service_healthy}

  drawing:
    <<: *python
    command: uv run --no-sync uvicorn drawing.main:app --host 0.0.0.0 --port 8001 --reload
    environment:
      DRAWING_SERVICE_TOKEN: ${DRAWING_SERVICE_TOKEN:?}
      AI_PROVIDER: ${AI_PROVIDER:-fake}
      GEMINI_API_KEY: ${GEMINI_API_KEY:-}
      AI_MODEL_FAST: ${AI_MODEL_FAST:-gemini-3.5-flash-lite}
      AI_MODEL_STRONG: ${AI_MODEL_STRONG:-gemini-helium}
      AI_MODEL_TTS: ${AI_MODEL_TTS:-gemini-3.8-flash-lite-tts}

  web:
    build: {context: docker, dockerfile: web.Dockerfile}
    command: pnpm --filter web dev
    volumes: &web-volumes
      - .:/app
      - node_modules:/app/node_modules
      - web_node_modules:/app/apps/web/node_modules
      - next_cache:/app/apps/web/.next
      - pnpm_store:/pnpm-store
    environment:
      API_INTERNAL_URL: http://api:8000
      NEXT_TELEMETRY_DISABLED: "1"
    ports: ["127.0.0.1:${WEB_PORT:-3100}:3000"]
    init: true

  e2e:
    profiles: [test]
    image: mcr.microsoft.com/playwright:v1.66.1-noble
    user: "1000:1000"
    working_dir: /app/apps/web
    command: node_modules/.bin/playwright test
    volumes: *web-volumes
    environment:
      E2E_BASE_URL: http://web:3000
    depends_on: [web, api, drawing]

volumes:
  pgdata:
  venv:
  storage:
  node_modules:
  web_node_modules:
  next_cache:
  pnpm_store:
```

The Playwright image version must match `@playwright/test`. Only the drawing service receives the Gemini key. The database has no port on the laptop.

## `.env.example`

```bash
POSTGRES_PASSWORD=change-me           # letters and numbers only (used inside a URL)
DRAWING_SERVICE_TOKEN=change-me
ADMIN_KEY=change-me                   # owner only, 20+ random characters
COOKIE_SECURE=false                   # true in production
WEB_PORT=3100                         # port on the laptop
API_PORT=8100

AI_PROVIDER=fake                      # fake | gemini
GEMINI_API_KEY=
AI_MODEL_FAST=gemini-3.5-flash-lite
AI_MODEL_STRONG=gemini-helium
AI_MODEL_TTS=gemini-3.8-flash-lite-tts
AI_MONTHLY_BUDGET_USD=5.00
AI_DAILY_BUDGET_USD=0.50
```

Copy to `.env`. Never commit `.env`. With `AI_PROVIDER=fake` no key and no money are needed.

## First run

```bash
cp .env.example .env
docker compose build
docker compose run --rm --no-deps api uv sync --all-packages
docker compose run --rm --no-deps web pnpm install
docker compose run --rm api uv run --no-sync alembic -c services/api/alembic.ini upgrade head
docker compose run --rm api uv run --no-sync python -m api.seed data/catalogue
```

## Run

```bash
docker compose up          # Ctrl+C stops
```

Open <http://localhost:3100>. Next.js forwards `/api/*` to the api container. The defaults avoid port 3000, which is already used on the owner's laptop.

## Checks

```bash
docker compose run --rm api uv run --no-sync ruff check .
docker compose run --rm api uv run --no-sync ruff format --check .
docker compose run --rm api uv run --no-sync pyright
docker compose run --rm api uv run --no-sync pytest
docker compose run --rm --no-deps web pnpm --filter web lint
docker compose run --rm --no-deps web pnpm --filter web test
docker compose --profile test run --rm e2e
docker compose run --rm web pnpm --filter web gen:api   # after API changes; api must be running
```

Declare Pyright as `pyright[nodejs]`, because the Python image has no Node.

## Add a package

```bash
docker compose run --rm --no-deps api uv add --package api <name>
docker compose run --rm --no-deps web pnpm --filter web add <name>
```

## Database shell

```bash
docker compose exec db psql -U drawing
```

## GitHub over SSH

SSH on this machine authenticates to GitHub as `upendrasinghdhami43-807`. The private repository exists and `origin` is set:

```bash
git remote -v    # git@github.com:upendrasinghdhami43-807/DrawingAutomation.git
git push
```

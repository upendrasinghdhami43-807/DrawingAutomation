# Setup

Commands work after Phase 0 is complete.

## Prerequisites

| Tool | Needed | Found on this machine (30 Dec 2026) |
|---|---|---|
| Node.js | 24 | 24.21 ✓ |
| pnpm | 12 | 12.8 ✓ |
| Docker + Compose | recent | 29.10 / 5.8 ✓ |
| Git | recent | 2.53 ✓ |
| uv | recent | missing |
| Python | 3.13 (installed by uv) | 3.14 system Python |

Install uv: `curl -LsSf https://astral.sh/uv/install.sh | sh`, then `uv python install 3.13`.

## `.env.example`

```bash
POSTGRES_PASSWORD=change-me
DATABASE_URL=postgresql+psycopg://drawing:change-me@localhost:5433/drawing

SESSION_TTL_DAYS=14
COOKIE_SECURE=false            # true in production

DRAWING_SERVICE_URL=http://localhost:8001
DRAWING_SERVICE_TOKEN=change-me

AI_PROVIDER=fake               # fake | gemini
GEMINI_API_KEY=
AI_MODEL_FAST=gemini-3.5-flash-lite
AI_MODEL_STRONG=gemini-helium
AI_MODEL_TTS=gemini-3.8-flash-lite-tts
AI_DAILY_BUDGET_USD=1.00

STORAGE_BACKEND=local          # local | s3
STORAGE_LOCAL_DIR=./var/storage
S3_ENDPOINT=
S3_BUCKET=
S3_ACCESS_KEY=
S3_SECRET_KEY=
```

Copy to `.env`. Never commit `.env`. Only the drawing service reads `GEMINI_API_KEY`.

## `compose.yaml` (development database)

```yaml
services:
  db:
    image: postgres:18
    environment:
      POSTGRES_USER: drawing
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: drawing
    ports: ["127.0.0.1:5433:5432"]
    volumes: ["pgdata:/var/lib/postgresql"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U drawing"]
      interval: 5s
      retries: 10
volumes:
  pgdata:
```

Port 5433 avoids a PostgreSQL already installed on the machine.

## First run

```bash
cp .env.example .env
docker compose up -d db
uv sync --all-packages
pnpm install
uv run --env-file .env alembic -c services/api/alembic.ini upgrade head
uv run --env-file .env python -m api.seed data/catalogue
```

## Run

One terminal each:

```bash
uv run --env-file .env uvicorn drawing.main:app --port 8001 --reload
uv run --env-file .env uvicorn api.main:app --port 8000 --reload
uv run --env-file .env procrastinate --app=api.jobs.app worker
pnpm --filter web dev
```

Open <http://localhost:3000>. In development, Next.js rewrites `/api/*` to port 8000.

## Checks

```bash
uv run ruff check . && uv run ruff format --check .
uv run pyright
uv run pytest
pnpm --filter web lint && pnpm --filter web test
pnpm --filter web exec playwright test
pnpm --filter web gen:api      # regenerate types after API changes
```

## GitHub over SSH

SSH on this machine already authenticates to GitHub as `upendrasinghdhami43-807`. SSH can push but cannot create a repository. Create an empty **private** repository named `DrawingAutomation` (no README) on github.com, or run `gh auth login` first. Then:

```bash
git remote add origin git@github.com:upendrasinghdhami43-807/DrawingAutomation.git
git push -u origin main
```

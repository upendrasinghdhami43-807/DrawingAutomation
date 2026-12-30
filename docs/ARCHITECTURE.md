# Architecture

## Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript 5.9, Tailwind CSS 4 | Stable, large ecosystem |
| Client state | TanStack Query (server data), Zustand (player) | Small and clear |
| Whiteboard | Own SVG renderer | Exact mm coordinates, easy stroke animation, no licence fee |
| API | Python 3.13, FastAPI, Pydantic 2 | Typed, async, OpenAPI for free |
| Drawing AI backend | Separate FastAPI service | Scales and changes independently |
| Database | PostgreSQL 18, SQLAlchemy 2.1 (async), Alembic, psycopg 3 | Relational data plus `jsonb` |
| Jobs | Procrastinate (queue stored in PostgreSQL) | No extra Redis server |
| Files | Local disk in development, S3-compatible storage in production | Same `Storage` interface |
| AI | Gemini through `google-genai`, behind a provider interface | Low cost; replaceable |
| 3D (Phase 9) | build123d (OpenCascade) | Exact hidden-line projection and sections |
| PDF pages | pypdfium2 | Permissive licence |
| Tooling | uv, pnpm, Ruff, Pyright, pytest, Vitest, Playwright | All run inside Docker |
| Languages in the UI | next-intl with `en`, `hi`, `ne` message files | Hindi, Nepali, English |

TypeScript stays on 5.x because `openapi-typescript` 7 requires it.

Versions checked on 30 December 2026: FastAPI 0.170, Pydantic 2.14, SQLAlchemy 2.1, Alembic 1.20, google-genai 3.12, build123d 0.15, procrastinate 3.12, Next.js 16.5, React 19.3, Tailwind 4.3. Lock files pin the exact versions.

## System

```
 Browser ── HTTPS ──► Caddy ──► web (Next.js)
                        │
                        └─ /api ──► api (FastAPI) ──► PostgreSQL
                                     │     │              ▲
                                     │     └─ files       │ job queue
                                     ▼                    │
                              drawing (FastAPI) ◄── worker (same code as api)
                                     │
                                     └──► Gemini API
```

Boundaries:

- **web** renders and animates. It never calls Gemini and holds no secrets.
- **api** owns visitors, the catalogue, lessons, files and the database. It is the only public backend.
- **drawing** owns geometry and AI. Stateless, internal network only, only holder of `GEMINI_API_KEY`.
- **worker** runs slow jobs (uploads, bulk TTS, page rendering).

## Repository layout

```
DrawingAutomation/
  AGENTS.md  README.md  chatwithuser.md  .env.example  compose.yaml
  docker/                 python.Dockerfile  web.Dockerfile
  progress/               handoff notes for the next agent
  pyproject.toml          uv workspace
  pnpm-workspace.yaml
  apps/web/src/
    app/                  routes: /, /learn, /learn/[topic], /lesson/[id], /upload, /library, /admin
    features/             topic-map/ player/ ask/ upload/ library/ admin/
    components/ui/        shared buttons, dialogs
    lib/api/              generated types and client
  services/api/src/api/
    main.py  config.py  db/  routers/  services/  schemas/  storage/  jobs/
  services/api/migrations/
  services/drawing/src/drawing/     see DRAWING_ENGINE.md
  packages/contracts/src/contracts/ plan.py  script.py  spec.py
  data/catalogue/         chapters and questions as YAML
  docs/
  Drawing notes/          local only, ignored by git
```

Layer rule in `api`: `routers` (HTTP) → `services` (rules) → `db` (queries). Routers contain no SQL.

## Data flows

**Curated lesson:** web → `POST /questions/{id}/lessons` → api computes a content hash (question, params, engine version) → cache hit returns the stored script; otherwise calls `/v1/solve`, stores and returns it.

**Voice:** api computes a hash of (text, language, voice, model) → reuses the clip or calls `/v1/tts` and stores the file.

**Mid-drawing question:** web pauses → `POST /lesson-sessions/{id}/messages` → api checks limits, calls `/v1/answer`, relays the SSE stream, stores question, answer and usage.

**Upload:** web → `POST /uploads` → file stored, job queued → worker calls parse → status `needs_clarification` → student confirms → worker solves or composes → lesson created.

## "Video" and replay

A lesson is **data, not video**: script + audio clips + the session's event log (pause, speed, questions with timestamps). The browser replays it exactly. This is far smaller than video files and stays sharp at any zoom. MP4/WebM export is a later, on-demand job; only then is a video file stored (in file storage, referenced from the database).

## Frontend state

The player is a pure function: `render(script, timeMs)`. Zustand holds `timeMs`, `playing`, `speed`, `viewBox`. Seeking redraws all finished actions instantly and animates the current one. A step lasts `max(drawing duration, narration duration)`.

## Scaling and future subjects

- About 10 to 20 users: one small server running Docker Compose is enough. Keep it that simple until real load says otherwise.
- web, api, drawing and worker are stateless containers: add replicas when needed.
- Cache scripts and audio by content hash, so cost does not grow with the number of students.
- Later: managed PostgreSQL, object storage with CDN, separate worker hosts.
- A new subject adds: rows in `subjects`/`chapters`/`topics`, solvers or generators, a new action namespace (`dsa.*`, `code.*`) and a renderer for it. Visitor history, player timeline, Q&A, voice and admin are reused.
- Running student Java code needs an isolated sandbox service. Do not run it inside api or drawing.

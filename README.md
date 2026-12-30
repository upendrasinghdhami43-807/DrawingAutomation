# DrawingAutomation

A live whiteboard tutor for first-year Engineering Drawing. Pick a question from the topic map and watch it constructed step by step, with voice, speed control, zoom, and questions in the middle.

**Status:** planning. No application code yet.

## Parts

- `apps/web`: Next.js frontend and SVG whiteboard
- `services/api`: FastAPI core (accounts, catalogue, lessons, files)
- `services/drawing`: drawing AI backend (geometry engine and Gemini)
- PostgreSQL

## Requirements

Node.js 24, pnpm, Python 3.13 (through uv), Docker.

## Quick start (after Phase 0)

```bash
cp .env.example .env
docker compose up -d db
uv sync --all-packages && pnpm install
```

Full commands: [docs/SETUP.md](docs/SETUP.md).

## Documents

| Document | Content |
|---|---|
| [PRD](docs/PRD.md) | Problem, features, scope |
| [Design](docs/DESIGN.md) | UI and drawing styles |
| [Architecture](docs/ARCHITECTURE.md) | Services, stack, scaling |
| [Drawing engine](docs/DRAWING_ENGINE.md) | Drawing AI backend |
| [Syllabus](docs/SYLLABUS.md) | Topic map and questions |
| [Database](docs/DATABASE.md) | Schema |
| [API](docs/API.md) | Endpoints and errors |
| [Implementation](docs/IMPLEMENTATION.md) | Phases and tasks |
| [Setup](docs/SETUP.md) | Local environment |
| [Feature development](docs/FEATURE_DEVELOPMENT.md) | Workflow |
| [Security](docs/SECURITY.md) | Auth and safety |
| [MCP](docs/MCP.md) | Agent tooling |
| [Integrations](docs/INTEGRATIONS.md) | Gemini, storage, cost |
| [Testing](docs/TESTING.md) | Test strategy |
| [Debugging](docs/DEBUGGING.md) | Troubleshooting |
| [First prompt](docs/FIRST_PROMPT.md) | Start the coding agent |
| [Agent rules](AGENTS.md) | Rules for any coding agent |

## Content

The source notes are not part of this repository because of copyright and personal watermarks.

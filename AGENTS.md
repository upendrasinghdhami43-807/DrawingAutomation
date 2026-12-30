# Instructions for coding agents

You are building **DrawingAutomation**, a whiteboard tutor for Engineering Drawing.

## Read first

0. `progress/STATUS.md` and `progress/DECISIONS.md` (where the last agent stopped, what the owner decided)
1. `docs/PRD.md` (what and why)
2. `docs/IMPLEMENTATION.md` (find the next unticked task)
3. `docs/ARCHITECTURE.md`, and `docs/DRAWING_ENGINE.md` for anything that draws
4. `docs/DATABASE.md`, `docs/API.md`, `docs/DESIGN.md`, `docs/SECURITY.md` as the task needs

The docs are the contract. If code must differ, ask, then update the doc in the same commit.

## Work loop

1. Take one task. State what you will change and write it in `progress/STATUS.md`; commit and push.
2. Implement only that task.
3. Run the checks in `docs/SETUP.md`. Show real output; never claim a test passed without running it.
4. After each step, update `progress/STATUS.md`, commit and **push** (`wip:` if unfinished). You may run out of tokens at any moment.
5. When the task passes: tick it, update `progress/STATUS.md` and `progress/LOG.md`, commit and push. Conventional Commits (`feat(engine): add trisect solver`).
6. Stop and report at the end of each phase.

Never force-push or rewrite history.

## Hard rules

- **Run everything in Docker.** Do not use Python, uv, Node, pnpm or PostgreSQL installed on the laptop. Only Docker and Git run on the laptop. Do not stop the owner's other containers.
- **No sign-up, sign-in or student accounts. No payment gateway, subscriptions or ads.**
- **Every screen and curated lesson works in Hindi, Nepali and English.**
- **AI spending stays under 5 US dollars per month.** Develop with `AI_PROVIDER=fake`; ask before any real AI call.
- The AI never supplies final coordinates, SVG or HTML. All geometry goes through the engine.
- No `eval`, `exec` or unpickling of model or user data.
- No secrets in code, logs or git. No PDFs or anything from `Drawing notes/` in git.
- Model names come from config.
- Only `services/drawing` calls AI providers. Only `services/api` touches the database.
- Schema changes only through Alembic migrations.
- Never label AI output `verified`.
- Do not add subjects or features that are not in the current phase.
- Do not add a dependency without saying why. Banned: `tldraw` (licence), PyMuPDF (AGPL), any image-generation model for technical figures.

## Code style

- Python 3.13, full type hints, Pydantic at boundaries, async I/O in services, `pathlib`, Ruff format, Pyright strict for `contracts` and `drawing`.
- TypeScript strict; no `any`; function components; server components by default.
- Small focused functions. Change only the lines needed; do not rewrite whole files.
- Comments explain why, not what. Docstrings on solvers state the construction method and source.
- Units in names: `length_mm`, `duration_ms`, `cost_usd`.

## Ask the owner when

A requirement is unclear, two designs differ in cost or behaviour, data would be deleted, money would be spent, or content rights are involved.

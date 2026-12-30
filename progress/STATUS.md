# Status

Updated: 2026-12-30

## Now

Phase 0 foundation (`0.1`–`0.6`) and the cleaned/rebranded 89-page solution manual PDF + web preview pages are complete. `db` (PostgreSQL 18), `api` (`:8100`), `drawing` (`:8001` internal), and `web` (`:3100`) are running and passing healthchecks.

**Next task:** Phase 1 (Engine core, tasks `1.1`–`1.6`) in [IMPLEMENTATION.md](../docs/IMPLEMENTATION.md).

## In progress

None.

## Done

- Phase 0 (`0.3`–`0.6`): `docker/python.Dockerfile`, `compose.yaml`, `.env.example`, `uv` workspace (`contracts`, `api`, `drawing`), PostgreSQL 18 `db`, `/healthz` endpoints, and `.github/workflows/ci.yml`. Ruff, Pyright strict, pytest, ESLint, TypeScript typecheck, Vitest (18 tests), and Next.js production build pass.
- Rebranded manual script: `scripts/render_manual_pages.py` cleans all 89 pages (removes Studocu logos, QR codes, author/college names, download watermarks; replaces cover page; adds `Drawing Automation` / `Powered by Upendra Labs` footer) and compiles `Drawing notes/Drawing Automation - Basic Engineering Drawing.pdf` (89 pages, 13.81 MB, git-ignored) plus updated `var/manual-pages/1..89.jpg`.

- Solution manual catalogue: `data/catalogue/manual.json` (7 chapters, 132 questions, `en`/`hi`/`ne`, PDF page spans); `apps/web/src/lib/catalog.ts` loads it; local-only `/manual/[id]` and `/api/manual-pages/[page]` routes (404 in production); `docs/SYLLABUS.md` and `docs/DATABASE.md` updated; lint, typecheck, 18 unit tests, production build and dev/production HTTP checks pass.
- `scripts/render_manual_pages.py` + `docker compose run --rm manual-pages` → `var/manual-pages/<pdf page>.jpg` (89 pages, ignored by git)

- Front end: home, topic map, player, upload, notes, history; `en`/`hi`/`ne`; 3 demo lessons (2.1-01 to 2.1-03). Lint, type check, 11 tests and production build pass.

- 0.1 git and `.gitignore`
- 0.2 planning documents pushed to GitHub
- Plan updated for Docker only, no sign-in, three languages, monthly AI budget

## Waiting for the owner

- May the notes be shown to students? Until answered, keep them private.
- A Gemini API key with billing, needed from Phase 5. Put it in `.env` only.

## Good to know

- Demo lessons are in `apps/web/src/lib/demo/lessons.ts`. The player expects the shape in `apps/web/src/lib/lesson/types.ts`; start the backend contracts (task 1.1) from it. The demo places drawings on the sheet in the browser.
- Not built yet: admin screens, AI answers, question reading, server voice, published notes. Screens that need them say so.
- Hindi and Nepali text has not been checked by a native speaker.
- Run everything in Docker ([SETUP.md](../docs/SETUP.md)). Do not use Python, Node or PostgreSQL installed on the laptop.
- Git runs on the laptop and pushes over SSH.

# Implementation plan

Do tasks in order. Commit at meaningful milestones and push only when something works, not after every change. A task is done only when its **check** passes; then tick the box. Keep [`../progress/`](../progress/README.md) up to date. Run everything in Docker ([SETUP.md](SETUP.md)).

**Order changed by the owner: the front end comes first** (Phase F), then the backend and database.

## Phase F: Front end with demo lessons (done)
- [x] F.1 `docker/web.Dockerfile`, `compose.yaml` (web), Next.js app, `en`/`hi`/`ne`. Check: home page loads on port 3100.
- [x] F.2 Whiteboard player with demo lessons: play, pause, steps, speed, zoom, scale, tools, voice, captions, export. Check: timeline and geometry unit tests.
- [x] F.3 Topic map, question list, dimension form. Check: map to finished drawing in the browser.
- [x] F.4 Upload, library, history, ask panel as screens; anything needing the backend says so. Check: every screen works in three languages.

Owner review of the screens comes next, then the backend: 0.3, 0.5, 0.6 and Phase 1.

The demo lessons live in `apps/web/src/lib/demo/`. They are temporary: the API replaces them when Phases 1 and 3 are done. Tasks 0.4, 2.x and part of 3.4 are covered by Phase F.

## Phase 0: Foundation
- [x] 0.1 `git init`; `.gitignore` first (must ignore `Drawing notes/`, `*.pdf`, `.env`, `node_modules/`, `.venv/`, `var/`). Check: `git status` shows no PDF.
- [x] 0.2 Copy planning docs, create the private GitHub repo `DrawingAutomation`, add the SSH remote, push. Check: files visible on GitHub.
- [x] 0.3 `docker/python.Dockerfile`, `compose.yaml`, uv workspace with `contracts`, `api`, `drawing`; `/healthz` in both services. Check: both return 200 from containers.
- [x] 0.4 `docker/web.Dockerfile` and a Next.js app in `apps/web`. Check: home page loads on port 3100.
- [x] 0.5 PostgreSQL service, `.env.example`, config classes. Check: api connects.
- [x] 0.6 Ruff, Pyright, pytest, ESLint, Vitest in containers, and GitHub Actions CI using the same Compose commands. Check: CI green.

## Phase 1: Engine core (core objective)
- [ ] 1.1 Contracts: `ConstructionPlan`, `LessonScript`. Check: example in `DRAWING_ENGINE.md` validates.
- [ ] 1.2 Safe expression parser. Check: rejects names, calls and attributes outside the whitelist.
- [ ] 1.3 Geometry primitives and intersections. Check: property tests.
- [ ] 1.4 Evaluator and timeline durations. Check: trisect plan produces correct D and C.
- [ ] 1.5 Checks module. Check: a deliberately wrong plan fails.
- [ ] 1.6 Solvers `lines.trisect`, `lines.divide_equal`, `lines.divide_ratio` with `en`, `hi`, `ne` narration; `/v1/solve`. Check: tests across parameter ranges and all three languages present.

## Phase 2: Whiteboard player
- [ ] 2.1 Static SVG renderer with sheet, line styles, labels. Check: trisect fixture renders like the manual.
- [ ] 2.2 `render(script, timeMs)` animation. Check: timeline unit tests.
- [ ] 2.3 Controls: play, pause, step, speed, keyboard. Check: Playwright.
- [ ] 2.4 Zoom, pan, fit, scale selection. Check: 100 mm is 100 sheet units at 1:1.
- [ ] 2.5 Ruler, compass and set-square overlays. Check: visual review.

## Phase 3: Catalogue and visitors → **Milestone 1: click a question, watch it draw**
- [ ] 3.1 Migrations for visitors and catalogue; seed from `data/catalogue`. Check: seed twice, no duplicates.
- [ ] 3.2 Visitor cookie, `/me`, delete my data, admin key unlock, rate limits. Check: security tests.
- [ ] 3.3 Catalogue and lesson endpoints with content-hash cache. Check: second call returns 200 and no new row.
- [ ] 3.4 Generate TypeScript types; language switch (`en`, `hi`, `ne`); topic map and question list UI.
- [ ] 3.5 Lesson page. Check: end-to-end test from map to finished drawing.
- [ ] 3.6 Admin question editor and publish action.

## Phase 4: All of Chapter 2
- [ ] 4.1 Angles and polygons solvers.
- [ ] 4.2 Tangent solvers.
- [ ] 4.3 Conic solvers.
- [ ] 4.4 Cycloid, spiral, involute solvers.
- [ ] 4.5 Helix solvers.
- [ ] 4.6 Dimension form and redraw. Check for 4.x: every row of `SYLLABUS.md` Chapter 2 is reviewed against the manual and published.

## Phase 5: Voice
- [ ] 5.1 AI provider interface with fake provider.
- [ ] 5.2 TTS endpoint, audio cache, `ai_calls` logging, monthly and daily budget caps, 18+ tick. Check: a call over budget is refused.
- [ ] 5.3 Synchronised playback and captions, browser-speech fallback.
- [ ] 5.4 Hindi, Nepali and English voice, with a human check of Hindi and Nepali narration.

## Phase 6: Ask and history
- [ ] 6.1 `/v1/answer` and SSE relay.
- [ ] 6.2 Ask panel, pause/resume, highlights.
- [ ] 6.3 Voice input (browser speech recognition, text fallback).
- [ ] 6.4 Events, history and replay. Check: replay shows the same questions at the same times.

## Phase 7: Library
- [ ] 7.1 Document upload, page rendering job.
- [ ] 7.2 Chapter links and page viewer. Check: a private document returns 404 to students.

## Phase 7.5: First deployment
- [ ] 7.3 Docker images, Caddy HTTPS, backups, error tracking. Check: restore a backup.

## Phase 8: Upload a question
- [ ] 8.1 Secure upload and job queue.
- [ ] 8.2 Parse with confirm step.
- [ ] 8.3 Route to solvers.
- [ ] 8.4 Compose, checks, repair, trust labels.
- [ ] 8.5 Review queue, cost dashboard. Check: test set from past papers; no wrong drawing is labelled `verified`.

## Phase 9: Orthographic and isometric
- [ ] 9.1 build123d projection spike on three manual figures. **Decision point:** continue only if views match.
- [ ] 9.2 3D model format, admin preview.
- [ ] 9.3 Step generator: axes, 45° line, front, projectors, top, side, dimensions.
- [ ] 9.4 Isometric generator.
- [ ] 9.5 AI-assisted model drafting with human approval; publish in batches.

## Phase 10: Remaining chapters
- [ ] 10.1 Surface development. 10.2 Sectional views. 10.3 Oblique. 10.4 Perspective. 10.5 Symbols. 10.6 Sheet and lettering.

## Phase 11: Polish
- [ ] 11.1 SVG/PNG/PDF export. 11.2 Video export. 11.3 Load, accessibility and security review.

## Phase 12: More subjects
- [ ] 12.1 Subject renderer plug-in. 12.2 DSA pilot (arrays, stacks, sorting). 12.3 Java pilot (code walkthrough; execution only in a sandbox).

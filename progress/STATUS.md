# Status

Updated: 2026-12-30

## Now

The front end (Phase F) is built. Waiting for the owner to review the screens at <http://localhost:3100> (`docker compose up web`).

**Next task:** backend, tasks 0.3, 0.5, 0.6, then Phase 1 in [IMPLEMENTATION.md](../docs/IMPLEMENTATION.md).

## In progress

Task (do this before the backend): add **all** topics and questions of the solution manual, and only that manual.

- [x] `scripts/render_manual_pages.py` + `docker compose run --rm manual-pages` → `var/manual-pages/<pdf page>.jpg` (89 pages, ignored by git)
- [ ] `data/catalogue/manual.json` (en/hi/ne); `apps/web/src/lib/catalog.ts` loads it (it has only Chapter 2 now)
- [ ] topic map lists every question; each opens its manual page (route that returns 404 in production; the pages are third-party, never publish or commit them)
- [ ] update `docs/SYLLABUS.md`, tests, check in browser

Question → PDF page (figure numbers as in the manual):
- Ch1 p5: drawing sheet; lettering. Ch2: the 22 in `catalog.ts`, p6–18
- Ch3 "draw front, top, side views", 3.1–3.53: p22:1-3, 23:4-5, 24:6-7, 25:8-9, 26:10-11, 27:12, 28:13-14, 29:15-17, 30:18-20, 31:21-23, 32:24-26, 33:27-29, 34:30-32, 35:33-34, 36:35-37, 37:38-40, 38:41-43, 39:44-45, 40:46-47, 41:48, 42:49, 43:50-51, 44:52-53
- Ch4 "views, true shape, surface development", 4.1–4.14: start pages 46,47,48,49,50,51,52,53,54,55,57,58,59,61. Prisms 4.1–4.6, pyramids 4.7–4.12, frustum 4.13–4.14
- Ch5.1 isometric, 5.1-1..18: p63:1, 64:2-4, 65:5-7, 66:8-10, 67:11-13, 68:14-15, 69:16-17, 70:18
- Ch5.2 oblique, 5.2-1..11: p71:1-2, 72:3-5, 73:6-8, 74:9-11
- Ch5.3 perspective, 5.3-1..5: p77:1, 78:2, 79:3-4, 80:5
- Ch6 full and half section, 6.1–6.4: p81–84
- Ch7 freehand symbols: welding p85, electrical/electronics p86–87, AutoCAD tools p88

## Done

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

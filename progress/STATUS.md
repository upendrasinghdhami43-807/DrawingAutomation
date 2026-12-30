# Status

Updated: 2026-12-30

## Now

The front end (Phase F) is built. Waiting for the owner to review the screens at <http://localhost:3100> (`docker compose up web`).

**Next task:** backend, tasks 0.3, 0.5, 0.6, then Phase 1 in [IMPLEMENTATION.md](../docs/IMPLEMENTATION.md).

## In progress

Nothing.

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

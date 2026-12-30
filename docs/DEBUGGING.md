# Debugging ledger

The first table lists **expected** pitfalls. Add real problems to the log below as they happen.

| Symptom | Likely cause | Fix |
|---|---|---|
| `port is already allocated` | Another app uses the port (3000 is taken on the owner's laptop) | Change `WEB_PORT` or `API_PORT` in `.env` |
| Password rejected after editing `.env` | Old database volume | `docker compose down -v && docker compose up -d db` (**deletes local data**) |
| `ModuleNotFoundError` in a container | Packages not installed in the volume | `docker compose run --rm --no-deps api uv sync --all-packages` |
| `next: not found` | Node packages not installed | `docker compose run --rm --no-deps web pnpm install` |
| Permission denied in a container | Your UID is not 1000 | See `SETUP.md` |
| Jobs stay `queued` | Worker not running or queue schema missing | Start the worker; run migrations |
| Alembic "multiple heads" | Two migration branches | `alembic merge heads` |
| Answer arrives all at once | Proxy buffering or compressing SSE | Disable buffering and compression for that route |
| Admin unlock does not stick | `COOKIE_SECURE=true` on http | Set `false` locally |
| No sound | Autoplay blocked | Start audio from the Play click |
| No Nepali voice | Browser lacks it | Use server TTS or captions |
| Mic button missing | No `SpeechRecognition` | Type the question |
| Gemini 429 | Rate limit | Back off; check quota and billing |
| Gemini model not found | Model retired or misspelled | Check the deprecations page; change `.env` |
| Drawing upside down | Y axis not flipped | Flip only in the renderer |
| Text mirrored | Flip applied to labels | Transform positions, not text |
| Tangent solver fails | Impossible parameters | Validate circle distance in the parameter model |
| TS types out of date | API changed | `docker compose run --rm web pnpm --filter web gen:api` |

## Steps when something breaks

1. Read the full error and the `request_id`.
2. Reproduce with the smallest input; for drawings, save the `ConstructionPlan`.
3. Write a failing test.
4. Fix, run the checks, add a row below.

## Clean reset (deletes local data)

```bash
docker compose down -v
docker compose build --no-cache
```

Volumes hold the database, Python packages and Node packages, so this removes all of them. Then follow "First run" in `SETUP.md`.

## Log

| Date | Problem | Cause | Fix |
|---|---|---|---|
| | | | |

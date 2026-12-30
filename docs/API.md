# Public API (`services/api`)

Base path `/api/v1`. JSON unless noted. The browser uses the same origin, so no CORS is needed. The drawing service's internal API is in `DRAWING_ENGINE.md`.

## Conventions

- Auth: `session` cookie (`HttpOnly`, `Secure`, `SameSite=Lax`).
- Every `POST`, `PATCH`, `DELETE` must send `X-Requested-With: drawing-web`.
- IDs are UUIDs. Times are ISO 8601 UTC.
- Lists: `?limit=20&cursor=...` → `{"items": [], "next_cursor": null}`.

## Errors

```json
{"error": {"code": "validation_error", "message": "length must be between 30 and 250",
           "details": {"field": "params.length"}, "request_id": "req_01"}}
```

| HTTP | code | When |
|---|---|---|
| 400 | `bad_request` | Malformed input, missing request header |
| 401 | `not_authenticated` | No or expired session |
| 403 | `forbidden` | Wrong role |
| 404 | `not_found` | Missing, or owned by another user |
| 409 | `conflict` | Email already used, wrong upload state |
| 413 | `file_too_large` | Over 10 MB |
| 415 | `unsupported_file` | Not JPEG, PNG, WebP or PDF |
| 422 | `validation_error` | Schema or parameter range error |
| 429 | `rate_limited` | With `Retry-After` |
| 502 | `drawing_service_error` | Drawing service failed |
| 503 | `ai_budget_exceeded` | Daily budget used; curated lessons still work |

## Endpoints

### Auth

| Method | Path | Body | Success |
|---|---|---|---|
| POST | `/auth/register` | `{email, password, display_name, confirm_adult: true}` | 201 user |
| POST | `/auth/login` | `{email, password}` | 200 user + cookie |
| POST | `/auth/logout` | | 204 |
| GET | `/auth/me` | | 200 user |
| DELETE | `/auth/me` | `{password}` | 204, deletes the account and data |

Password: 10–128 characters.

### Catalogue (public)

| Method | Path | Returns |
|---|---|---|
| GET | `/subjects` | Published subjects |
| GET | `/subjects/{slug}/map` | Chapters → topics with marks and question counts |
| GET | `/topics/{id}/questions` | Published questions |
| GET | `/questions/{id}` | Statement, default params, parameter schema |

### Lessons

| Method | Path | Body / notes |
|---|---|---|
| POST | `/questions/{id}/lessons` | `{params?, language: "en"}` → 200 cached or 201 new |
| GET | `/lessons/{id}` | Script, trust, audio map |
| POST | `/lessons/{id}/sessions` | `{language, speed}` → 201 session (login) |
| PATCH | `/lesson-sessions/{id}` | `{last_step_id?, speed?, completed?}` |
| POST | `/lesson-sessions/{id}/events` | `{events: [{at_ms, type, payload}]}`, max 100 |
| GET | `/lesson-sessions` | My history |
| GET | `/lesson-sessions/{id}/replay` | Lesson, events, messages |
| POST | `/lessons/{id}/feedback` | `{step_id?, rating: 1 or -1, comment?}` |
| GET | `/audio/{clip_id}` | `audio/*` with cache headers |

Curated lessons can be watched without login. History, questions and uploads need login.

Lesson response:

```json
{"id": "0199...", "question_id": "0199...", "trust": "verified",
 "params": {"length": 100}, "script": {"script_version": 1, "steps": []},
 "audio": {"s1": {"url": "/api/v1/audio/0199...", "duration_ms": 3200}}}
```

`audio` may be empty; the player then uses browser speech or captions only. Visitors who are not logged in only receive audio that already exists; new speech is generated only for logged-in users, so anonymous traffic cannot spend money.

### Ask during drawing

`POST /lesson-sessions/{id}/messages`

```json
{"step_id": "s2", "action_index": 1, "text": "Why 30 degrees?"}
```

Response is `text/event-stream`:

```
event: token
data: {"text": "Because "}

event: overlay
data: {"actions": [{"type": "draw.highlight", "target": "AI"}]}

event: done
data: {"message_id": "0199..."}
```

On failure after the stream starts: `event: error` with the error object. `text` is 1–500 characters. Limit: 20 questions per hour per user.

### Uploads

| Method | Path | Notes |
|---|---|---|
| POST | `/uploads` | `multipart/form-data`: `file?`, `text?` → 202 `{id, status}`. 5 per day |
| GET | `/uploads/{id}` | Status, parsed question, `lesson_id` |
| POST | `/uploads/{id}/confirm` | `{spec}` corrected values → 202. 409 unless `needs_clarification` |
| GET | `/uploads` | My uploads |
| DELETE | `/uploads/{id}` | 204 |

The client polls `GET /uploads/{id}` every 2 seconds.

### Library

| Method | Path | Notes |
|---|---|---|
| GET | `/documents?chapter_id=` | Published documents (login) |
| GET | `/documents/{id}/pages/{n}` | Page image; private documents are admin only |

### Admin (role `admin`)

| Method | Path | Purpose |
|---|---|---|
| POST | `/admin/documents` | Upload notes (private by default) |
| PATCH | `/admin/documents/{id}` | Chapter links, visibility, `rights_note` |
| POST / PATCH | `/admin/questions`, `/admin/questions/{id}` | Create, edit, publish |
| GET | `/admin/review` | Open review items |
| POST | `/admin/review/{id}` | `{decision: "approved" or "rejected", notes}` |
| GET | `/admin/usage?from=&to=` | AI tokens and cost by purpose and model |

`GET /healthz` (no auth) returns service and database status.

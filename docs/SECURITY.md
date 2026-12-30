# Authentication and security

## Authentication

- Email and password. Passwords hashed with Argon2id (`pwdlib`). Google sign-in may be added later.
- Random 256-bit session token in a cookie (`HttpOnly`, `Secure`, `SameSite=Lax`); the database stores only its SHA-256 hash. No JWT: sessions can be revoked at once.
- 14-day expiry. A new token on login; delete it on logout.
- Same error for "wrong password" and "unknown email".
- The first admin is promoted with a command-line script, never through the API.

## Authorisation

Deny by default. Every query for user data filters by `user_id`. Another user's object returns 404. Admin routes use one shared dependency.

## Web protection

- CSRF: `SameSite=Lax`, required `X-Requested-With` header, `Origin` check.
- No CORS headers (same origin).
- Headers: CSP, HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`.
- Render AI text as plain text or sanitised Markdown. Never inject AI or user strings as HTML or SVG markup.

## Rate limits (stored in PostgreSQL)

| Action | Limit |
|---|---|
| Login | 5 per minute per IP and per email |
| Register | 3 per hour per IP |
| Mid-drawing question | 20 per hour per user |
| Upload | 5 per day per user |
| New lesson with changed params | 30 per hour per user or IP |

Plus `AI_DAILY_BUDGET_USD`: checked before every AI call.

## Uploads

- Maximum 10 MB; type detected from content, not from the name or header.
- Images decoded with a pixel limit and re-encoded (removes metadata). PDFs: at most 5 pages, rendered to images.
- Random storage names outside the web root; served only through authorised endpoints.

## AI safety

- Uploaded and typed text is untrusted data. Prompts keep it separate from instructions.
- The model has no tools that change data. Its output must match a JSON schema; only whitelisted ops are executed, with limits on op count and coordinate size.
- No `eval`, `exec`, `pickle` or dynamic import of model output.
- Tutor prompt stays on the lesson and engineering topics.
- Use the **paid** Gemini tier for student data: free-tier content may be used by Google to improve its products.
- The Gemini API terms require developers and likely users to be 18 or older. Registration requires that confirmation, and the site is not aimed at minors. Because curated lessons are open without login and make no live AI call, keep it that way.

## Secrets

- `.env` locally, host secret store in production. `.env.example` has no real values.
- Only the drawing service holds the Gemini key.
- Enable GitHub secret scanning and push protection where available. A leaked key is revoked first, then removed.

## Data and privacy

- HTTPS only in production. Daily encrypted database backups with a tested restore.
- Do not log passwords, tokens, keys or full prompts.
- A privacy page says what is stored (questions, uploads, history) and that text and images are sent to Google's API.
- Account deletion removes personal data and files.

## Content rights

Notes stay private until `rights_note` records permission. PDFs never enter git.

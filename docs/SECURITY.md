# Security

## No accounts

- Students never sign up or sign in. A random 256-bit `visitor` cookie (`HttpOnly`, `Secure`, `SameSite=Lax`) keeps their history; the database stores only its SHA-256 hash.
- No name, email or password is collected.

## Owner access

- Admin pages are unlocked with `ADMIN_KEY` (20+ random characters, from `.env`), compared in constant time.
- Success sets a signed `admin` cookie (`HttpOnly`, `Secure`, `SameSite=Strict`) for 8 hours. Changing the key ends all admin cookies.
- The key is never logged, stored in the database or sent back.

## Authorisation

Deny by default. Every query for history, lessons or uploads filters by `visitor_id`. Another visitor's object returns 404. Admin routes use one shared dependency.

## Web protection

- CSRF: `SameSite`, required `X-Requested-With` header, `Origin` check.
- No CORS headers (same origin).
- Headers: CSP, HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`.
- Render AI text as plain text or sanitised Markdown. Never inject AI or user strings as HTML or SVG markup.

## Rate limits and spending (stored in PostgreSQL)

A visitor can clear cookies, so IP limits and the budget caps are the real protection. IP limits are generous because a class may share one Wi-Fi.

| Action | Per visitor | Per IP |
|---|---|---|
| Mid-drawing question | 20 per hour | 100 per day |
| Upload | 2 per day, 10 per month | 30 per day |
| New lesson with changed params | 30 per hour | 100 per hour |
| Admin unlock | | 5 per 15 minutes |

`AI_MONTHLY_BUDGET_USD` (5) and `AI_DAILY_BUDGET_USD` (0.50) are checked before every AI call, counting the expected cost of the new call.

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
- The Gemini API terms require developers and likely users to be 18 or older. Voice, questions and uploads ask once for an "I am 18 or older" tick, and the site is not aimed at minors. Curated lessons make no live AI call without it.

## Secrets

- `.env` locally, host secret store in production. `.env.example` has no real values.
- Only the drawing service holds the Gemini key.
- Enable GitHub secret scanning and push protection where available. A leaked key is revoked first, then removed.

## Data and privacy

- HTTPS only in production. Daily encrypted database backups with a tested restore.
- Do not log passwords, tokens, keys or full prompts.
- A privacy page says what is stored (questions, uploads, history) and that text and images are sent to Google's API.
- "Delete my data" removes the browser's history, uploads and files.

## Content rights

Notes stay private until `rights_note` records permission. PDFs never enter git.

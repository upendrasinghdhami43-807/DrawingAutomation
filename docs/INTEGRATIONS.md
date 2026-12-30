# Integrations

## Gemini API

Python SDK: `google-genai`. Keys from Google AI Studio. Check the current official docs before coding; this API changes quickly.

### Models (official pricing and deprecation pages, checked 30 December 2026)

| Role | Model | Price per 1M tokens (input / output), paid tier |
|---|---|---|
| Fast: parse, answer, translate | `gemini-3.5-flash-lite` | $0.30 / $2.50 |
| Strong: compose new constructions, hard images | `gemini-helium` | $1.50 / $7.50 |
| Voice | `gemini-3.8-flash-lite-tts` | from 1 Jan 2027: $1.00 text / $12.00 audio (about $0.003 per 10 s) |

Notes:
- `gemini-3.1-flash-lite` is cheaper ($0.25 / $1.50) but **shuts down on 7 May 2027**, so it is not used.
- Flash-Lite TTS lists English, Hindi and Nepali.
- Real-time voice (Live API) costs about $0.005 per minute of input and $0.018 per minute of output. Version 1 uses the cheaper text pipeline; Live can be added later.
- Free tier is for development with non-personal test data only (content may be used to improve Google products).

### Estimated cost (assumed token counts, verify with real `ai_calls` data)

| Action | Assumption | About |
|---|---|---|
| Curated lesson | No AI | $0 |
| Voice for one new lesson and language | 2 minutes of audio, then cached | $0.04 |
| One mid-drawing answer (text) | 3,000 input, 300 output, fast | $0.002 |
| One upload composed by the strong model | 6,000 input, 5,000 output | $0.05 |

### Settings

- Structured output with a JSON schema for parse and compose.
- Set output limits and the lowest thinking level that passes the tests.
- Timeouts: 30 s fast, 90 s strong. Retry 429 and 5xx twice with backoff.
- Record tokens, cost, latency, model and prompt version.

### Testing without cost

`AI_PROVIDER=fake` returns fixtures from `services/drawing/tests/fixtures/ai/`, chosen by purpose and input hash. CI never calls the real API.

### Other providers

`ai/provider.py` defines `parse`, `compose`, `answer`, `speak`. A second provider is one new class; add it only when needed.

## File storage

`Storage.put/get/delete/url`. Development: local folder. Production: any S3-compatible service (for example Cloudflare R2). Buckets are private; the api authorises and streams or signs URLs.

## Browser speech

- `speechSynthesis`: free narration fallback. Nepali voices are often missing.
- `SpeechRecognition`: voice questions where supported; support differs by browser, and some browsers send audio to their vendor. Always offer typing.

## GitHub

SSH remote for pushing; GitHub Actions for CI. See `SETUP.md`.

## Later

Email (verification, password reset) and Google sign-in. Until then, the admin resets passwords with a command-line script. No payments in version 1, so no payment webhooks.

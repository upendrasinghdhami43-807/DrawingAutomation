# Owner decisions

| Date | Decision |
|---|---|
| 2026-12-30 | Core first: select a question and watch it drawn step by step |
| 2026-12-30 | Keep a progress folder so another agent can continue unfinished work |
| 2026-12-30 | Run everything with Docker, not the tools installed on the laptop |
| 2026-12-30 | Free to use, no sign-in, no payment gateway |
| 2026-12-30 | Languages: Hindi, Nepali and English |
| 2026-12-30 | AI budget: 2 to 5 US dollars per month |
| 2026-12-30 | About 10 to 20 users |
| 2026-12-30 | Private GitHub repository over SSH; commit and push only when needed (replaces "push every commit") |
| 2026-12-30 | Front end first (screens, features, buttons), then backend and database |

## How the plan applies them

These follow from the decisions above. The owner can change them.

- "No sign-in": students are anonymous (a random browser cookie). Only the owner's admin pages ask for a secret key from `.env`.
- AI features ask once for an "I am 18 or older" tick, because the Gemini API terms require it.
- Monthly hard cap 5 US dollars, daily cap 0.50.

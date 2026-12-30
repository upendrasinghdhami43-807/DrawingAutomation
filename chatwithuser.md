# Chat with user: DrawingAutomation

Status: **chat ended** (`/chatend`, 2026-12-30). Planning is in `docs/`; coding has started.

## Chat 1: the request

- Pre-planning as `.md` files a coding agent can follow.
- Drawing automation for computer and civil engineering students (basic Engineering Drawing).
- Live whiteboard tutor: all questions listed; on click the AI draws live, step by step, with scaling.
- Strong backend.
- New GitHub repo `DrawingAutomation` over SSH, every commit pushed.
- Chat first; summary in `chatwithuser.md`; focus on the core objective.

## Chat 2: more detail

- Website with all notes, syllabus and a chapter topic map (7 chapters with marks).
- All questions saved; select one and drawing starts.
- Ask questions in the middle of a drawing; voice and speed control.
- Save videos and prompts in the database.
- Upload any drawing question and get a proper answer.
- Separate drawing AI backend with a low-cost, good AI API (Gemini or other).
- Database for notes; strong, scalable backend; later subjects: Java, DSA, engineering automation.
- Want: feature list, phases and tasks, design, backend, future scaling, and 15 documents (PRD, DESIGN, ARCHITECTURE, DATABASE, API, AGENTS, README, implementation, setup, feature development, security, MCP, integrations, testing, debugging), plus a first prompt.
- "First make it, I will review."

## Chat 3: approval

- The plan was approved: copy the documents into the project, commit, and push to GitHub. No application code yet.
- The user created the private repository `upendrasinghdhami43-807/DrawingAutomation`; the documents were pushed over SSH.

## Chat 4: decisions

- Keep a progress folder so another agent can continue if tokens run out halfway.
- Run everything with Docker, not the tools installed on the laptop.
- Free to use, no sign-in, no payment gateway.
- Hindi, Nepali and English.
- AI budget 2 to 5 US dollars per month.
- About 10 to 20 users.

## Chat 5: end of chat, start coding

- Start coding.
- Commit and push only when needed, not for every small change.
- Build the front end first (clear UI: which features and buttons), then a strong backend and database.

## Final summary

Build a free, no-sign-in web tutor that draws Engineering Drawing questions step by step, in Hindi, Nepali and English, for about 10 to 20 students. Everything runs in Docker. AI budget is 2 to 5 US dollars per month. Order of work: front end, then backend and database, then AI features.

## Decisions proposed (open to change)

| Topic | Proposal | Why |
|---|---|---|
| Who draws | Python geometry engine; AI explains and plans | AI drawing freely is not exact |
| First topic | Applied geometry | Exact methods written in the manual |
| "Video" | Saved drawing script + audio, replayable; video export later | Small, sharp, cheap |
| Scaling | True mm and scales, zoom, change dimensions, export | Covers the likely meanings |
| Stack | Next.js, FastAPI (two services), PostgreSQL, Gemini | See `docs/ARCHITECTURE.md` |
| Uploads | Trust labels and student confirmation | "Always correct" cannot be promised |
| Notes | Private until rights are confirmed; not in git | Third-party content |
| "dall" | Read as "and all" | No image AI for technical drawing |

## Findings

- 6 PDFs in `Drawing notes/`; the solution manual has 89 pages and gives the topic map and marks.
- SSH authenticates as `upendrasinghdhami43-807`; `gh` is not logged in.
- Gemini API terms require age 18+.

## Questions for the user

1. Do you have permission to show the notes to other students?

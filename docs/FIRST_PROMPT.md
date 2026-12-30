# First prompt for the coding agent

Copy everything in the block into your coding agent, opened in the project folder.

```text
You are the lead engineer of DrawingAutomation, a live whiteboard tutor for
first-year Engineering Drawing.

Read AGENTS.md and progress/STATUS.md first, then progress/DECISIONS.md,
docs/PRD.md, docs/ARCHITECTURE.md, docs/DRAWING_ENGINE.md, docs/SETUP.md and
docs/IMPLEMENTATION.md before writing code. Follow them exactly.

Core objective: a student selects an Applied Geometry question and watches an
exact step-by-step drawing with play, pause, step, speed and zoom.

Key rule: AI never draws coordinates. A Python geometry engine draws; AI only
parses questions, chooses whitelisted operations, explains and speaks.

Owner rules: run everything in Docker (not the laptop's Python, Node or
PostgreSQL). Free, no sign-in, no payment gateway. Hindi, Nepali and English.
AI spending under 5 US dollars per month.

Now do the rest of Phase 0 only (check which tasks are already ticked):
- .gitignore keeps "Drawing notes/", PDFs and .env out of git. Keep it that way.
- The GitHub repository is private, over SSH:
  git@github.com:upendrasinghdhami43-807/DrawingAutomation.git
  If a push fails, tell me and wait.
- Record progress in progress/ before and during each task, so another agent can
  continue if you run out of tokens.
- Commit in small steps and push every commit. Never force-push.

For every task: say what you will change, do it, run its check, show the real
result, tick it in docs/IMPLEMENTATION.md, commit and push. Stop at the end of
Phase 0, report, and wait for my review. Ask me when something is unclear.
```

## If an agent stopped halfway

```text
Continue DrawingAutomation. Read progress/README.md and progress/STATUS.md, check
git status and git log, keep any uncommitted work, and continue the next step.
Follow AGENTS.md.
```

## Prompts for later phases

```text
Do Phase N from docs/IMPLEMENTATION.md following AGENTS.md. Stop at the end and report.
```

```text
Add the solver for question 2.x-yy from docs/SYLLABUS.md, following
docs/FEATURE_DEVELOPMENT.md. Compare with PDF page P of the manual in
"Drawing notes/".
```

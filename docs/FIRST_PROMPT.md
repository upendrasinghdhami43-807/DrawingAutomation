# First prompt for the coding agent

Copy everything in the block into your coding agent, opened in the project folder.

```text
You are the lead engineer of DrawingAutomation, a live whiteboard tutor for
first-year Engineering Drawing.

Read AGENTS.md, docs/PRD.md, docs/ARCHITECTURE.md, docs/DRAWING_ENGINE.md and
docs/IMPLEMENTATION.md before writing code. Follow them exactly.

Core objective: a student selects an Applied Geometry question and watches an
exact step-by-step drawing with play, pause, step, speed and zoom.

Key rule: AI never draws coordinates. A Python geometry engine draws; AI only
parses questions, chooses whitelisted operations, explains and speaks.

Now do the rest of Phase 0 only (check which tasks are already ticked):
- .gitignore keeps "Drawing notes/", PDFs and .env out of git. Keep it that way.
- The GitHub repository is private, over SSH:
  git@github.com:upendrasinghdhami43-807/DrawingAutomation.git
  If a push fails, tell me and wait.
- One task = one commit = one push. Never force-push.

For every task: say what you will change, do it, run its check, show the real
result, tick it in docs/IMPLEMENTATION.md, commit and push. Stop at the end of
Phase 0, report, and wait for my review. Ask me when something is unclear.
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

# Progress and handoff

This folder lets a new agent or model continue the work if the previous one stopped halfway, for example because it ran out of tokens.

| File | Content |
|---|---|
| [STATUS.md](STATUS.md) | Where the work is **now**. Read first |
| [DECISIONS.md](DECISIONS.md) | What the owner decided |
| [LOG.md](LOG.md) | Short history, newest at the bottom |

## To resume

1. Read `STATUS.md`, `DECISIONS.md`, then `../AGENTS.md`.
2. Run `git status`, `git pull --ff-only` and `git log --oneline -10`.
3. If there are uncommitted changes, read the diff and finish or fix them. Never discard them without asking.
4. If `STATUS.md` disagrees with the code or git log, trust the code, then correct `STATUS.md`.
5. Continue the step marked as next.

## While working

Tokens can run out without warning, so **write down first, work second**.

1. Before a task: fill in "In progress" in `STATUS.md` (task, steps, files).
2. After each step: tick it in `STATUS.md`.
3. After the task: tick it in `../docs/IMPLEMENTATION.md`, clear "In progress", set the next task, add one line to `LOG.md`, commit.

Push only when a feature works or before you stop. Uncommitted work stays on disk for the next agent.

Keep `STATUS.md` under 60 lines. Never write keys, passwords or personal data here.

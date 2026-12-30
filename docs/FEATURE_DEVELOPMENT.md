# How to add a feature

## Template (write this before coding, in the commit or PR description)

```
Feature:        F? from PRD.md / task number from IMPLEMENTATION.md
User story:     As a ..., I want ..., so that ...
Acceptance:     - Given ... when ... then ...
Out of scope:
Data changes:   tables / migration
API changes:    endpoints, errors
AI use:         model, expected tokens, what happens without AI
Risks:          security, cost, accuracy
```

## Order of work

1. Confirm it is in `PRD.md`. If not, ask the owner first.
2. Contracts (`packages/contracts`).
3. Database migration.
4. Engine or solver.
5. API endpoint.
6. Regenerate types, then UI.
7. Tests.
8. Update the affected docs and tick the task.
9. Commit and push.

Skip steps that do not apply. Before starting and after each step, update `../progress/STATUS.md`.

## Adding a solver

1. Copy the question and method from the reference solution.
2. Define the parameter model with ranges.
3. Write checks from the maths of the question.
4. Write the solver and one narration line per step.
5. Test default, minimum and maximum parameters.
6. Add the row to `data/catalogue`, status `review`.
7. Owner compares it with the reference and publishes it.

## Definition of done

- Acceptance criteria pass.
- Lint, type check and tests pass.
- Errors and empty states handled.
- No secrets, PDFs or generated files committed.
- Docs match the code.

# Testing and QA

The main risk is a **wrong drawing that looks right**, so most tests are about geometry.

| Level | Tool | Covers |
|---|---|---|
| Unit and property | pytest, Hypothesis | Geometry, solvers, expression parser |
| Integration | pytest + real PostgreSQL | API, visitor isolation, admin key, limits, budget caps |
| Component | Vitest | Timeline and renderer logic |
| End to end | Playwright | Map → lesson → ask → history |
| AI evaluation | Script, run by hand | Parse and compose accuracy on past-paper questions |

All tests run in containers (commands in `SETUP.md`). No test calls a real AI model (`AI_PROVIDER=fake`). The evaluation script is the only exception and is never part of CI.

## Examples (target shape; module names follow ARCHITECTURE.md)

Solver test:

```python
def test_trisect_gives_three_equal_parts():
    script = solve("lines.trisect", {"length": 100})
    a, d, c, b = (script.point(name) for name in "ADCB")
    for start, end in [(a, d), (d, c), (c, b)]:
        assert math.dist(start, end) == pytest.approx(100 / 3, abs=0.01)
```

Property test:

```python
@given(length=st.floats(30, 250), parts=st.integers(2, 12))
def test_divide_equal(length, parts):
    points = solve("lines.divide_equal", {"length": length, "parts": parts}).division_points()
    gaps = [math.dist(p, q) for p, q in pairwise(points)]
    assert gaps == pytest.approx([length / parts] * parts, abs=0.01)
```

API test:

```python
async def test_other_visitor_cannot_read_session(client_a, client_b, lesson):
    created = await client_a.post(f"/api/v1/lessons/{lesson.id}/sessions", json={})
    response = await client_b.get(f"/api/v1/lesson-sessions/{created.json()['id']}/replay")
    assert response.status_code == 404
```

Timeline test:

```ts
it("shows finished actions fully and the current one partly", () => {
  const frame = frameAt(script, 1800);
  expect(frame.done.map((a) => a.id)).toEqual(["AB"]);
  expect(frame.current?.progress).toBeCloseTo(0.5);
});
```

End to end:

```ts
test("student watches a lesson", async ({ page }) => {
  await page.goto("/learn");
  await page.getByRole("button", { name: /applied geometry/i }).click();
  await page.getByRole("link", { name: /trisect a straight line/i }).click();
  await page.getByRole("button", { name: "Play" }).click();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Step 2")).toBeVisible();
});
```

## Review before publishing a question

- [ ] Same method as the reference solution.
- [ ] Dimensions correct at default, minimum and maximum.
- [ ] Line types and labels correct.
- [ ] Step order teachable; narration matches what is drawn.
- [ ] Hindi and Nepali narration read correctly to a person who speaks them.
- [ ] Fits the sheet without overlapping labels.

# Drawing AI backend (`services/drawing`)

This is the core of the product. Read it before writing any drawing code.

## Golden rule

**AI decides *what* to construct. Code decides *where* every line goes.**

An LLM or image model that draws freely gets lengths, angles and tangents wrong, and a student would learn the error. So:

- The LLM never outputs final coordinates, SVG, HTML or images.
- The LLM may only output a `ConstructionPlan` made of whitelisted operations.
- The Python geometry engine computes coordinates and checks the result.
- Image generation models (DALL·E, Nano Banana) are never used for technical drawings.

## Pipeline

```
curated question ─► solver(params) ─────────────┐
                                                ▼
upload ─► parse ─► known type? ─ yes ─► solver  ConstructionPlan
                        │                        │
                        no                       ▼
                        └─► compose (LLM) ─►  evaluate ─► checks ─► LessonScript ─► narration ─► TTS
                                                 │ fails twice
                                                 ▼
                                          explanation_only
```

| Stage | Uses AI? | Notes |
|---|---|---|
| Solve a curated question | No | Free, instant, deterministic |
| Parse an upload | Yes, fast model | Escalate to strong model if confidence is low |
| Compose an unknown construction | Yes, strong model | One repair retry with the check errors |
| Evaluate and check | No | Pure Python |
| Narration | Templates in `en`, `hi`, `ne` stored with each solver; AI only for composed plans | Curated narration costs no AI text |
| Voice | Yes, TTS model | Cached by content hash |
| Answer a mid-drawing question | Yes, fast model | Gets plan + current step as context |

## Module layout

```
services/drawing/src/drawing/
  main.py            FastAPI internal app
  engine/            geometry.py, evaluate.py, checks.py, layout.py, timeline.py
  solvers/           registry.py + one module per topic (lines.py, polygons.py, ...)
  solids/            3D models and projection (later phase, build123d)
  ai/                provider.py, gemini.py, fake.py, router.py, pricing.py
  ai/prompts/        versioned prompt files: parse_v1.md, compose_v1.md, answer_v1.md
  tts/               synth.py
```

The service is **stateless**: no database access. It receives input and returns results plus AI usage records. The API service stores them.

## Contracts (`packages/contracts`)

Pydantic models shared by both Python services. They are the single source of truth; TypeScript types are generated from the API's OpenAPI schema.

### Coordinates

- Units: millimetres. Origin: bottom-left of the sheet. Y axis points up (the renderer flips it).
- Angles: degrees, counter-clockwise from the positive X axis.
- Sheets: A4 (297 × 210) or A3 (420 × 297), landscape by default, 10 mm border, title block.

### ConstructionPlan (input to the engine)

```json
{
  "plan_version": 1,
  "params": {"length": 100},
  "sheet": {"size": "A4", "scale": "1:1"},
  "steps": [
    {
      "id": "s1",
      "title": "Draw line AB",
      "say": {"en": "Draw a horizontal line AB, {length} millimetres long."},
      "ops": [
        {"op": "point", "id": "A", "at": [60, 60], "label": "A"},
        {"op": "point_polar", "id": "B", "from": "A", "length": "$length", "angle": 0, "label": "B"},
        {"op": "segment", "id": "AB", "a": "A", "b": "B", "style": "object", "tool": "ruler"}
      ]
    },
    {
      "id": "s2",
      "title": "Draw 30° lines",
      "say": {"en": "From A and B draw lines at 30 degrees. Name their meeting point I."},
      "ops": [
        {"op": "ray", "id": "r1", "from": "A", "angle": 30},
        {"op": "ray", "id": "r2", "from": "B", "angle": 150},
        {"op": "intersect", "id": "I", "a": "r1", "b": "r2", "label": "I"},
        {"op": "segment", "id": "AI", "a": "A", "b": "I", "style": "construction", "tool": "set_square"},
        {"op": "segment", "id": "BI", "a": "B", "b": "I", "style": "construction", "tool": "set_square"}
      ]
    },
    {
      "id": "s3",
      "title": "Draw 60° lines",
      "say": {"en": "From I draw lines at 60 degrees to AB. They cut AB at D and C."},
      "ops": [
        {"op": "ray", "id": "r3", "from": "I", "angle": 240},
        {"op": "ray", "id": "r4", "from": "I", "angle": 300},
        {"op": "intersect", "id": "D", "a": "r3", "b": "AB", "label": "D"},
        {"op": "intersect", "id": "C", "a": "r4", "b": "AB", "label": "C"},
        {"op": "segment", "id": "ID", "a": "I", "b": "D", "style": "construction", "tool": "set_square"},
        {"op": "segment", "id": "IC", "a": "I", "b": "C", "style": "construction", "tool": "set_square"}
      ]
    }
  ],
  "checks": [
    {"type": "equal_length", "segments": [["A", "D"], ["D", "C"], ["C", "B"]], "tolerance_mm": 0.01}
  ]
}
```

### Operation whitelist (version 1)

| Group | Ops |
|---|---|
| Points | `point`, `point_polar`, `intersect`, `point_on`, `midpoint`, `divide` |
| Lines | `segment`, `ray`, `line`, `parallel`, `perpendicular`, `bisector` |
| Circles | `circle`, `arc`, `tangent_point_circle`, `tangent_two_circles` |
| Curves | `curve_through` (French curve), `polyline` |
| Annotation | `label`, `dimension`, `hatch` |
| View | `highlight` (answers only) |

Adding an op needs: a model, an evaluator, a renderer case and tests.

`$name` refers to a parameter. Arithmetic uses a small safe expression parser (numbers, `+ - * /`, `pi`, `sqrt`, trig). **Never `eval` or `exec`.**

### LessonScript (output of the engine)

```json
{
  "script_version": 1,
  "engine_version": "0.1.0",
  "subject": "drawing",
  "sheet": {"size": "A4", "width_mm": 297, "height_mm": 210, "scale": "1:1"},
  "steps": [
    {
      "id": "s1",
      "title": {"en": "Draw line AB"},
      "narration": {"en": "Draw a horizontal line AB, 100 millimetres long."},
      "actions": [
        {"type": "draw.segment", "id": "AB", "from": [60, 60], "to": [160, 60],
         "style": "object", "tool": "ruler", "duration_ms": 1200}
      ]
    }
  ]
}
```

Action types are namespaced (`draw.*`). Future subjects add `dsa.*` and `code.*` without changing the player timeline.

## Languages

English (`en`), Hindi (`hi`) and Nepali (`ne`). Every curated step has a `title` and `say` in all three, and a test fails if one is missing. Point labels (A, B, C) and numbers stay the same in every language. Composed plans and answers are written by the model in the student's language. The JSON examples below show English only.

## Solvers

```python
@solver("lines.trisect", topic="2.1")
def trisect(params: TrisectParams) -> ConstructionPlan: ...
```

- One solver per construction method, parameterised so the student can change dimensions.
- `TrisectParams` sets allowed ranges (for example 30–250 mm). The UI builds its form from this schema.
- Follow the **method taught in the manual**, even when a shorter method exists.
- Every solver has checks and tests. A question is `published` only after a human compares it with the reference solution.

## Checks

`equal_length`, `length`, `angle`, `on_line`, `on_circle`, `tangent`, `concentric`, `parallel`, `perpendicular`, `inside_sheet`, `labels_not_overlapping`.

Solver checks are written from the question's maths, not from the solver's own construction, so they can catch its mistakes.

## Trust levels

| Level | Meaning | Shown to student |
|---|---|---|
| `verified` | Curated question, tested solver, human reviewed | Green "Verified" |
| `checked` | Passed engine checks, not reviewed (uploads, AI plans) | Amber "AI checked: confirm with your teacher" |
| `explanation_only` | No reliable drawing | Text steps, no drawing, goes to review queue |

For uploads, always show "I understood your question as …" and let the student correct values before drawing. Passing checks cannot prove the question was read correctly.

## Capability by chapter

| Chapter | How it is drawn | Difficulty |
|---|---|---|
| 1 Sheet and lettering | Templates and single-stroke glyph paths | Low |
| 2 Applied geometry | Parametric 2D solvers | Medium, **build first** |
| 3 Orthographic (35 marks) | 3D model per question, hidden-line projection with build123d; AI proposes the model from the figure, a human verifies it | High |
| 4 Surface development | Analytic unfolding of cut prisms, pyramids, cylinders, cones | Medium-high |
| 5 Isometric / oblique | Project the same 3D models | Medium |
| 5 Perspective | Visual-ray method solver | High |
| 6 Sectional views | Cut the 3D model, hatch the cut face | Medium once ch. 3 works |
| 7 Symbols | Hand-authored SVG stroke library | Low |

Uploaded isometric figures cannot be turned into 3D reliably by AI. Until a human verifies the model, show them as `checked` with the model preview, or `explanation_only`.

## Model routing

Model IDs come from config, never from code. Prompts use structured output (JSON schema) and are versioned; the prompt version is stored with every call. See `INTEGRATIONS.md` for models and prices.

```
parse:    AI_MODEL_FAST  -> confidence < 0.8 or invalid -> AI_MODEL_STRONG
compose:  AI_MODEL_STRONG -> checks fail -> 1 repair retry -> explanation_only
answer:   AI_MODEL_FAST
tts:      AI_MODEL_TTS   -> on failure, the browser's speechSynthesis
```

## Internal HTTP API

All calls require `Authorization: Bearer $DRAWING_SERVICE_TOKEN`. The service is not exposed to the internet.

| Method and path | Input → output |
|---|---|
| `GET /healthz` | → `{"status":"ok","engine_version":"0.1.0"}` |
| `GET /v1/solvers` | → solver keys and parameter schemas |
| `POST /v1/solve` | `{solver_key, params, languages}` → `{script, trust_candidate, checks}` |
| `POST /v1/parse-question` | `{text?, image_base64?}` → `{question_spec, confidence, usage}` |
| `POST /v1/compose` | `{question_spec}` → `{script?, explanation, trust, checks, usage}` |
| `POST /v1/answer` | `{script, step_id, action_index, history, text, language}` → SSE `token`, `overlay`, `usage`, `done` |
| `POST /v1/tts` | `{text, language, voice}` → audio bytes + `duration_ms`, usage header |

# Syllabus and question catalogue

Seed data for the topic map. Source: the solution manual in `Drawing notes/` (`complete solution manual - BASIC ENGINEERING DRAWING...pdf`). Page numbers below are **PDF** page numbers.

The complete machine-readable 132-question catalogue (`en`, `hi`, `ne`, with PDF page spans) lives in [`data/catalogue/manual.json`](../data/catalogue/manual.json).

## Topic map

| Ch | Chapter | Exam marks | PDF pages | Items |
|---|---|---|---|---|
| 1 | Sheet preparation and technical lettering | 0 | 5 | 2 |
| 2 | Applied geometry | 20 | 6–18 | 22 |
| 3 | Orthographic projection | 35 | 19–44 | 53 (fig. 3.1–3.53) |
| 4 | Surface development | 15 | 45–62 | 14 (fig. 4.1–4.14) |
| 5 | Pictorial projection | 20 | 63–80 | 34 |
| 5.1 | — Isometric | | 63–70 | 18 |
| 5.2 | — Oblique | | 71–74 | 11 |
| 5.3 | — Perspective | | 75–80 | 5 |
| 6 | Sectional views | (not listed) | 81–84 | 4 |
| 7 | Graphical symbols | 10 | 85–88 | 3 sets (welding, electrical/electronic, AutoCAD tools) |

Marks are from the manual's "Chapter-wise marks allocation pattern" table (total 100). Verify counts and marks against the current official syllabus before publishing.

Chapter 2 topics: 2.1 Geometrical construction, 2.2 Tangents, 2.3 Conic sections, 2.4 Curves and helix.

## Chapter 1: Sheet preparation and technical lettering (2 items)

| Code | Question | PDF page |
|---|---|---|
| 1.1 | Prepare a drawing sheet with border and title block | 5 |
| 1.2 | Freehand single-stroke vertical letters and numerals (ratio 7:5) | 5 |

## Chapter 2 catalogue (build first)

All dimensions in mm. Values are defaults and can be changed by the student.

| Code | Question | Solver key | Default params | Method | PDF page |
|---|---|---|---|---|---|
| 2.1-01 | Trisect a straight line | `lines.trisect` | length 100 | 30°/60° set square | 6 |
| 2.1-02 | Divide a line into equal parts | `lines.divide_equal` | length 100, parts 8 | Auxiliary line and parallels | 6 |
| 2.1-03 | Divide a line in a ratio | `lines.divide_ratio` | length 100, ratio 2:3:4 | Auxiliary line and parallels | 7 |
| 2.1-04 | Trisect an acute angle | `angles.trisect_acute` | angle set by drawing | Manual construction, p. 7 | 7 |
| 2.1-05 | Trisect an obtuse angle | `angles.trisect_obtuse` | angle set by drawing | Manual construction, p. 8 | 8 |
| 2.1-06 | Regular pentagon in a circle | `polygons.pentagon_in_circle` | diameter 70 | Division of diameter | 8 |
| 2.1-07 | Regular pentagon on a side | `polygons.pentagon_side` | side 40 | Manual construction, p. 9 | 9 |
| 2.2-01 | External common tangent | `tangents.external` | d1 60, d2 36, centres 70 | Difference of radii | 9 |
| 2.2-02 | Internal common tangent | `tangents.internal` | d1 60, d2 30, centres 70 | Sum of radii | 10 |
| 2.3-01 | Ellipse | `conics.ellipse_four_centre` | major 100, minor 70 | Four centre | 11 |
| 2.3-02 | Parabola | `conics.parabola_tangent` | base 70, height 60 | Triangular / tangent | 11 |
| 2.3-03 | Hyperbola | `conics.hyperbola_eccentricity` | focus–directrix 35, e 3/2 | Eccentricity | 12 |
| 2.4-01 | Cycloid, 1 turn | `curves.cycloid` | diameter 40, turns 1 | 8 divisions | 12–13 |
| 2.4-02 | Cycloid, 1½ turns | `curves.cycloid` | diameter 40, turns 1.5 | 8 divisions | 13 |
| 2.4-03 | Archimedean spiral, 1 turn | `curves.spiral` | radius 40, turns 1 | 8 divisions | 14 |
| 2.4-04 | Archimedean spiral, 1½ turns | `curves.spiral` | radius 40, turns 1.5 | 8 divisions | 14 |
| 2.4-05 | Involute of a pentagon | `curves.involute_polygon` | side 20, sides 5 | Unwinding arcs | 15 |
| 2.4-06 | Involute of a circle | `curves.involute_circle` | diameter 30 | 8 divisions | 15 |
| 2.4-07 | Cylindrical helix, 1 turn | `curves.helix_cylinder` | diameter 40, height 60 | Projection | 16 |
| 2.4-08 | Cylindrical helix, 1½ turns | `curves.helix_cylinder` | diameter 40, height 80 | Projection | 16–17 |
| 2.4-09 | Cylindrical helix, 2 turns | `curves.helix_cylinder` | diameter 40, height 80 | Projection | 17 |
| 2.4-10 | Conical helix, 1 turn | `curves.helix_cone` | base 50, height 80 | Projection | 18 |

## Chapter 3: Orthographic projection (53 items)

Intro/theory pages: 19–21. Figures `3.1`–`3.53` ask for front, top and side views of the given solid:

- p. 22: `3.1–3.3` · p. 23: `3.4–3.5` · p. 24: `3.6–3.7` · p. 25: `3.8–3.9` · p. 26: `3.10–3.11` (3.11 continues p. 27)
- p. 27: `3.12` · p. 28: `3.13–3.14` · p. 29: `3.15–3.17` · p. 30: `3.18–3.20` · p. 31: `3.21–3.23`
- p. 32: `3.24–3.26` · p. 33: `3.27–3.29` · p. 34: `3.30–3.32` · p. 35: `3.33–3.34` · p. 36: `3.35–3.37`
- p. 37: `3.38–3.40` · p. 38: `3.41–3.43` (3.43 continues p. 39) · p. 39: `3.44–3.45` (3.45 continues p. 40)
- p. 40: `3.46–3.47` (3.47 continues p. 41) · p. 41: `3.48` · p. 42: `3.49–3.50` (3.50 continues p. 43)
- p. 43: `3.51` · p. 44: `3.52–3.53`

## Chapter 4: Surface development (14 items)

Intro page: 45. Each question draws sectional views, true shape of section, and surface development.

| Topic | Code | Solid and cutting plane | PDF page |
|---|---|---|---|
| 4.1 Prisms and cylinder | 4.1 | Truncated square prism (45° cut at 25 mm) | 46 |
| 4.1 Prisms and cylinder | 4.2 | Truncated square prism (45° cut at 10 mm) | 47 |
| 4.1 Prisms and cylinder | 4.3 | Inclined square prism (60° cut) | 48 |
| 4.1 Prisms and cylinder | 4.4 | Truncated pentagonal prism (60° cut) | 49 |
| 4.1 Prisms and cylinder | 4.5 | Truncated hexagonal prism (60° cut) | 50 |
| 4.1 Prisms and cylinder | 4.6 | Truncated cylinder (60° cut) | 51 |
| 4.2 Pyramids and cone | 4.7 | Truncated square pyramid (horizontal cut) | 52–53 |
| 4.2 Pyramids and cone | 4.8 | Inclined square pyramid (45° cut) | 53–54 |
| 4.2 Pyramids and cone | 4.9 | Truncated square pyramid (30° cut) | 54–55 |
| 4.2 Pyramids and cone | 4.10 | Truncated cone (45° cut) | 55–56 |
| 4.2 Pyramids and cone | 4.11 | Truncated hexagonal pyramid (45° cut) | 57–58 |
| 4.2 Pyramids and cone | 4.12 | Truncated pentagonal pyramid (30° cut) | 58–59 |
| 4.3 Frustums | 4.13 | Truncated frustum of a cone (45° cut) | 59–60 |
| 4.3 Frustums | 4.14 | Truncated frustum of a square pyramid (45° cut) | 61–62 |

## Chapter 5: Pictorial projection (34 items)

- **5.1 Isometric projection (`5.1-1`..`5.1-18`, p. 63–70):** p. 63: `1` · p. 64: `2–4` · p. 65: `5–7` · p. 66: `8–10` · p. 67: `11–13` · p. 68: `14–15` · p. 69: `16–17` (17 continues p. 70) · p. 70: `18` (16–18 are combined solids)
- **5.2 Oblique projection (`5.2-1`..`5.2-11`, p. 71–74):** p. 71: `1–2` · p. 72: `3–5` · p. 73: `6–8` · p. 74: `9–11`
- **5.3 Perspective projection (`5.3-1`..`5.3-5`, p. 75–80):** theory p. 75–76 · p. 77: `1` (continues p. 78) · p. 78: `2` · p. 79: `3–4` (4 continues p. 80) · p. 80: `5`

## Chapter 6: Sectional views (4 items)

| Code | Question | PDF page |
|---|---|---|
| 6.1 | Full and half sectional front view (Figure 6.1) | 81 |
| 6.2 | Full and half sectional front view (Figure 6.2) | 82 |
| 6.3 | Full and half sectional front view (Figure 6.3) | 83 |
| 6.4 | Full and half sectional front view (Figure 6.4) | 84 |

## Chapter 7: Graphical symbols (3 sets)

| Code | Question | PDF page |
|---|---|---|
| 7.1 | Welding symbols (freehand sketch) | 85 |
| 7.2 | Electrical and electronic symbols (freehand sketch) | 86–87 |
| 7.3 | AutoCAD tool symbols (freehand sketch) | 88 |

## Other material in `Drawing notes/`

| File | Content | Use |
|---|---|---|
| Classwork solutions (CS) | Hand-drawn answers to tutorial questions | Compare solver output |
| Drawing question collection | Photos of Pokhara University exam papers | Past-paper list, upload test cases |
| Tutorial sheets (MEC 109.2) | 13 tutorial sheets | More questions per chapter |
| "All year first part" solutions | Solutions to tutorial sheets | Compare solver output |
| Engineering Drawing II solutions | Fits, perspective, assembly drawings | Later |

## Extended topics (seen in papers and tutorials, not in the 7-chapter map)

Projection of points, lines and planes (true length, true shape), auxiliary views, intersection of solids, assembly drawings, limits and fits. Add them as extra chapters after Phase 10. Extra Chapter 2 variants from papers (hexagon on a side, ellipse by concentric circles) are cheap to add in Phase 4.

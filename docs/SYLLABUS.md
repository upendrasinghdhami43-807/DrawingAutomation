# Syllabus and question catalogue

Seed data for the topic map. Source: the solution manual in `Drawing notes/` (`complete solution manual - BASIC ENGINEERING DRAWING...pdf`). Page numbers below are **PDF** page numbers.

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

## Chapter 2 catalogue (build first)

All dimensions in mm. Values are defaults and can be changed by the student.

| Code | Question | Solver key | Default params | Method |
|---|---|---|---|---|
| 2.1-01 | Trisect a straight line | `lines.trisect` | length 100 | 30°/60° set square |
| 2.1-02 | Divide a line into equal parts | `lines.divide_equal` | length 100, parts 8 | Auxiliary line and parallels |
| 2.1-03 | Divide a line in a ratio | `lines.divide_ratio` | length 100, ratio 2:3:4 | Auxiliary line and parallels |
| 2.1-04 | Trisect an acute angle | `angles.trisect_acute` | angle set by drawing | Manual construction, p. 8 |
| 2.1-05 | Trisect an obtuse angle | `angles.trisect_obtuse` | angle set by drawing | Manual construction, p. 9 |
| 2.1-06 | Regular pentagon in a circle | `polygons.pentagon_in_circle` | diameter 70 | Division of diameter |
| 2.1-07 | Regular pentagon on a side | `polygons.pentagon_side` | side 40 | Manual construction, p. 9 |
| 2.2-01 | External common tangent | `tangents.external` | d1 60, d2 36, centres 70 | Difference of radii |
| 2.2-02 | Internal common tangent | `tangents.internal` | d1 60, d2 30, centres 70 | Sum of radii |
| 2.3-01 | Ellipse | `conics.ellipse_four_centre` | major 100, minor 70 | Four centre |
| 2.3-02 | Parabola | `conics.parabola_tangent` | base 70, height 60 | Triangular / tangent |
| 2.3-03 | Hyperbola | `conics.hyperbola_eccentricity` | focus–directrix 35, e 3/2 | Eccentricity |
| 2.4-01 | Cycloid, 1 turn | `curves.cycloid` | diameter 40, turns 1 | 8 divisions |
| 2.4-02 | Cycloid, 1½ turns | `curves.cycloid` | diameter 40, turns 1.5 | 8 divisions |
| 2.4-03 | Archimedean spiral, 1 turn | `curves.spiral` | radius 40, turns 1 | 8 divisions |
| 2.4-04 | Archimedean spiral, 1½ turns | `curves.spiral` | radius 40, turns 1.5 | 8 divisions |
| 2.4-05 | Involute of a pentagon | `curves.involute_polygon` | side 20, sides 5 | Unwinding arcs |
| 2.4-06 | Involute of a circle | `curves.involute_circle` | diameter 30 | 8 divisions |
| 2.4-07 | Cylindrical helix, 1 turn | `curves.helix_cylinder` | diameter 40, height 60 | Projection |
| 2.4-08 | Cylindrical helix, 1½ turns | `curves.helix_cylinder` | diameter 40, height 80 | Projection |
| 2.4-09 | Cylindrical helix, 2 turns | `curves.helix_cylinder` | diameter 40, height 80 | Projection |
| 2.4-10 | Conical helix, 1 turn | `curves.helix_cone` | base 50, height 80 | Projection |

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

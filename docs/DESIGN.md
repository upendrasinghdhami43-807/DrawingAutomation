# Design system

The product should feel like a clean drawing board with a calm teacher beside it. The drawing is always the largest thing on screen.

## Colours

| Token | Hex | Use |
|---|---|---|
| `bg` | `#F3F4F6` | App background |
| `surface` | `#FFFFFF` | Cards, panels |
| `paper` | `#FBFBF7` | Drawing sheet (stays light in any theme) |
| `text` | `#111827` | Main text |
| `muted` | `#4B5563` | Secondary text |
| `border` | `#D1D5DB` | Dividers |
| `primary` | `#1D4ED8` | Buttons, links, focus ring |
| `primary-hover` | `#1E40AF` | Hover |
| `success` | `#15803D` | Verified |
| `warning` | `#B45309` | AI checked |
| `danger` | `#B91C1C` | Errors |

## Drawing lines (mm on the sheet)

| Style | Colour | Width | Dash |
|---|---|---|---|
| `object` | `#111827` | 0.5 | solid |
| `hidden` | `#111827` | 0.35 | 3 1.5 |
| `centre` | `#B45309` | 0.25 | 8 2 1 2 |
| `construction` | `#6B7280` | 0.18 | solid |
| `dimension` | `#1D4ED8` | 0.25 | solid, arrowheads |
| `hatch` | `#374151` | 0.18 | 45°, 2.5 apart |
| `highlight` | `#F59E0B` | 1.6, 50% opacity | under the target line |

## Type and spacing

- UI font: Inter, with Noto Sans Devanagari for Nepali and Hindi. Numbers: tabular figures.
- Sizes: 14, 16 (body), 20, 24, 32 px. Drawing labels 3.5 mm, titles 5 mm.
- Spacing grid: 4 px. Radius: 8 px (controls), 12 px (cards).

## Screens

**Topic map (`/learn`)**: one card per chapter showing number, title, marks badge, progress bar; expands to topics and questions. Sort toggle: syllabus order or marks.

**Player (`/lesson/[id]`)**, desktop:

```
┌──────────────────────────────────────────┬──────────────────┐
│ ‹ Back   Question title     [Verified]   │ Steps │ Ask      │
├──────────────────────────────────────────┤ 1 ✓ Draw AB      │
│                                          │ 2 ▶ 30° lines    │
│              drawing sheet               │ 3   60° lines    │
│                                          │                  │
│  caption of current narration            │                  │
├──────────────────────────────────────────┤                  │
│ ⏮ ⏯ ⏭  timeline  1×  🔊  −  +  Fit      │ [ Ask…      🎤 ] │
└──────────────────────────────────────────┴──────────────────┘
```

On phones the side panel becomes a bottom sheet and landscape is suggested.

**Upload**: drop zone and text box → processing → confirm form → player.
**Library**: documents by chapter, page viewer.
**Admin**: key entry, then tables for questions and review items; question editor with live preview.

**Header (all screens)**: language switch `English | हिन्दी | नेपाली`, remembered for the browser. No login or sign-up buttons.

**First use of voice, Ask or Upload**: a small dialog with one "I am 18 or older" tick.

## Component states

| State | Rule |
|---|---|
| Hover | Darker fill or `#F9FAFB` background; never the only cue |
| Focus | 2 px `primary` ring, 2 px offset |
| Active | Slightly darker, no layout shift |
| Disabled | 50% opacity, `not-allowed` cursor |
| Loading | Skeletons for lists; spinner in buttons; "Preparing your drawing…" on the sheet |
| Empty | One sentence and one action |
| Error | Plain message, Retry button, request ID in small text |

## Motion

- Lines grow along their path; arcs sweep with the compass; the tool overlay follows and fades out after.
- UI transitions 150–200 ms.
- With `prefers-reduced-motion`, steps appear without stroke animation.

## Accessibility

- WCAG 2.2 AA: text contrast 4.5:1, graphics 3:1.
- Captions for all narration; narration never autoplays before a click.
- Keyboard: `Space` play/pause, `←`/`→` step, `[`/`]` speed, `+`/`-` zoom, `0` fit, `/` ask.
- Each step title and description is readable by screen readers (`aria-live="polite"`).
- Trust labels use icon and text, not colour alone.
- Touch targets at least 44 px.

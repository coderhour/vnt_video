# Build brief: 2026-12-24-tree-map-points
AMC 8-style, `amc_practice_amc8_geometry_template:c1-493` (Level 4). Answer **20** (choice E, index 4). Variant (10 units) **12**.
Parent: `2026-11-18-points-25-from-origin` (TWIN: same distance and choices; new wording, hook and variant).
Lines are 0-based per scene, as in `at(scene, i)`.

Prompt (verbatim): "A tree is at the point (0, 0) on a map grid. How many points with integer coordinates (they may be negative) are exactly 25 units from the tree?"
Choices, in order: A 4, B 8, C 12, D 16, E 20.

## Figure
Parent's plane, 14 px per unit, origin px (500, 470), circle radius 350 px. New: a small green tree icon at the origin (about 60 px).
Families: axes (±25, 0), (0, ±25) orange; (±7, ±24), (±24, ±7) violet; (±15, ±20), (±20, ±15) blue.

## Scenes
- **intro** (new line): map plane with the tree, faint grid; a radius labelled 25 sweeps round once, "?" at its tip. No dot, no coordinates.
- **question**: L0 name clip. L1 prompt card, "(0, 0)" at the tree. L2 highlight "integer coordinates (they may be negative)" and "exactly 25 units". L3 choice chips.
- **asked**, **try1**: as the parent, prompt card with THIS text. Countdown 5 s.
- **sol1**: L0-L2 as parent L1-L3 (1-based) (right triangle, x² + y² = 25² = 625). L3 `17² + 17² = 578 < 625`, red "too small". L4 "bigger number: 18 to 25".
- **sol1-list**: as the parent, same rows: 301, 264, 225 = 15², 184, 141, 96, 49 = 7², 0 = 0²; L5 the three pair chips.
- **sol1-count**: L0-L4 as the parent (dots pop family by family). L5 row `8 + 8 + 4` with no result. L6 `= 20`, Answer "20 E", chime.
- **sol2**: parent without its line about (7, 24) landing on (−24, 7) and without the last "when" line. L0 rotate the whole figure 90° counterclockwise;
  L1 track one violet dot, no labels; L2 dashed quarters, wedge on x > 0, y ≥ 0; L3 ring (25, 0), grey X on (0, 25);
  L4 ring (24, 7), (20, 15), (15, 20), (7, 24); L5 `4 × 5 = 20`.
- **traps**: parent cards A 4, B 8, C 12, D 16, in that order; no habit card.
- **variant**, **try2**: new circle, radius 10 at 34 px per unit = 340 px, origin (500, 470), tree at the centre, NO dots. Card: "exactly 10 units from the tree".
- **variant-answer**: L0 `10² = 100`; L1 `7² + 7² = 49 + 49 = 98 < 100`, "bigger number: 8 to 10"; L2 `100 − 64 = 36 = 6²` ✓, `100 − 81 = 19` ✗, `100 − 100 = 0` ✓;
  L3 pop (±8, ±6), (±6, ±8) violet, then (±10, 0), (0, ±10) orange, row `8 + 4`; L4 `= 12`, badge "12", chime.
- **recap**: L0 "x² + y² = distance²"; L1 parent's two chips (8 points / 4 points); L2 `<SignOff text="See you next time!" />`.

## Traps
A 4: axis points only. B 8: only one group of eight (7 and 24). C 12: axis points plus one group. D 16: both groups, axis points left out.

## Not on screen before
- 20 as a count: sol1-count L6 (its chip, and the coordinate 20, are fine). All 20 dots together: sol1-count L4.
- Any coordinate pair on the circle: sol1-list L2. 12 as the variant's answer, or a dot on its circle: variant-answer.

## Thumb
Chip "AMC 8 Practice", hook **"Spot them all"**. Figure: the tree at the centre of the circle, radius labelled 25, one "?" on the circle. No dots, no 20.

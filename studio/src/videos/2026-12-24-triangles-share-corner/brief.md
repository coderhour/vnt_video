# Build brief: 2026-12-24-triangles-share-corner

AMC 8-style explainer, `amc_practice_amc8_geometry_template:c1-383` (Level 4 of 5). Answer **9, choice B (index 1)**. Variant answer **30**.
Relation: NEAR (`2026-12-14-tilted-square-overlap` also finds crossings, but by boxing in). No scene is reused.
`narration.json` and `verify.py` are the contract. Title: Two Triangles, One Overlap | AMC 8 Coordinate Geometry

Prompt (verbatim): The dots are \(1\) unit apart. One triangle has corners \((0, 0)\), \((6, 0)\), \((0, 6)\). Another has corners \((0, 0)\), \((6, 2)\), \((2, 6)\). What is the area of the shaded region inside both triangles?
Choices: A \(8\), B \(9\), C \(12\), D \(16\), E \(18\)

## Global rules
- Line numbers are 1-based within each scene. Stage above y = 860 (captions own the bottom). Numbers at least 48 px. Shown == said.
- Full question card with the A–E chips from the first question line on, through try1. The pause card's countdown = 5.
- Reveal: chime at the END of the reveal line; answer chip green `#21c45d`. Trap cards red `#ef4343`.

## Figure
Dots 7 across, 7 up. T1 (0, 0), (6, 0), (0, 6), dark outline; T2 (0, 0), (6, 2), (2, 6), violet `#7b61ff`; shading (green 35%) (0, 0), (4½, 1½), (1½, 4½).
px = 180 + 105x, py = 790 − 105y. Coordinate labels at the five corners. Exact: the coordinates are the data. The crossings carry no labels before the pause.

## Scenes
- **intro**: both triangles from frame 0, the shared dot pulses. No number.
- **question** L2 dots; L3 T1 flashes with its corner labels; L4 T2 the same; L5 shading pulses, chips light as read.
- **asked** L1 shading, then plain rings (no labels) at the two crossings.
- **sol1-cross** L1 slanted side glows, (6, 0) and (0, 6); L2 a dot steps 1 left, 1 up along it, `across + up = 6`; L3 arrow 6 across, 2 up; L4 `3 parts` across, `1 part` up at the lower crossing; L5 `6 ÷ 4 = 1½`, label (4½, 1½); L6 2 across, 6 up; L7 label (1½, 4½).
- **sol1-cut** L1 T2's far side (6, 2)–(2, 6) dims, slanted side glows; L2 `6 × 6 ÷ 2 = 18`, the two white pieces tint red; L3 bottom piece: base `6`, height `1½`, `6 ÷ 2 = 3`; L4 `3 × 1½ = 4½`, left piece mirrors over the diagonal line, `4½`; L5 `18 − 4½ − 4½`; L6 `9`, chip B.
- **sol2** L1 tip (0, 0) glows; L2 the slanted line glows, one dashed height from (0, 0) to it; L3 the slanted side marked with the across values 0, 1½, 4½, 6; L4 `3 out of 6`, "half the base = half the area"; L5 `18 ÷ 2 = 9`.
- **traps** L1 card 18, T1 filled; L2 same card, shoelace row `4½ × 4½ − 1½ × 1½ = 18`, then "take half!"; L3 card 16, T2 filled, the part past the slanted side red; L4 card 8, `16 ÷ 2` crossed out, `18 ÷ 2`; L5 card 12, dots (5, 1) and (1, 5) red; L6 T2's sides pass beside those dots.
- **variant** dots 13 across, 13 up: (0, 0), (10, 0), (0, 10) and (0, 0), (12, 3), (3, 12), labelled, overlap shaded.
- **variant-answer** L1 `4 parts` across, `1 part` up, `10 ÷ 5 = 2`; L2 labels (8, 2), (2, 8); L3 slanted side marked 0, 2, 8, 10, `6 out of 10`; L4 `10 × 10 ÷ 2 = 50`, `6/10 of 50`; L5 `30`.
- **recap** L1 crossings pulse; L2 the two methods side by side; L3 SignOff "See you at the next puzzle!".

## Traps
A 8: half of T2 (16) instead of half of T1 (18). C 12: crossings moved to (5, 1) and (1, 5). D 16: all of T2. E 18: all of T1, or shoelace without the half.

## Not on screen before
(4½, 1½): sol1-cross L5; (1½, 4½): L7. White pieces tinted: sol1-cut L2. `9` as a result (also as a sum of 4½ + 4½, never shown): sol1-cut L6. (8, 2), (2, 8): variant-answer L2; `30`: L5.

## Thumb
Hook "What's Shared?" (last word red). The two triangles from one dot with the shading. No crossing labels, no number.

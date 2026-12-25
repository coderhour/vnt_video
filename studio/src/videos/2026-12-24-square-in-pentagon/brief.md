# Build brief: 2026-12-24-square-in-pentagon

AMC 8-style explainer, `amc_practice_amc8_mixed_template:c1-664` (Level 4 of 5). Answer **81°, choice D (index 3)**. Variant answer **65°** (regular 9-gon, square inside).
Relation: TWIN of `2026-11-18-pentagon-equilateral` (Level 5): same chase with a square instead of an equilateral triangle, at corner A instead of B.
`narration.json` and `verify.py` are the contract. Title: How Big Is Angle AGE? | AMC 8 Pentagon Problem

Prompt (verbatim): \(ABCDE\) is a regular pentagon. Square \(ABFG\) is drawn inside it, as shown. What is the measure, in degrees, of angle \(AGE\)?
Choices: A \(72\), B \(75\), C \(78\), D \(81\), E \(84\)

## Global rules
- Line numbers are 1-based within each scene. Stage above y = 860 (captions own the bottom). Numbers at least 48 px. Shown == said.
- Full question card with the A–E chips from the first question line on, through try1. The pause card's countdown = 5.
- Reveal: chime at the END of the reveal line; answer chip green `#21c45d`. Trap cards red `#ef4343`.

## Figure
Bank SVG (viewBox 0 0 260 251, y down): A (70.7, 216.6), B (189.3, 216.6), C (226, 103.7), D (130, 34), E (34, 103.7), F (189.3, 97.9), G (70.7, 97.9).
Scale ×3. Pentagon dark, square ABFG green `#0cc281`, segment GE, triangle AGE violet `#7b61ff`. Arc `?` at G between GA and GE.
A regular pentagon and a square fix every angle, so it is drawn true; no length or angle is labelled before the pause.

## Scenes (parent scene, then what changes)
- **intro** (parent's figure entrance): the square fades in, arc `?` at G pulses. No number (drop the parent's 48°).
- **question** (parent `question`): new text; L1 pentagon; L2 square ABFG; L3 arc at G, chips light as read; L4 name line.
- **asked** (parent `asked`): L1 five side ticks, five corner arcs; L2 GA and GE glow, arc at G.
- **sol1-corner**: the parent's scene as it is (diagonals from A, `3 × 180° = 540°`, `540° ÷ 5 = 108°`).
- **sol1-split** (parent's, moved to corner A): L1 `108°` at A split by AG; L2 `90°` square mark for BAG; L3 `108° − 90° = 18°` at EAG.
- **sol1-iso** (parent's, triangle AGE): L1 ticks AG = AB; L2 AB = AE, so AG = AE; L3 equal arcs at G and E; L4 `180° − 18° = 162°`; L5 `162° ÷ 2`; L6 `81°` at G, chip D.
- **sol2** new: L1 triangle AGE zoomed, E folds onto G; L2 fold line from A to the midpoint of GE, right-angle mark there; L3 `9°` at A; L4 `90° − 9° = 81°`; L5 tip card.
- **traps** (parent's cards): L1 72, `90 − 18`; L2 a right triangle with 18° next to AGE; L3 75, hexagon corner 120° in place of 108°; L4 78, `78 + 78 = 156`, 24 left, not 18; L5 84, `84 + 84 = 168`, 12 left; L6 `81 + 81 + 18 = 180`.
- **variant** new: regular 9-gon, side AB at the bottom, square ABFG inside, H = the corner left of A, segment GH, arc `?` at G. Make the 9-gon side at least 200 px, cropping the top if needed. Compute the corners (turn 40° each).
- **try2**: the parent's pause card.
- **variant-answer** L1 six diagonals from one corner, 7 triangles, `7 × 180° = 1260°`; L2 `1260° ÷ 9 = 140°`, `140° − 90° = 50°` at A; L3 ticks AG = AB = AH; L4 `180° − 50° = 130°`, `÷ 2`; L5 `65°`.
- **recap** (parent's): L1 polygon corner − 90°; L2 `(180° − top) ÷ 2`; L3 SignOff "Happy hunting!".

## Traps
A 72: 90 − 18, a right-triangle move. B 75: the hexagon's 120° (bank note). C 78 and E 84: no natural slip, so they fail the check (24° or 12° left at A, not 18°).

## Not on screen before
`18°`: sol1-split L3. `81°`: sol1-iso L6. Fold line: sol2. Variant `140°`, `50°`: variant-answer L2; `65°`: L5. Don't reuse the parent's circle (its Solution 2).

## Thumb
Hook "What's at G?" (G red). Pentagon + square + GE, big `?` arc at G. No 108, 18, 90 or 81; not the parent's 48°.

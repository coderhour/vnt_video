# Build brief: 2026-12-24-corner-p-cut-in-half

AMC 8-style, `amc_practice_amc8_geometry_template:c1-039` (Level 4). Relation: NEAR. Answer **19** (index 0). Variant answer **25**.
Title: Corner P Is Cut in Half: What's x? | AMC 8 Parallel Lines. `narration.json` (43 lines) and `verify.py` are the contract.

Prompt (verbatim): Lines \(m\) and \(n\) are parallel. Point \(P\) is between the lines, and segment \(PQ\) cuts \(\angle APB\) in half, with \(Q\) on \(n\). What is the value of \(x\)?
Choices, in order: \(19\), \(24\), \(38\), \(43\), \(62\).

## Global rules
- Line numbers are 1-based inside each scene. Coordinates: 1920x1080 stage px, y down, drawn OFF scale (computed in `verify.py`); scale the figure as a group. Do not use the bank SVG: it is to scale.
- The figure's points are letters, so the choice chips show VALUES ONLY (no A-E labels); the reveal turns the right chip green by value.
- Caption overrides ("A P B" -> "APB", degrees sign) are in `captions`. Shown numbers = the spoken ones, on their line. KaTeX rows >= 56 px, other numbers >= 48 px.
- Pause cards: figure + question still visible, 5 s countdown, no helpers. Traps: one red card per wrong value, figure small at the left.
- Common pieces to reuse: figure/arc/Z-outline helpers of `2026-11-29-zigzag-bend-bisectors` (parent by topic only; new script).

## Not on screen before its line
- Helper line: sol1-corner L1. 86: sol1-corner L5. 43 (also as a chip story): only the chip until sol1-corner L6. 118: sol1-triangle L3.
- 19: sol1-triangle L6. Variant 110 and 55: variant-answer L1; 25: L4.

## Figures
- m y 220, n y 700, x 100 to 1240, arrowheads, italic labels.
- Main (drawn 30 and 80, x drawn 25): A (706,220), B (945,700), P (1000,390), Q (335,700). Segments PA, PB, PQ.
- 24° at A between m (right) and AP; 62° at B between n (right) and BP; x° at Q between n (right) and QP. Equal tick arcs at P.
- Variant (drawn 36 and 66, x drawn 15): A (813,220), B (1019,700), P (1130,450), Q (197,700); labels 30°, 80°, x°.

## Scenes
- intro: PA and PB draw, then PQ cuts the corner; x° pulses.
- question: figure left, prompt card right on L1 (the card also lists "24° at A, 62° at B", which are only in the bank figure), chips by L2.
- asked: L1 the three arcs pulse; L2 the two equal parts at P with tick arcs, "? ?".
- sol1-corner (PQ dimmed until L6): L1 dashed helper through P, to the left; L2 the corner splits; L3 green Z, 24; L4 purple Z, 62; L5 `24 + 62 = 86`; L6 PQ back, `43` on both halves.
- sol1-triangle: triangle PQB shaded; L1 43 at P; L2 `180 − 62` at B, inside; L3 `118°`; L4 "= 180" tag; L5 row `x = 180 − 118 − 43`; L6 `19°`, chip green, strong beat.
- sol2: L1 back to the helper line; L2 a hand sweeps from PA down 24 to the helper; L3 on to PQ, 43 in all; L4 `43 − 24 = 19` in the thin wedge; L5 Z outline from the wedge to x; L6 pill.
- variant / variant-answer: L1 `30 + 80 = 110`, half `55`; L2 the wedge; L3 `55 − 30`; L4 `25°`.
- recap: L1 "whole corner first", L2 "then half"; SignOff at L3, text "Catch you soon!".

## Traps
- 24: copies A (PA and PQ slant differently). 43: stops at half of angle APB, an angle at P. 62: copies B (PB is steeper than PQ).
- 38: 62 − 24, never uses that PQ halves the corner.

## Thumb
Chip "AMC 8 Practice", hook **"And at Q?"**. Figure: main figure, 24° at A, 62° at B, equal tick arcs at P, big red x° at Q. No helper line, no 86 or 43, no 19.

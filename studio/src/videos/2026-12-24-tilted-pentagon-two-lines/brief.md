# Build brief: 2026-12-24-tilted-pentagon-two-lines

AMC 8-style, `amc_practice_amc8_geometry_template:c1-036` (Level 4). Relation: NEAR. Answer **10** (index 0). Variant answer **38**.
Title: Tilted Pentagon, Parallel Lines: x? | AMC 8 Geometry. `narration.json` (46 lines) and `verify.py` are the contract.

Prompt (verbatim): \(ABCDE\) is a regular pentagon. Line \(m\) passes through \(A\), line \(n\) passes through \(D\), and \(m \parallel n\). What is the value of \(x\)?
Choices, in order: \(10\), \(18\), \(26\), \(36\), \(46\).

## Global rules
- Line numbers are 1-based inside each scene. Coordinates: 1920x1080 stage px, y down, drawn OFF scale (computed in `verify.py`); scale the figure as a group. Do not use the bank SVG: it is to scale.
- The figure's points are letters, so the choice chips show VALUES ONLY (no A-E labels); the reveal turns the right chip green by value.
- Caption overrides ("A P B" -> "APB", degrees sign) are in `captions`. Shown numbers = the spoken ones, on their line. KaTeX rows >= 56 px, other numbers >= 48 px.
- Pause cards: figure + question still visible, 5 s countdown, no helpers. Traps: one red card per wrong value, figure small at the left.
- Common pieces to reuse: figure/arc/Z-outline helpers of `2026-11-29-zigzag-bend-bisectors` (parent by topic only; new script).

## Not on screen before its line
- 108: sol1-corner L3. 46 in the figure: sol1-corner L5. Helper line at E: sol1-chase L1. 62: sol1-chase L3. 10: sol1-chase L7 (the 170 at L6).
- 72, 98: sol2 L2, L4. Variant 120, 60: variant-answer L1, L2; 38: L5.

## Figures
- Main (regular, drawn tilt 16, x drawn 20, labels 26° and x°): A (511,226), B (805,310), C (816,615), D (528,720), E (340,479). m: y 226 through A; n: y 720 through D; x 160 to 1100.
- 26° at A between m (right) and AB. x° at D between n (right) and DC.
- Variant hexagon (drawn tilt 34, x drawn 26): A (618,211), B (834,356), C (816,615), D (582,729), E (366,584), F (384,325); m y 211, n y 729; labels 22° at A, "?" at D.

## Scenes
- intro: the pentagon tilts in and touches both lines; x° pulses.
- question: figure left, prompt card right on L1 (add "AB makes 26° with m": it is only in the bank figure), chips by L2.
- asked: L1 five equal side ticks and five equal angle arcs; L2 x° at D pulses between n and DC (no 108, no "?" on the inside angles).
- sol1-corner: L1 diagonals AC, AD; L2 `3 × 180 = 540`; L3 `540 ÷ 5 = 108`; L4 the three angles at A under m; L5 `180 − 108 − 26 = 46`, left of A.
- sol1-chase: L1 dashed helper through E, to the right; L2 Z outline, 46 on the upper piece; L3 `108 − 46 = 62`; L4 second Z, 62 at D between n (left) and DE; L5 row `62 + 108 + x = 180`; L6 `62 + 108 = 170`; L7 `x = 10°`, chip green, strong beat.
- sol2: a dot walks A, B, C, D with an arrow; L2 `180 − 108 = 72` at a dashed stub; L3 26; L4 98, 170 on a turning dial (clockwise from the right); L5 180 = straight left, gap 10; L6 pill.
- variant-answer: L1 four triangles, `720 ÷ 6 = 120`; L2 `60`; L3 dial 22, 82, 142; L4 `180 − 142`; L5 `38°`.
- recap: L1-L2 dial and polygon; SignOff at L3, text "Go tilt some shapes!".

## Traps
- 26: copies the angle at A. 46: the angle left of A, wrong corner. 36: 180 − 2 × 72, forgets the 26 tilt.
- 18: 108 − 90, mixes in a right angle (the angles at A, D and E are 26, 108, 46, 62 and x, never 90).

## Thumb
Chip "AMC 8 Practice", hook **"26° Here. There?"**. Figure: the tilted pentagon between m and n, 26° at A, red x° at D. No 108, 72, helper line or 10.

# Build brief: 2026-12-24-two-points-on-hypotenuse

AMC 8-style, `amc_practice_amc8_mixed_template:c1-627` (Level 4). Relation: NEAR. Answer **45** (index 3). Variant answer **35**.
Title: AD = AC and BE = BC: Find x | AMC 8 Right Triangles. `narration.json` (44 lines) and `verify.py` are the contract.

Prompt (verbatim): In triangle \(ABC\), \(\angle C = 90^\circ\) and \(\angle A = 40^\circ\). Points \(D\) and \(E\) are on \(AB\) with \(AD = AC\) and \(BE = BC\). What is the value of \(x\)?
Choices, in order: \(20\), \(25\), \(40\), \(45\), \(50\).

## Global rules
- Line numbers are 1-based inside each scene. Coordinates: 1920x1080 stage px, y down, drawn OFF scale (computed in `verify.py`); scale the figure as a group. Do not use the bank SVG: it is to scale.
- The figure's points are letters, so the choice chips show VALUES ONLY (no A-E labels); the reveal turns the right chip green by value.
- Caption overrides ("A P B" -> "APB", degrees sign) are in `captions`. Shown numbers = the spoken ones, on their line. KaTeX rows >= 56 px, other numbers >= 48 px.
- Pause cards: figure + question still visible, 5 s countdown, no helpers. Traps: one red card per wrong value, figure small at the left.
- Common pieces to reuse: figure/arc/Z-outline helpers of `2026-11-29-zigzag-bend-bisectors` (parent by topic only; new script).

## Not on screen before its line
- 50 as angle B: sol1-two L5 (before that only the chip). 70: sol1-two L4. 65: sol1-two L7. 135: sol1-overlap L3. 45: sol1-overlap L5.
- "x is always 45" / the surprise: only in its scene. Variant 40, 75, 70: variant-answer L1-L3; 145: L4; 35: L5.

## Figures
- Main: A (980,700), B (300,275), C (300,700), D (477,386), E (694,522); segments CD, CE; right-angle square at C; 40° at A; x° at C between CD and CE. x is drawn about 36.
- D and E are placed by eye: a right triangle drawn to scale would always show a true 45. Never compute them from AD = AC on screen. Add "not drawn to scale".
- Ticks: one tick on AD and AC, two ticks on BE and BC (AD contains DE, BE contains DE: draw the ticks on offset braces beside AB, one brace per side of AB).
- Variant (drawn C 125, A 22, x drawn 27.5): A (1080,380), B (280,380), C (587,579), D (548,380), E (646,380); labels 110° at C, 30° at A.

## Scenes
- intro: triangle, then CD and CE draw from C; x° pulses.
- question: figure left, prompt card right on L1, chips by L2; L3 the two pairs of equal sides glow.
- asked: L1 ticks pulse; L2 x°, tag "not to scale".
- sol1-two: triangle ACD green, L2 equal arcs at C and D, L3 `180 − 40 = 140`, L4 `70`; L5 B = `50`; triangle BCE purple, L6 `180 − 50 = 130`, L7 `65`.
- sol1-overlap: zoom on C; L1 green and purple fans overlap; L2 the overlap = x; L3 `70 + 65 = 135`, corner `90`; L4 `135 − 90`; L5 `45°`, chip green, strong beat.
- sol2: triangle CDE shaded; 70 at D, 65 at E, `x = 180 − 70 − 65 = 45`.
- surprise: L1 schematic: A slides, the angles at D and E change, x keeps its label 45°; L2 triangle ACD glows, `(180 − A) ÷ 2` at D; L3 `90 − ½A`, `90 − ½B`; L4 `A + B = 90`, gap `½ of 90 = 45`.
- variant-answer: L1 `40` at B; L2 `75`; L3 `70`; L4 `75 + 70 = 145`, `145 − 110`; L5 `35°`.
- recap: L1 ticks and equal arcs, L2 the overlap picture; SignOff at L3, text "Catch you next time!".

## Traps
- 40: reads angle A as x. 50: reads angle B as x. 20: 90 − 70 = angle BCD. 25: 90 − 65 = angle ACE (20 + 45 + 25 = 90).

## Thumb
Chip "AMC 8 Practice", hook **"How Wide Is x?"**. Figure: the main triangle with tick marks, 40° at A, red x° at C. No 45, 70, 65, no shaded overlap.

# Build brief: 2026-12-28-corner-45-square-side-six

Question `amc_practice_amc10_geometry_template:c5-061` (AMC 10, level 4). Answer **C = 5** (index 2). Variant (side 15, BE = 10) answer **13**.
Parent: `2026-12-22-forty-five-in-square` (same figure at double scale: side 12, BE = 4, asks for the AREA). App only, no mp4.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "Square \(ABCD\) has side length \(6\). Point \(E\) is on \(\overline{BC}\) with \(BE=2\), and point \(F\) is on \(\overline{CD}\) so that \(\angle EAF=45^\circ\). What is \(EF\)?"
Choices: A \(4\), B \(2\sqrt5\), C \(5\), D \(4\sqrt2\), E \(6\).

## What differs from the parent
- 1 unit = **104 px** (not 52), so A, B, C, D, E, F, G keep the parent's pixels, but **P, Q and the grid move**. Grid is 7x7 dots, not 13x13.
- Labels: 6 under AB (not 12), 2 beside BE (not 4), DG = 2, EC = 4, FC = 3. AE is 2 small steps (not 4), AF is 3 steps of "1 right, 2 up" (not 6).
- The goal is the length EF: highlight segment EF with "?", never shade triangle AEF as the goal. No area anywhere: parent scenes `sol1-area` and `sol2-area`,
  the row `72 - 2x` and all its choice numbers are gone. New scenes: `sol1-length`, `sol2-end`. Traps and variant are new.

## Figure (screen px, y down; origin A, x right, y up, 104 px per unit)
A (320,780), B (944,780), C (944,156), D (320,156), E (944,572), F (632,156). G (112,156), P (632,676), Q (528,364).
P is the midpoint of AE; F is the midpoint of CD (to scale, as in the bank figure; no label says so before the reveal). AF passes (424,572), (528,364), (632,156).
AE, AF green `#0cc281`; EF dark, thicker; 45° arc at A (radius ~90). Labels >= 48 px, outside the square. Right panel x 1020-1880.
Triangle AEF has angles 45° (A), ~72° (E), ~63° (F): never a right-angle mark at E or F. Right angles only at the square's corners and at P in triangle APQ.

## Not on screen too early
- DF = 3, FC = 3: not before sol1-angle L4. EF = 5, tick on C: not before sol1-length L3 (L2 stops at `= 25`).
- P, Q, grid: not before sol1-grid. G and the spun triangle: not before sol2-spin L0/L1. Solution 2 starts from a clean figure: DF is `x`, no 3 and no 5 on it until sol2-pyth L5 / sol2-end L0.
- F never slides: it STEPS between spots, no moving readout of EF or the angle.
- Variant: DF = 3 not before variant-answer L2, 13 not before L3.

## Scenes
- **intro**: full figure from frame 0 (6, 2, 45°). L0 a ghost copy of the "2" moves from BE to the top side: red dashed F' (528,156), dashed AF', "DF' = 2". L1 the arc EAF' flashes red, "not 45°"; ghost fades. No choice value shown.
- **question**: card up at once. L0 square glows, 6. L1 E and BE = 2. L2 F and the 45° arc. L3 EF glows with "?". L4 name line. L5-L6 choices pop as read.
- **asked**: L0 pin on E, "?" tag at F, arc pulses. L1 goal chip "find F -> length of EF".
- **sol1-grid**: L0 dots every unit in the square. L1 AE as 2 equal steps "3 right, 1 up", chip `(6, 2) = 2 x (3, 1)`. L2 only the step A->P, P labelled. L3 the step's 3-1 right triangle turns a quarter turn left into "1 left, 3 up". L4 arrow P->Q, chip "Q: 2 right, 4 up".
- **sol1-angle**: L0 triangle APQ purple, ticks on AP and PQ, right-angle box at P. L1 45° at A and at Q. L2 ray AQ extends and lands on F. L3 steps "1 right, 2 up" x3 along AF, `6 / 2 = 3`. L4 brackets DF = 3, FC = 3 (`6 - 3`).
- **sol1-length**: L0 triangle ECF shaded, right-angle box at C. L1 `EC = 6 - 2 = 4`, `FC = 3` on the legs. L2 `3^2 + 4^2 = 9 + 16 = 25`. L3 `25 = 5^2`, `EF = 5`, choice C green, chime at end.
- **sol2-spin**: L0 triangle ABE amber, turns 90° counter-clockwise about A. L1 lands as ADG; right angles at D on both sides (B's and D's), so G, D, C are in one line (dashed extension), DG = 2. L2 three arcs at A: BAE amber, EAF 45° green, FAD blue; `90° - 45° = 45°` shared. L3 arc DAG amber = BAE; DAG + DAF = 45°. L4 triangles AEF, AGF outlined, ticks AE = AG, AF bold "shared", two 45° arcs. L5 DF = x, GF = 2 + x, EF = 2 + x.
- **sol2-pyth**: L0 ECF shaded. L1 labels 4, 6 - x, 2 + x. L2 `4^2 + (6-x)^2 = (2+x)^2`. L3 `16 + 36 - 12x + x^2 = 4 + 4x + x^2`, both x^2 struck. L4 `52 - 12x = 4 + 4x`. L5 `16x = 48`, `x = 3`.
- **sol2-end**: L0 `EF = 2 + 3 = 5`, tick "same answer", chime at end. L1 tip card "45° in a square's corner? Spin a triangle."
- **traps**: figure left, card right. L0 true figure with F and 45°. L1-L2 F steps to (528,156): legs 4 and 4, `sqrt(16+16) = 4sqrt2`, angle ~53° red. L3-L4 F at (736,156): DF = 4 = EC, legs 4 and 2, `sqrt(16+4) = 2sqrt5`, angle ~38° red. L5 F at C: EF = EC = 4, diagonal AC, green arc CAB = 45°, red arc EAC ~27°. L6 F at (479,156): EF = 6 beside the side 6, angle ~57° red.
- **variant**: 41.6 px per unit, same outer square. E (944,364), F (444.8,156), labels 15 and 10, 45°; question card right. No label on DF.
- **variant-answer**: L0 `(15, 10) = 5 x (3, 2)`, small step ends at (444.8,696.8). L1 `(3, 2) -> (-2, 3)`, lands on (361.6,572), "1 right, 5 up". L2 `15 / 5 = 3`, DF = 3. L3 spin sketch (G 10 past D is off the stage: show it as the row `EF = BE + DF = 10 + 3 = 13`), badge 13, chime at end. L4 corner legs `15 - 10 = 5`, `15 - 3 = 12`; `25 + 144 = 169 = 13^2`.
- **recap**: L0 mini figure, quarter-turn arrow. L1 `EF = BE + DF` and triangle ECF "Pythagoras". L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
D 4√2: DF = 2 copied from BE · B 2√5: DF = 4 copied from EC · A 4: F at C, 45° measured from AB · E 6: guessing the side (needs DF = 6 - 2√5, about 1.53).

## Thumb
Chip "AMC 10 Practice", hook **"Find the Slanted Side"** ("Side" red). Figure: the square with 6, 2, 45°, green AE and AF, bold EF with a red "?". No grid, no G, no 3, no 5.

# Build brief: 2026-12-28-fourth-circle-radii-6-4-2

Question `amc_practice_amc10_geometry_template:c1-529` (AMC 10, level 4). Answer **12/7 = choice C** (index 2). Variant (radii 3 and 3 inside 6): **2**.
Parent: `2026-11-30-arbelos-tangent-circle`. `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, fractions as `\dfrac`, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the
question card visible, chime at the END of each reveal line.

Prompt (verbatim): "A circle of radius \(6\) contains circles of radii \(4\) and \(2\). The two small circles are externally tangent to each other, and each is internally tangent to the big circle. A fourth circle is externally tangent to both small circles and internally tangent to the big circle. What is its radius?"
Choices: A \(\frac{4}{3}\), B \(\frac{3}{2}\), C \(\frac{12}{7}\), D \(2\), E \(\frac{12}{5}\).

## What differs from the parent (check for leftovers)
- FULL circles, not semicircles. No points A, B, C, no `AC = 4`, `CB = 8`, no segment AB.
- The radius-4 circle is on the LEFT and the radius-2 circle on the RIGHT (mirror image of the parent).
- Zero is at the BIG center, not at the left end: centers -2 (r 4), 4 (r 2), 0 (r 6). The equations are x = 6 - 2r and x = 5r - 6 (parent: 2r and 12 - 5r).
- Fourth center (18/7, 24/7), not (24/7, 24/7). Choices D (2) and E (12/5), their traps and the test table are new. The variant is new.
- Same as parent: the bends, the r = 12/7 arithmetic in sol2, the sol1-touch insets.

## Figure (maths coords, y up; screen = (440 + 56u, 480 - 56v)), equations panel x 900-1880
| circle | center | screen | r px | colour |
|---|---|---|---|---|
| big, 6 | (0, 0) | (440, 480) | 336 (y 144-816, x 104-776) | dark `#333` |
| radius 4 | (-2, 0) | (328, 480) | 224 | purple `#7b61ff` |
| radius 2 | (4, 0) | (664, 480) | 112 | green `#0cc281` |
| fourth | (18/7, 24/7) | (584, 288) | 96 | orange, 15% fill |

Small circles meet at (2, 0) -> (552, 480). Tangency dots of the fourth circle: with radius 4 (507.2, 345.6), with radius 2 (620.9, 376.6), with big (641.6, 211.2).
Use the same layout in every scene. Radii labels 4 and 2 inside their circles; the 6 on a radius drawn from the big center down to the right, as in the bank figure.
Not misleading: the fourth center is to the RIGHT of the line x = 2, not on it, and not above the green center. The fourth circle is slightly smaller than the
green one (96 vs 112 px): keep it to scale and don't compare the two before traps L3. A mirror circle below has the same radius; don't draw it.

## Not on screen too early
- 12/7 only in the choice row before sol1-solve L1, and no tick or colour on C before the end of that line. No bends before sol2 L2.
- The centers line and the numbers -2, 4 not before asked L1 / sol1-setup L2. Never a decimal for r.
- 2 as the variant's radius not before variant-answer L2; the 3-4-5 triangle not before L4.

## Scenes
- **intro**: L0 big, purple and green circles from frame 0; the orange circle slides into place on "one more". L1 it pulses, `?` inside.
- **question**: L0 figure stays, prompt card on the right. L1 radii `6`, `4`, `2`. L2 dots where the small circles touch each other (2, 0) and the big one (-6, 0), (6, 0).
  L3 the fourth circle with its three dots, two tagged "outside", one "inside". L4 choices A, B. L5 choices C, D, E (all equal styling).
- **asked**: L0 brace `8` under purple, `4` under green, `8 + 4 = 12` against the big diameter. L1 the horizontal diameter with three center dots.
- **try1**: PauseCard, figure, prompt and choices visible.
- **sol1-setup**: L0 number line on the diameter, `0` at the big center. L1 ticks `-6`, `6`, `2`. L2 center dots `-2` (from `2 - 4`) and `4` (from `6 - 2`). L3 fourth center `(x, y)` and radius `r`.
- **sol1-touch**: L0 two touching circles, centers and touching point on one line. L1 outside: `R_1 + R_2`. L2 inside: `R - r`.
  L3 main figure: segments from (584, 288) to (664, 480) `2 + r`, to (328, 480) `4 + r`, to (440, 480) `6 - r`, each in its partner's colour.
- **sol1-eq**: L0 right triangle under the green segment: corner (584, 480), legs `4 - x` and `y`, hypotenuse `2 + r`; small note `(4 - x)^2 = (x - 4)^2`.
  L1 row 1 `(x-4)^2 + y^2 = (2+r)^2`. L2 rows 2 `(x+2)^2 + y^2 = (4+r)^2` and 3 `x^2 + y^2 = (6-r)^2`. L3 the squares glow.
- **sol1-subtract** (strike EVERY cancelled term): L0 `y^2` struck in rows 1 and 3.
  L1 `(x^2-8x+16) - x^2 = (4+4r+r^2) - (36-12r+r^2)`. L2 `16 - 8x = 16r - 32`. L3 `8x = 48 - 16r`, green box `x = 6 - 2r`.
  L4 `(x^2+4x+4) - x^2 = (16+8r+r^2) - (36-12r+r^2)`, then `4x + 4 = 20r - 20`. L5 `4x = 20r - 24`, purple box `x = 5r - 6`.
- **sol1-solve**: L0 the boxes join: `5r - 6 = 6 - 2r`. L1 `+2r` and `+6` on both sides, `7r = 12`, `r = \dfrac{12}{7}`, choice C lights up (strong beat, chime).
  L2 `x = 6 - \dfrac{24}{7} = \dfrac{18}{7}`; `y^2 = \left(\dfrac{30}{7}\right)^2 - \left(\dfrac{18}{7}\right)^2 = \dfrac{576}{49}`, `y = \dfrac{24}{7}`.
- **sol2**: L0 title card on the panel. L1 all six touching dots pulse (three between the given circles, three on the fourth). L2 `bend = 1 / radius`, "outside circle: minus".
  L3 `\dfrac12` on green, `\dfrac14` on purple, `-\dfrac16` on big. L4 `k_4 = k_1 + k_2 + k_3 \pm 2\sqrt{k_1k_2 + k_2k_3 + k_3k_1}`.
  L5 `\dfrac{6}{12} + \dfrac{3}{12} - \dfrac{2}{12} = \dfrac{7}{12}`. L6 `\dfrac18 - \dfrac{1}{24} - \dfrac{1}{12} = \dfrac{3-1-2}{24} = 0`.
  L7 `k_4 = \dfrac{7}{12}`, `r = \dfrac{12}{7}`. L8 tip pill "Every circle touches every other? Use bends".
- **traps** (red cards, figure on the left): L0 A `\dfrac{2 \cdot 4}{2 + 4} = \dfrac43`. L1 fourth circle fades; dashed upright line x = 552 from y 480 to 163.2 and a red circle, center (626.7, 297.1),
  r 74.7: it touches the line, green and big, with a visible gap to purple. L2 B `\dfrac{4 + 2}{2} = 3`, `3 \div 2 = \dfrac32`. L3 D: red circle off, orange back beside green, `\dfrac{12}{7} < \dfrac{14}{7} = 2`.
  L4 E `5r - 6 = 6` with the lost `- 2r` in red, `r = \dfrac{12}{5}`.
  L5 table `5r - 6` | `6 - 2r`: 4/3: 2/3, 10/3 · 3/2: 3/2, 3 · 12/7: 18/7, 18/7 (green) · 2: 4, 2 · 12/5: 6, 6/5.
- **variant**, **try2**: big circle as before; small circles centers (272, 480) and (608, 480), r 168, labels `3`, `3`, `6`; new circle center (440, 256), r 112, label `?`. No choices.
- **variant-answer**: L0 bends `\dfrac13`, `\dfrac13`, `-\dfrac16`. L1 `\dfrac19 - \dfrac1{18} - \dfrac1{18} = 0`. L2 `\dfrac46 - \dfrac16 = \dfrac36 = \dfrac12`, answer `r = 2` (chime).
  L3 dashed upright line from (440, 480) to (440, 256), mirror hint left/right. L4 triangle (440, 480), (608, 480), (440, 256) with sides `3`, `6 - 2 = 4`, `3 + 2 = 5`.
- **recap**: L0 `(1) - (3)` with struck squares -> `x = 6 - 2r`. L1 small four-circle picture with its bends. L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 4/3: product over sum of the small radii · B 3/2: half their average · D 2: the smaller given radius · E 12/5: `5r - 6 = 6`, the `- 2r` lost.

## Thumb
Chip "AMC 10 Practice", hook **"Squeeze One In?"** ("In?" red). Figure: the four circles, big, with `6`, `4`, `2` and a `?` in the orange one. No centers, no segments, no bends, no choices.
Title pairs: (1) "Radii 6, 4, 2: Fourth Tangent Circle?" / "Squeeze One In?" (chosen: numbers plus the search words "tangent circle"); (2) "Can You Squeeze In a Fourth Circle?" / "How Big?";
(3) "4 Circles, All Touching: How Big Is the Last?" / "Fill the Gap"; (4) "The Fourth Circle Puzzle" / "6, 4, 2, ?"; (5) "How Big Is the Circle in the Gap?" / "All Four Touch".

## As built (differences from the plan above)
- Question card sits at x 1000-1880 (48 px), choices under it at y 708; tags "outside"/"inside" are pills on leader lines (left pill inside the purple circle, two on the right of the big circle).
- asked: dark bar on the diameter = 12, purple/green bars = 8 and 4; three center dots at L1. try1/try2 show a short prompt ("What is the radius of the fourth circle?"), choices and the countdown (as in the parent).
- sol1-setup: number-line labels sit outside the circles (-6 at x 72, 6 at x 832, 2 below at y 612). sol1-touch L3: the three distances are colour-coded in the right panel only. sol1-eq L0: legs `4-x` and `y` on the figure, hypotenuse `2+r` in the panel.
- sol1-solve: an in-between row `5r+2r=6+6` (grey) before `7r=12`.
- traps: one trap card at a time (A+note, B, D, E), then a table with one column per choice (rows `5r-6`, `6-2r`, mark). Trap A's red circle and dashed line x = 2 as in the plan.
- variant-answer: the bend rows fade at L3, the `r = 2` chip stays to the end (chime at the end of L2).
- All reveals are keyed to words.json (`wf`, throws if a phrase is missing).

## Changed in review
- intro L0 is shorter ("Squeeze in one more circle that touches all three!", 7.0 s), so card + choices are up by frame 240. `asked` keeps the question card and choices; `8 + 4 = 12` sits under the circles.
- Bend `-1/6` sits in the empty bottom part of the big circle (it hid circle edges before). Leg labels of the Pythagoras triangle have no background.
- New grey helper rows: `x-(-2)=x+2` (sol1-eq L2) and `6-r=42/7-12/7=30/7` (sol1-solve L2). variant-answer L4 labels the sides 3, 4, 5.

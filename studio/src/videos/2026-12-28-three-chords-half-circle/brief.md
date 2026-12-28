# Build brief: 2026-12-28-three-chords-half-circle

Question `amc_practice_amc10_geometry_template:c5-124` (AMC 10, level 5). Answer **B = 8** (index 1). Variant (6, 6, 14) answer **18**.
Parent: `2026-11-30-two-two-seven-diameter` (same scenes). `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card
visible, chime at the END of each reveal line.

Prompt (verbatim): "Quadrilateral \(ABCD\) has its corners on a circle, and \(\overline{AB}\) is a diameter of the circle. Also \(BC=CD=2\) and \(DA=7\). The figure is not drawn to scale. What is \(AB\)?"
Choices: A \(4\), B \(8\), C \(\sqrt{65}\), D \(9\), E \(11\).

## What differs from the parent
- **Letters moved.** The parent's A, B, C, D are B, C, D, A here. Diameter AB (not AD), equal chords BC and CD, 7 on DA. The parent's
  triangle ACD is ABD here; right angles at **D** (in ABD) and **C** (in ABC); M is the midpoint of **BD**; the radius through M is **OC**.
- **Figure mirrored and not to scale**: A left, B right, the two 2s on the RIGHT. Don't copy the parent's coordinates.
- Choices A (4, the radius) and C (root 65) are new; the parent's root 53 and 2 root 21 don't exist here. 9 is choice D, not C.
- New intro, new variant (parent: 3, 3, 17), new sign-off.

## Figure: the bank SVG x 2.8, centre (520, 470), circle r = 336 px (checked in verify.py)
Screen px (y down): A(184, 470) B(856, 470) C(712.6, 194.8) D(405.2, 154.2) O(520, 470) M(630.6, 312.1).
- Not to scale (7 looks about 1.2 times 2), as the prompt says: keep a small tag "not to scale" by the figure in every scene. It is still a
  valid such quadrilateral, so everything drawn is exactly true in it: BC = CD, right angles at D and C, O-M-C on one line and
  perpendicular to BD, OM parallel to DA and half of it. No zoom needed: CM is about 143 px.
- Never write a measured length or let a segment's drawn size stand for a number.
- Square marks only at D (angle ADB), C (angle ACB) and M. The angle between the two diagonals, and angles at A and B, get none.
- Side labels outside the circle: "2" on BC (right), "2" on CD (top), "7" on DA (left). Equation panel x >= 960.

## Not on screen too early
- 8 (outside the choice list) and "AB = 8" not before the end of sol1-solve L4. `r = 4` not before sol1-solve L3.
- O, M, BD, AC not before their lines (they are the key insight), so not in intro, question, asked or try1.
- 18 and `r = 9` not before variant-sol L4 (L3 shows the factors only).

## Scenes
- **intro**: figure from frame 0. L0 the path B to C to D to A draws itself, labels 2, 2, 7 popping. L1 AB pulses with "?".
- **question**: full card (prompt, figure, 5 choices) by ~8 s. L0 trace the four corners. L1 highlight AB. L2 labels 2, 2, 7, then "AB = ?". L3 shared name clip.
- **asked**: L0 the "not to scale" tag pulses, a small ruler crossed out. L1 AB glows, goal chip "AB = ?".
- **try1**: countdown, question and figure visible.
- **sol1-thales**: L0 a point P steps along the upper arc with PA and PB drawn, never on A or B. L1 square mark at P on each step, "90°".
  L2 P settles on D: draw BD, square mark at D, shade triangle ABD.
- **sol1-center**: L0 dot O, radius "r" from O to B. L1 tick marks on CB and CD ("2" each), then on "O is" draw OB and OD, each "r".
  L2 dashed line through O and C, a little past C. L3 dot M on BD, square mark, equal ticks on BM and MD.
- **sol1-midline**: L0 highlight O on AB and M on BD. L1 OM purple, DA green, parallel arrows. L2 row `OM = \dfrac12 DA = \dfrac72`.
- **sol1-pyth**: L0 OC highlighted, "r". L1 CM highlighted, `CM = r - \dfrac72`. L2 shade BMO (right angle at M, hypotenuse OB = r),
  `BM^2 = r^2 - \left(\dfrac72\right)^2 = r^2 - \dfrac{49}{4}`. L3 shade BMC (hypotenuse BC = 2), `BM^2 + CM^2 = 2^2 = 4`.
- **sol1-solve**: L0 `\left(r^2-\dfrac{49}{4}\right) + \left(r^2 - 7r + \dfrac{49}{4}\right) = 4`, both 49/4 struck. L1 `2r^2 - 7r - 4 = 0`.
  L2 `(2r+1)(r-4) = 0`. L3 `r = -\dfrac12` crossed out, `r = 4` with the tag "radius". L4 `AB = 2r = 8`, green chip "B  8" at the line's end.
- **sol2-ptolemy**: L0 title chip. L1 `AC \cdot BD = AB \cdot CD + BC \cdot DA`, both diagonals purple, opposite pairs colour-matched
  (AB with CD, BC with DA). L2 "AB = d", square marks at C (angle ACB) and D (angle ADB); angle BCD is not a right angle. L3 shade ABD, `BD = \sqrt{d^2-49}`. L4 shade ABC, `AC = \sqrt{d^2-4}`.
  L5 `\sqrt{d^2-4}\,\sqrt{d^2-49} = 2\cdot7 + 2\cdot d`.
- **sol2-solve**: L0 `(d^2-49)(d^2-4) = (14+2d)^2 = 4(d+7)^2`, then `(d-7)(d+7)(d^2-4)` with (d+7) highlighted on both sides.
  L1 `(d-7)(d^2-4) = 4(d+7)`. L2 `d^3-7d^2-4d+28 = 4d+28` (strike both 28s), `d^3-7d^2-8d = 0`, `d^2-7d-8 = 0`.
  L3 `(d-8)(d+1) = 0`, `d = 8`. L4 `\sqrt{15}\cdot\sqrt{60} = 30` and `14 + 16 = 30`, tick. L5 small card "four corners on a circle -> Ptolemy".
- **traps**: one red card per choice, figure on the left.
  - L0 A: O to B glows, `r = 4`, then `2 \times 4`.
  - L1 C: side sketch (not on the figure) of B, C, D on one straight line, a right triangle with legs 4 and 7, `\sqrt{7^2+4^2} = \sqrt{65}`. L2 back on the figure: bend at C glows, `BD < 4`.
  - L3 D: `7 + 2 = 9`. L4 `\sqrt{77}\cdot\sqrt{32} \approx 50`, `14 + 18 = 32`, cross.
  - L5 E: `2 + 2 + 7 = 11`, bent path red, then AB green, `AB < 11`.
- **variant**: a new figure to scale for 6, 6, 14, not the first one relabelled. Maths coords (y up), r = 9: A(-9, 0) B(9, 0) C(7, 5.657) D(1.889, 8.800);
  about 37 px per unit. L0 labels 6, 6, 14. L1 "AB = ?". No "not to scale" tag here.
- **try2**: countdown, variant figure visible.
- **variant-sol**: draw BD, O and M(5.444, 4.400). L0 `OM = 7`, `CM = r - 7`. L1 `(r^2 - 49) + (r-7)^2 = 6^2 = 36`. L2 `2r^2 - 14r = 36`.
  L3 `r^2 - 7r - 18 = 0`, `(r-9)(r+2) = 0`. L4 `r = 9` (the -2 crossed out), `AB = 18`, green chip at the line's end.
- **recap**: L0-L2 three rule cards (right angle on a diameter; OC cuts BD in half at a right angle; "midpoints -> half, then Pythagoras").
  L3 `<SignOff start={at(scene, 3, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
A 4: the radius · C root 65: BD taken as 2 + 2 = 4 · D 9: 7 + 2 · E 11: the whole path 2 + 2 + 7.

## Thumb
Chip "AMC 10 Practice", hook **"Guess the Diameter"** ("Diameter" red). Figure: circle and ABCD, labels 2, 2, 7, AB purple with a big "?".
No O, M, diagonals, answer or choices.

## As built (differences from the plan above)
- The intro shows the question card and choices from its line 1 (by frame ~215), so they are up before frame 240; the question scene keeps them.
- Pauses (try1, try2): figure shrunk at the left, countdown beside it, question card (variant card for try2) and choices on the right.
- "not to scale" tag bottom-left in every scene with the question figure; D's letter sits left of D so the chapter pill never covers it.
- Narration says "the piece from C to M" (the voice misheard "C M" as centimetres); equations still write CM.
- Right-panel rows use KaTeX 56 px, split into two rows where one would pass x 1880; trap cards sit under the choice chip.
- Recap mini figures use the same not-to-scale figure, shrunk.
- Side labels sit outside the arc (between chord and arc when there is room), never on the circle line; the pause figure is scale 0.5.
- Trap D shows AC = root 77 and BD = root 32 from d = 9, then "50 is not 32"; the sol2 check shows where root 15 and root 60 come from.

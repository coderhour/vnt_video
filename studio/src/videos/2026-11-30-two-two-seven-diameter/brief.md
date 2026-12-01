# Builder brief: 2026-11-30-two-two-seven-diameter

Question: amc_practice_amc10_geometry_template:c1-624 (AMC 10, level 5). Answer: **AD = 8 (choice B)**.
Hook pattern: trap-first ("root fifty-three"). Sign-off: "Now go try the variant again without me!"
60 narration lines. verify.py asserts the answer, every figure fact, the traps and the variant.

## Figure (true to scale; checked in verify.py, the bank SVG matches it)
Maths coords (y up), r = 4: A(-4, 0), D(4, 0), O(0, 0), B(-3.5, 1.936), C(-2.125, 3.389),
M = midpoint of AC = (-3.0625, 1.694). OM = 3.5, BM = 0.5, AM = sqrt(15)/2 ≈ 1.94.
Suggested screen mapping (85 px/unit, centre (520, 470), y down): A(180,470) B(222.5,305.4) C(339.4,181.9)
D(860,470) O(520,470) M(259.7,326.0). Circle r = 340 px, figure on the left, equation rows on a right panel (x ≥ 960).
- Not misleading: only the true right angles (at C in ACD, at B in ABD, at M between OB and AC) get square marks.
  B, M, O really are collinear. BM is tiny (0.5 → ~42 px): in sol1-pyth/sol1-solve, zoom the camera on the A-B-M-O
  corner (scale ~1.8 around (260, 360)) or redraw that wedge enlarged; never stretch it non-uniformly.
- Side labels at ≥ 48 px: "2" on AB (left, outside), "2" on BC (outside), "7" on CD (above, outside). Point labels outside the circle.

## Scenes
- **intro** (chapter "The question", ≤ 8 s): figure on screen from frame 0. Line 0: big red trap card "√53?" with a red ✗
  stamped at "It's wrong". Line 1: card fades, diameter AD pulses with a "?".
- **question**: full question card (prompt text + figure + 5 choices: √53, 8, 9, 2√21, 11) by ~8 s. Line 0 trace the four
  corners on the circle; line 1 highlight AD; line 2 pop labels 2, 2, 7 then "AD = ?" on the last clause. Line 3 "Hi, I'm Vantee." (shared clip).
- **asked**: line 0 chips "AB = 2", "BC = 2", "CD = 7"; line 1 AD glows, the two half-circles tint lightly, goal chip "AD = ?".
- **try1** (pause, hold 5): `<Countdown seconds={5}>`, question + figure still visible.
- **sol1-thales** (chapter "Solution 1: midpoints"): line 0 a free point P sweeps along the upper arc in dot-to-dot steps
  with PA, PD drawn (separate small demo or ghost on the same circle); line 1 square angle mark at P stays on every step,
  label "90°"; line 2 settle P on C: draw AC (dashed new segment), square mark at C, shade triangle ACD lightly.
- **sol1-center**: line 0 dot O at the middle of AD, label "O", radius r drawn O→D with label "r". Line 1 tick marks on
  BA and BC ("2", "2" pulse). Line 2 draw OA and OC with "r" labels (equal tick marks). Line 3 draw the dashed
  perpendicular bisector of AC through O and B (the line OB, extended a little past B). Line 4 dot M on AC, square mark
  at M, equal tick marks on AM and MC.
- **sol1-midline**: line 0 highlight midpoints O (on AD) and M (on AC) in ACD; line 1 draw OM in purple next to CD in
  green, show OM ∥ CD with arrow marks, "half as long" bracket; line 2 Tex row `OM = \tfrac{1}{2}CD = \dfrac{7}{2}`.
- **sol1-pyth** (zoomed wedge A-B-M-O): line 0 OB highlighted "= r"; line 1 BM highlighted, row `BM = r - \dfrac72`;
  line 2 shade triangle AMO, row `AM^2 = r^2 - \left(\dfrac72\right)^2 = r^2 - \dfrac{49}{4}`;
  line 3 shade triangle AMB, row `AM^2 + BM^2 = 2^2 = 4`.
- **sol1-solve**: rows (one per line, each fits before x ≈ 1880):
  line 0 `\left(r^2-\dfrac{49}{4}\right) + \left(r^2 - 7r + \dfrac{49}{4}\right) = 4` with both 49/4 struck by `\cancel`
  (both of them); line 1 `2r^2 - 7r - 4 = 0`; line 2 `(2r+1)(r-4) = 0`; line 3 `r = -\tfrac12` crossed out in red, `r = 4`;
  line 4 AD drawn as 4 + 4 with "AD = 2r = 8", green answer chip "B  8" + chime at END of the line. Confetti light.
- **sol2-ptolemy** (chapter "Solution 2: Ptolemy"): line 0 title chip "Ptolemy's theorem"; line 1 formula card
  `AC \cdot BD = AB \cdot CD + BC \cdot AD` with diagonals AC, BD drawn (purple) and opposite-side pairs colour-matched
  (AB/CD one colour, BC/AD another). Line 2 "AD = d", square marks at B and C. Line 3 shade ACD, row
  `AC = \sqrt{d^2 - 49}`; line 4 shade ABD (draw BD), row `BD = \sqrt{d^2 - 4}`; line 5 row
  `\sqrt{d^2-49}\,\sqrt{d^2-4} = 2\cdot7 + 2\cdot d`.
- **sol2-solve**: line 0 rows `(d^2-49)(d^2-4) = (14+2d)^2 = 4(d+7)^2`, then `(d-7)(d+7)(d^2-4)` with (d+7) highlighted
  on both sides; line 1 `(d-7)(d^2-4) = 4(d+7)`; line 2 show the in-between rows
  `d^3 - 7d^2 - 4d + 28 = 4d + 28` (strike both 28s) → `d^3 - 7d^2 - 8d = 0` → `d^2 - 7d - 8 = 0`;
  line 3 `(d-8)(d+1)=0 \Rightarrow d = 8`; line 4 check row `\sqrt{15}\cdot\sqrt{60} = 30` and `14 + 16 = 30` ✓;
  line 5 small two-column "which one?" card: midpoints = only Pythagoras; Ptolemy = fewer steps.
- **traps** (chapter "Common traps"), one red trap card per choice, figure stays on the left:
  - A √53 (lines 0–1): card `\sqrt{7^2 + 2^2} = \sqrt{53}`; line 1 a fake right triangle with legs 7 and 2 appears
    beside the figure, then a red ✗; highlight AB and CD on the figure to show they don't touch.
  - C 9 (lines 2–3): card `2 + 7 = 9`; line 3 Ptolemy check row `\sqrt{32}\cdot\sqrt{77} \approx 50 \ne 32`, ✗.
  - D 2√21 (line 4): card `d = 2\sqrt{21}`: `\sqrt{35}\cdot\sqrt{80} = \sqrt{2800} \approx 53` vs `14 + 4\sqrt{21} \approx 32`, ✗.
  - E 11 (lines 5–6): card `2 + 2 + 7 = 11`; line 6 the bent path A→B→C→D glows red next to the straight AD in green,
    label "AD < 11". (All sums checked in verify.py.)
- **variant** (chapter "Your turn"): same-shaped figure with labels 3, 3, 17, "AD = ?" (true shape for r = 9:
  A(-9,0) B(-8.5, 2.958) C(-7.056, 5.587) D(9,0); NOT the original picture relabelled). Never show 18 before the reveal.
- **try2** (pause, hold 5): `<Countdown seconds={5}>`.
- **variant-sol**: rows: line 0 `OM = \dfrac{17}{2},\; BM = r - \dfrac{17}{2}`; line 1
  `\left(r^2 - \dfrac{289}{4}\right) + \left(r - \dfrac{17}{2}\right)^2 = 3^2 = 9`; line 2 `2r^2 - 17r - 9 = 0`;
  line 3 `(2r+1)(r-9) = 0`; line 4 `r = 9,\ AD = 18` green answer chip + chime at line end.
- **recap** (chapter "Recap"): three rule cards appear on lines 0–2 (right angle in a semicircle with a mini figure;
  equal chords → OB ⊥ AC through the midpoint; "midpoints → half; then Pythagoras"). Line 3:
  `<SignOff start={at(scene, 3, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Think It's √53?"** with "√53" in red. Figure: the circle + ABCD big on the
right, labels 2, 2, 7 bold, AD in purple with a big "?" over it. No answer, no choices.
Title (meta.json): "2, 2, 7 Around a Circle: Find the Diameter | AMC 10 Geometry" (thumb shares no key word with it).

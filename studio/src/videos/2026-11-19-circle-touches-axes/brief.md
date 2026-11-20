# Build brief: 2026-11-19-circle-touches-axes

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-444` (difficulty 5). Answer **17, choice D**
(correct_index 3). Never show or say 17 as a result (or draw the big circle to scale / show a centre label "(17, 17)") before
sol1-solve L6. Never show or say the variant's answer 13 before variant-answer L4.
`narration.json` (50 lines, ~760 words, ~6:30) and `verify.py` are the contract: don't change maths or meaning (reword only for
TTS, and list every reworded line). `caption_digits` is on and every maths line has a caption override in `narration.json`
`captions` (², −, (2, 9)); if you reword a line that has a `captions` key, move the key with it.
Lines most likely to need TTS rewording: "the point two, nine" (may come out "two-nine" / "twenty-nine"; fallback "the point
two comma nine"), "r, r" (fallback "the point r comma r"), "r squared, minus four r" (single letter "r" heard as "are"; if so,
the orchestrator may need a normalizer pair, report it rather than rewording every line), "Three, four, five!".
Hook pattern: **surprise** ("Two different circles hug both axes, and both pass through the same point."). It is paid off in
sol1-solve L7, where the two real circles (centres (5, 5) and (17, 17)) are both drawn to scale through (2, 9).
Line numbers below are 1-based within each scene. Frame px 1920×1080 (y down); keep the stage above y ≈ 860.

Choices (letters fixed, chips ≥ 56 px): A `5`, B `9`, C `11`, D `17`, E `22`.

The bank question has **no figure**: build both figures below.

## Figure 1: OFF-SCALE schematic (intro, question, asked, try1, and the Thumb)
Must be off-scale so the picture can't be measured for the answer (verify.py checks: measuring the big circle against the
labelled point gives 9.4 / 23.5 / 13.4 / 21.0 units, none nearest 17). No grid, no tick marks, no numbers on the axes.
- Maths coords in "figure px" with origin at the axes' corner, y up; screen = (OX + 0.9·x, OY − 0.9·y), OX = 180, OY = 800.
- Axes: x-axis from the origin to x_s ≈ 860, y-axis up to y_s ≈ 120, arrowheads, labels "x", "y" (≥ 48 px), "O" at the corner.
- Point P at figure (72, 130) → screen (244.8, 683). Filled dot, label "(2, 9)" up-left of it (≥ 48 px, KaTeX).
- Big circle: centre (338.8, 338.8), radius 338.8 (figure px) → screen centre (484.9, 495.1), radius 304.9. Touches both axes.
- Small circle: centre (65.2, 65.2), radius 65.2 → screen centre (238.7, 741.3), radius 58.7. Touches both axes.
  (Both pass exactly through P: R = 202 ± √(2·72·130).) Big circle primary `#0cc281` stroke, small one secondary `#7b61ff`.
- intro L1: both circles draw in (small first, then big), P pulses on "same point".
- question: the question card on the right (x ≈ 920–1880); L2 highlight both axes where the circles touch (small tick dots at the
  4 tangent points); L3 P + "(2, 9)" highlight; L4 the 5 choice chips.
- asked L1: Mark "touches both positive axes" and "(2, 9)"; L2 Mark "largest possible radius".
- try1: pause card, `<Countdown seconds={5}>`, the question and Figure 1 still visible.

## Figure 2: TO SCALE coordinate plane (from sol1-solve L7 on: sol1-solve L7–L8, sol2, traps)
Scale 20 px/unit, origin screen (150, 830): screen = (150 + 20·x, 830 − 20·y). Axes to x = 36 (x_s 870) and y = 35 (y_s 130).
Light grid every 1 unit (very faint) is fine; tick labels only where said (2, 9, 5, 17), ≥ 48 px, placed off the curves.
Equation rows go on the right panel, x ≈ 960–1880, one idea per row.

- **sol1-center** and **sol1-triangle** stay on Figure 1 (OFF-SCALE, no grid), shrunk to the left half, with ONLY the big
  circle kept (fade the small one): any circle tangent to both axes through (2, 9) is already a solution, so a "generic"
  to-scale circle can't exist; the off-scale schematic is the generic picture. No numbers on the axes.
  - sol1-center L1: label the big circle's radius "r" (a radius from the centre). L2: vertical segment centre → x-axis
    labelled "r", dot at the tangent point. L3: horizontal segment centre → y-axis labelled "r"; centre label "(r, r)";
    faint dashed diagonal y = x from O. Row: `\text{center} = (r, r)`.
  - sol1-triangle L1: segment centre → P labelled "r" (P label "(2, 9)"). L2: right triangle P, corner (centre.x, P.y),
    centre; right-angle mark at the corner; light fill. L3: across leg (P → corner) labelled `r-2`, then the up leg
    (corner → centre) labelled `r-9`. L4: side note `r<9:\ 9-r`, `(9-r)^2=(r-9)^2`. L5: row `(r-2)^2+(r-9)^2=r^2`.
    (In the schematic P is below-left of the big centre, matching the r = 17 case; that's fine, it shows no numbers.)
- **sol1-solve** (rows on the right; keep the Figure 1 triangle small on the left until L7)
  - L1 row `(r-2)^2=r^2-4r+4`; L2 row `(r-9)^2=r^2-18r+81`; L3 row `2r^2-22r+85=r^2`;
    L4 row `r^2-22r+85=0` (the moved r² travels/fades); L5 chips `5\times17=85`, `5+17=22`;
    L6 row `(r-5)(r-17)=0` then `r=5` or `r=17`.
  - L7: the hook payoff: switch to Figure 2 and draw BOTH real circles to scale through P: small centre (5, 5) → screen (250, 730), radius 100 px,
    violet; big centre (17, 17) → screen (490, 490), radius 340 px, green. Labels "(5, 5)" and "(17, 17)" at the centres,
    plus each circle's triangle faintly (3-4-5 and 15-8-17 legs, unlabelled here).
  - L8: answer reveal `r=17`, choice D chip turns success green `#21c45d`, chime at line END.
- **sol2** (test the choices; a 5-row table on the right: choice | sides | sum of squares | r²)
  - L2: header row `(r-2)^2+(r-9)^2 \overset{?}{=} r^2`.
  - L3: row 17: sides `15`, `8` (from `17-2`, `17-9`). L4: `225+64=289=17^2` ✓ (green), and on the plane the big circle's
    triangle with legs labelled 15 and 8 and long side 17.
  - L5: row 22: sides `20`, `13`. L6: `400+169=569`, `22^2=484`, `569\ne484` ✗ (red, strike the WHOLE row incl. the result).
  - L7: row 5: sides `3`, `4` (`5-2`, `9-5`), `9+16=25=5^2` ✓; the small circle's triangle 3-4-5 on the plane. "But 17 is bigger"
    → 17 row highlighted.
  - L8: badge "famous right triangles: (3, 4, 5), (8, 15, 17)". (Only those two are said in this scene; nothing else.)
- **traps** (one red card per choice, Figure 2 small on the left for the checks)
  - L1: A `5` = smaller root; show the small circle, chip "real, but not the LARGEST".
  - L2: B `9` = the point's height; L3: draw centre (9, 9) circle radius 9 dashed red; P is `9-2=7` away (horizontal
    segment labelled 7), `7\ne9`.
  - L4: C `11` = `2+9`; L5: sides `9`, `2` (`11-2`, `11-9`), `81+4=85`, `11^2=121`, `85\ne121`.
  - L6: E `22` = `5+17`.
  - L7: habit card: "touches both positive axes → center (r, r)".
- **variant** L1: card with the new question, point "(1, 8)"; show Figure 1's style OFF-SCALE schematic (axes, one point
  labelled (1, 8), no circles, no grid, no ticks).
  L2: "largest possible radius?" Choices are not given; no answer chips.
- **try2**: pause card `<Countdown seconds={5}>`, variant question visible.
- **variant-answer** rows: L1 `\text{center}=(r,r)`, sides `r-1`, `r-8`; L2 `r^2-2r+1`, `r^2-16r+64`;
  L3 `r^2-18r+65=0`; L4 `5\times13=65`, `5+13=18`, `r=5` or `r=13`; L5 `r=13` (chime at end), triangle legs 12 and 5,
  long side 13, badge `(5, 12, 13)`.
- **recap** L1 card "center = (r, r)"; L2 "right triangle, long side r → solve → pick what's asked"; L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep spotting hidden triangles!" />`.

## Numbers on screen, per line (shown == said)
- intro: none (no numbers; the two circles + P without its label is fine, or with "(2, 9)").
- question L3: (2, 9), 2, 9. L4: the five choices.
- asked L1: (2, 9).
- sol1-center: r; (r, r).
- sol1-triangle: (2, 9); r; r − 2, r − 9; 9 − r, squares; (r − 2)² + (r − 9)² = r².
- sol1-solve: L1 r² − 4r + 4; L2 r² − 18r + 81; L3 2r² − 22r + 85, r²; L4 r² − 22r + 85 = 0; L5 85, 22, 5, 17;
  L6 (r − 5)(r − 17) = 0, 5, 17; L7 (5, 5), (17, 17); L8 17, D.
- sol2: L3 17, 15, 8; L4 225, 64, 289, 17²; L5 22, 20, 13; L6 400, 169, 569, 22², 484; L7 5, 3, 4, (3, 4, 5), 17.
- traps: L1 5; L2 9; L3 (9, 9), (2, 9), 9 − 2 = 7, 9; L4 11, 2 + 9; L5 9, 2, 81, 4, 85, 11², 121; L6 22, 5 + 17.
- variant: (1, 8). variant-answer: L1 (r, r), r − 1, r − 8; L2 r² − 2r + 1, r² − 16r + 64; L3 r² − 18r + 65 = 0;
  L4 5 × 13 = 65, 5 + 13 = 18, 5, 13; L5 13, 12, 5, (5, 12, 13).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice"; hook (96 px): **"Two Circles, One Point"**; figure = Figure 1 (OFF-SCALE: axes, both circles tangent to
both axes, P with label "(2, 9)", a "?" on the big circle's radius). Never 17, no choices, no centres.

## meta.json (videos/<slug>/meta.json; created 2026-11-19)
- title: `Two Circles, One Point: Find the Biggest | AMC 8 Geometry` (57 chars)
- description:
```
A circle touches both axes and passes through the point (2, 9). How big can it be?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on a circle tangent to both coordinate axes, solved with the distance formula, the Pythagorean theorem and factoring (Level 5 of 5).
We find where the center has to sit, build a right triangle to the point, and check the answer a second way by testing the choices.
Then try a new point on your own.

<chapter lines from tts.py>
```
- pinned_comment: `A circle touches both the positive x-axis and the positive y-axis, and it passes through the point (2, 9). What is the largest possible radius of the circle? A) 5  B) 9  C) 11  D) 17  E) 22. Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_geometry_template:c1-444`, posts: [].

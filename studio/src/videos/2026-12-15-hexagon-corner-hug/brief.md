# Build brief: 2026-12-15-hexagon-corner-hug

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c4-147` (difficulty 5). Answer **24√3 − 36**
(second choice, index 1, ≈ 5.57). Variant (rhombus ABCD, side 6, angle A = 120°, circle touches AB and AD, passes
through C) answer **12√3 − 18** (≈ 2.78).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). `caption_digits` is on, with `captions` overrides for every √ line. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twins (same topic, different problem): `2026-11-15-circle-through-rectangle` (circle through two rectangle corners,
touching the far side) and `2026-11-19-circle-touches-axes` (circle touching both axes through (2, 9)). Keep visuals
different: no coordinate grid, no rectangle; this video's look is the hexagon + the 30-60-90 triangle ATP.

Bank prompt (verbatim on the question card): "Regular hexagon \(ABCDEF\) has side length \(6\). A circle touches sides
\(\overline{AB}\) and \(\overline{AF}\) and passes through \(D\), the corner opposite \(A\). What is the radius of the circle?"
Choices (in this order): 4, 24√3 − 36, 6, 48 − 24√3, 8.

Hook pattern: **real-world setup** (not the assigned trap-first): the most tempting non-neighbour trap is 48 − 24√3; naming
it would leave 24√3 − 36 as the only other surd choice (a leak), and the integer traps 4 and 6 sit right next to the answer.
The hook ("Liesel's compass circle nestles in one hexagon corner…") makes no size claim, rules out no choice, names no method.

## LETTER COLLISION (most important rule)
The hexagon's corners are A–F, the choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- Choice chips show the five values **without letters** (no A–E labels anywhere).
- The reveal (sol1-solve L6) highlights the **24√3 − 36** chip by value. Traps are named by value.
- Hexagon vertex labels in the brand text color `#333333`, bold, ≥ 48 px; P and T (added points) in secondary `#7b61ff`.

## Global rules
- Never show 24√3 − 36 as a result, a ✓ on its chip, "≈ 5.57", or "r = …" with a number before sol1-solve L6.
  The lead-in L5 shows only the multiplied-out top `12√3 · 2 − 12√3 · √3` (no "36", no "24√3" yet).
- Never show the variant's answer 12√3 − 18 (or 6√3(2 − √3) multiplied out) before variant-answer L5. The variant and try2
  cards show only the rhombus question and its figure (no choices).
- Pre-pause scenes (intro, question, asked, try1): no "12", no AD drawn, no angle-bisector line, no P, no T, no 60°/30°,
  no √3/2. Only the label "6" (once, on slanted side AB).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use
  `\dfrac` (never `\tfrac`) for √3/2, 12√3/(2 + √3), 6√3/(2 + √3), 7/4, 49/16. One equation per row: never chain
  `=` across steps.
- Answer reveals (sol1-solve L6, variant-answer L5): chime at the END of the line.
- Trap rows in error red `#ef4343`; correct result in success `#21c45d`.

## Figures
### Pre-pause hexagon (OFF-scale on purpose; intro → try1)
To scale, the radius measured against a side reads 5.57 = the answer. So: keep TRUE 120° angles (slanted sides at 60° to
horizontal) but make the top and bottom sides BC, EF only 0.65 of the slanted sides (verify.py: the radius then reads
≈ 4.6 against a slanted side and ≈ 7.1 against the top side, both nearest wrong choices). The "6" label goes on slanted
side AB only (outside the hexagon, up-left of AB's midpoint). The circle is still exactly tangent to AB, AF and through D:
- A (272.5, 470), B (422.5, 210.2), C (617.5, 210.2), D (767.5, 470), E (617.5, 729.8), F (422.5, 729.8).
- Circle: center (537.8, 470), radius 229.7. Do NOT draw the center dot. Touch points (338.8, 355.1) on AB and
  (338.8, 584.9) on AF: small green `#0cc281` dots.
- The circle bulges outside the hexagon near D (crosses CD and DE): that's correct, leave it.
Hexagon stroke `#333333` 5 px, light fill `#f4f7fb`; circle stroke secondary `#7b61ff` 6 px, no fill. Labels A–F
outside each corner.

### True regular hexagon (sol1-center → traps)
Side L = 240 px (regular). Move the figure to the left half; equations on the right (x ≥ 980):
- A (320, 450), B (440, 242.2), C (680, 242.2), D (800, 450), E (680, 657.8), F (440, 657.8).
- Circle center P (577.2, 450), radius 222.8. Touch points T (384.3, 338.6) on AB, and (384.3, 561.4) on AF.
- This circle crosses the top and bottom sides BC, EF (r ≈ 5.57 > apothem 3√3 ≈ 5.20: top of circle y = 227.2, BC at
  y = 242.2) and bulges past CD, DE near D. That's correct (verify.py asserts it): don't shrink or move it.
- Diagonal AD: dashed `#7b61ff` 4 px. Triangle ATP filled pale green `rgba(12,194,129,0.15)`, right-angle mark at T.
For the morph at sol1-center L1, cross-fade or tween the off-scale hexagon/circle into these coordinates (≤ 0.8 s; the
in-between frames are not "states" the kid needs to count, but no labels during the tween).

### Variant rhombus (variant → variant-answer)
Side 300 px, 120° at A, AC horizontal: A (410, 450), B (560, 190.2), C (710, 450), D (560, 709.8). Label "6" on AB,
"120°" arc at A. Circle (drawn on `variant` L2, true scale is fine: the variant has no choices): center (570.8, 450), radius 139.2. Touch points on AB/AD at distance 80.4 px from A
(t/2 with t = 160.8).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the off-scale hexagon + circle, big, center-left. The circle draws itself (stroke-dash) starting at D, sweeping
round, ~1.5 s; the two touch dots pop as the stroke passes them; D pulses on "reaches the opposite corner". A small
"Liesel" name pill near the top-left. Numbers on screen: 6 (the side label).

### question, 4 lines (full card + choice row on screen by ~8 s)
Figure stays left (scale ~0.85, keep it above y 860). Prompt card on the right (x 980–1880), appears on L1
("Hi, I'm Vantee.") so the whole question is on screen by ~5 s; the five choice chips (no letters) appear under the card at
the same time (by ~8 s at the latest), then each chip pulses as L4 says it.
- L2: highlight "regular hexagon ABCDEF" and "6".
- L3: highlight "touches sides AB and AF" and "passes through D"; on the figure flash sides AB, AF (green) and D.
- L4: chips pulse in order: 4, 24√3 − 36, 6, 48 − 24√3, 8.

### asked, 2 lines
Right panel "What we know".
- L1: zoom inset on the AB touch point: circle meets side at one point, not crossing (a tiny ✓ "touches", no number).
- L2: three short grey arrows from an unknown "?" center (no dot at the true spot; place the "?" chip off to the side of the
  figure, in the panel) labelled "same distance": to side AB, side AF, corner D. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-center (chapter "Solution 1: a 30-60-90 triangle"), 5 lines
Morph to the true regular hexagon (coordinates above).
- L1: radius from P-region to touch point T on AB with a right-angle mark (P itself not labelled yet). No numbers.
- L2: both radii to AB and AF in `#7b61ff`, a small "=" tick on each. No numbers.
- L3: the line halving angle A draws from A rightwards (dashed); the angle at A gets two equal-arc marks.
- L4: the dashed line reaches D: label "AD", and flash the mirror symmetry (top half flips onto bottom, 0.6 s).
- L5: the hexagon splits into its six equilateral triangles (thin lines from the center); AD lights as two sides: row
  `AD = 6 + 6 = 12`. Numbers: 6, 6, 12.

### sol1-triangle, 6 lines
- L1: P dot on AD, label "P"; segment PD labelled "r", segment AP labelled "12 − r". Numbers: 12.
- L2: segment PT drawn, T labelled, right-angle mark at T; PT labelled "r".
- L3: angle mark at A "120°" for the whole corner, then split into two "60°" halves. Numbers: 120, 60.
- L4: triangle ATP fills pale green; angle labels 60° at A, 90° at T, 30° at P; "AP" highlighted as longest side.
  Numbers: 30, 60, 90.
- L5: side card: a 30-60-90 triangle icon with the leg across from 60° marked `\dfrac{\sqrt3}{2} × longest`.
  Numbers: 60, √3/2.
- L6: row `r = \dfrac{\sqrt3}{2}(12 − r)`.

### sol1-solve, 6 lines (equation rows on the right; keep `r = \dfrac{\sqrt3}{2}(12 − r)` at the top)
- L1: `2r = 12\sqrt3 − r\sqrt3`
- L2: `r(2 + \sqrt3) = 12\sqrt3` (the `− r√3` term travels left and becomes `+ r√3`)
- L3: `r = \dfrac{12\sqrt3}{2 + \sqrt3}` ("Now divide both sides")
- L4: `r = \dfrac{12\sqrt3\,(2 − \sqrt3)}{(2 + \sqrt3)(2 − \sqrt3)}`, then two rows for the bottom:
  `(2 + \sqrt3)(2 − \sqrt3) = 4 − 3` and `4 − 3 = 1`. Numbers: 2, √3, 4, 3, 1.
- L5: row `top = 12\sqrt3 · 2 − 12\sqrt3 · \sqrt3`. Nothing else.
- L6 (reveal): row `r = 24\sqrt3 − 36` in success green, the **24√3 − 36** chip gets a ✓ (chip row small, top-right),
  chime at line end. The circle on the figure glows. Hold (scene hold 1.2 s).

### sol2 (chapter "Solution 2: squeeze the choices"), 7 lines
Figure: triangle ATP enlarged (A at left, T upper, P on the right), the five choice chips in a row along the top.
- L1: highlight leg PT and hypotenuse AP; labels "r" and "12 − r"; inequality `r < 12 − r`. Numbers: 12.
- L2: ghost a 30° version of the triangle at A (dashed grey), its opposite leg labelled "half of AP"; our 60° leg taller,
  tag "MORE than half". Numbers: 30, 60.
- L3: row `\dfrac{12 − r}{2} = r` with a chip "r = 4" beside it; then `12 − r = r` with chip "r = 6". Then a number line 3 … 7 with an open interval (4, 6) shaded green.
  Numbers: 12, 4, 6.
- L4: chips 4, 6, 8 grey out with a red strike. Row `(48 − 24\sqrt3) + (24\sqrt3 − 36) = 48 − 36`, then row `48 − 36 = 12`.
  Numbers: 4, 6, 8, 48, 36, 12.
- L5: on the number line, mark 6 as the midpoint of 0…12 ("one under 6, one over"). Row `\left(\dfrac74\right)^2 = \dfrac{49}{16}`,
  tag "just over 3". Numbers: 6, 7/4, 49/16, 3.
- L6: rows `\sqrt3 < \dfrac74`, `24\sqrt3 < 42`, `24\sqrt3 − 36 < 6`. The 24√3 − 36 chip lights green, 48 − 24√3 strikes red.
  Numbers: √3, 7/4, 24√3, 42, 36, 6.
- L7: summary tag "messy choices → squeeze" (no numbers).

### traps (chapter "Common traps"), 5 lines
One trap card per line, red header with the value, back on the true hexagon (small, left).
- L1: card **48 − 24√3**: on the figure, segment AP glows red with label "AP = 48 − 24√3", PD in green "r". Text
  "AP, not the radius".
- L2: card **4**: ghost the wrong triangle (leg = half of AP); rows `\dfrac{12 − r}{2} = r` and `r = 4`.
  Numbers: 12, 4.
- L3: side-by-side: 30° (half) vs 60° (√3/2) with our angle circled. Numbers: 30, 60, √3/2.
- L4: card **8**: row `12 − 4 = 8` with "AP" under it. Numbers: 12, 4, 8.
- L5: card **6**: ghost a radius-6 circle (one side length) centered on AD through D: its center is the hexagon's center,
  so it runs through all six corners and CUTS side AB at A and B instead of touching it: tag "too big", with the squeeze
  interval (4, 6) reminder. Numbers: 6.

### variant (chapter "Your turn: a rhombus"), 2 lines
Rhombus figure (coordinates above) with "6" and "120°"; L2 draws the circle and touch dots and pulses C. Question card on
the right with the text of both lines. No choices.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, the variant card still visible.

### variant-answer (chapter "The rhombus: the answer"), 5 lines
- L1: the rhombus splits into two equilateral triangles ABC… (diagonal BD dashed grey, then AC solid); label `AC = 6`.
  Numbers: 6.
- L2: angle at A: 120° → two 60° halves; P on AC, PT radius, rows `r = \dfrac{\sqrt3}{2}(6 − r)`. Numbers: 120, 60, √3/2, 6.
- L3: rows `2r = 6\sqrt3 − r\sqrt3` and `r(2 + \sqrt3) = 6\sqrt3`.
- L4: rows `r = \dfrac{6\sqrt3}{2 + \sqrt3}`, then `r = \dfrac{6\sqrt3\,(2 − \sqrt3)}{1}` (the bottom is 1 again). No result yet.
- L5 (reveal): `r = 12\sqrt3 − 18` in green, chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: the hexagon corner with its two touch points and the dashed halving line, tag "center on the angle's halving line".
- L2: triangle ATP with `r = \dfrac{\sqrt3}{2} · AP`.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Draw a hexagon tonight and fit a circle snugly into one of its corners. Keep tracing!" />`

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px): **"Snug Fit, Far Reach?"** (doesn't share words with the title). Figure: the
OFF-scale hexagon + violet circle (pre-pause coordinates, scaled up), AB and AF in green, D with a pulse ring, label "6"
on AB. No answer, no choices, no "12", no P.

## Title / thumb pairs (picked #1)
1. "Hexagon Side 6: How Big Is This Circle? | AMC 10 Geometry" / "Snug Fit, Far Reach?"
2. "Circle in a Hexagon Corner: Find the Radius | AMC 10 Geometry" / "Through the Far Corner?"
3. "Touch Two Sides, Reach Corner D | AMC 10 Geometry" / "How Big Is It?"
4. "Hexagon Circle Through D: Radius? | AMC 10 Geometry" / "Side 6. Radius?"
5. "One Circle, Two Sides, One Far Corner | AMC 10 Geometry" / "Hexagon Puzzle"
#1 beat #2: it leads with the problem's number and object (hexagon, side 6) and still reads alone at 40 chars; #2 is a
plainer search phrase but its thumb hook ("Far Corner") echoes another video's thumb.

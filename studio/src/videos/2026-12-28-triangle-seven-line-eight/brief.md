# Builder brief: 2026-12-28-triangle-seven-line-eight

Question `amc_practice_amc10_geometry_template:c1-625` (AMC 10, level 4). Answer **D = 16√3** (index 3). Variant answer **18**. App-only repeat.
Parent: `2026-12-24-spin-three-meets-five` (same circle, same figure to scale, same area). `narration.json` and `verify.py` are the contract; `verify.py` asserts every number and coordinate below.
Lines are 0-indexed. 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "In the figure, equilateral triangle \(ABD\) with side \(7\) is inscribed in a circle. Point \(C\) is on arc \(BD\), which does not contain \(A\), and \(AC = 8\). What is the area of quadrilateral \(ABCD\)?"
Choices: A \(\frac{49\sqrt3}{4}\), B \(14\sqrt3\), C \(15\sqrt3\), **D \(16\sqrt3\)**, E \(\frac{79\sqrt3}{4}\).

## What differs from the parent
- **Labels moved**: parent P is C here, parent C is D here. There is no P in this video. Correct chip is **D**, not C.
- Given: side 7 and AC = 8. Unknown: CB and CD. (Parent gave 3 and 5 and hid the 7 and the 8.) So 7 and 8 are on the figure from the start, 3 and 5 are not.
- AC is in the prompt's figure: draw it (thinner) from frame 0, like BD.
- Solution 1 is new: cut along AC, two heights from A. Solution 2 is the parent's spin, relabelled, with 8 already known. No "5 + 3 = 8" step.
- Traps: B and C are new; A and E are the parent's B and D. Variant: right angle again, but AC = 6 is given (parent gave 4 and 6), answer 18.

## Figure (maths coords, y up, circle center (0,0), to scale; compute from formulas, don't type rounded values)
**Main**, R = 7/√3 ≈ 4.0415:
- A (0, 4.0415), B (−3.5, −2.0207), D (3.5, −2.0207), C (−8/7, −3.8765).
- F (−4.2857, −1.4021) = foot from A on line CB, i.e. C + 4·unit(B − C). It is PAST B, outside the circle, BF = 1.
- G (2.5714, −2.3919) = foot from A on CD, i.e. C + 4·unit(D − C). It is BETWEEN C and D, GD = 1.
- C′ (6.2857, −0.9073) = C rotated +60° (counterclockwise) about A. B rotates onto D. C, D, C′ are collinear, CC′ = 8.
- H (0.8214, −5.4230) = foot from D on line BC extended past C (traps only, in an inset).
**Variant**, right angle at A, AC = 6, R = 3/cos 12° ≈ 3.0670: A (0, R), B (−R, 0), D (R, 0), C (−1.2475, −2.8019); spin +90° counterclockwise about A gives C′ (5.8689, 1.8195). C, D, C′ collinear.

Views (screen = center + scale·(x, −y)); zoom smoothly:
- *Base* (intro, question, asked, try1, sol1-*, traps): 84 px/unit, center (470, 480). Circle x 131–809, y 141–819; F at (110, 598).
- *Spin* (sol2-*): 80 px/unit, center (390, 470). C′ at (893, 543).
- *Variant* (variant, try2, variant-sol): 84 px/unit, center (360, 470). C′ at (853, 317).
Equation panel x ≈ 970–1880. If A's label would hit the chapter pill, put it to the right of A. Label 7 outside AB and outside AD; label 8 beside AC, on its right. Later labels: 3 outside CB (lower left), 5 outside CD (below). Labels >= 48 px with white halos; `\dfrac` in KaTeX.
BF and GD are only 84 px: put their "1" outside the shape with a short leader. Triangle ABF is thin on purpose (it is to scale).

Colours: circle grey; ABCD outline dark ink; triangle ABD green light fill (intro, asked, traps); triangle BCD purple light fill. In both solutions the cut is AC: triangle ABC amber, triangle ACD teal, BD fades to a faint dash. Traps #ef4343, correct #21c45d.

## Not on screen too early
- 49√3/4 is in the intro and the choices only, then not before traps L0.
- No 60° anywhere before sol1-angle L2. F and the left height not before sol1-left L0; G and the other height not before sol1-right L0/L1.
- CB = 3 not before sol1-left L4; CD = 5 not before sol1-right L5 (L1 shows "3 or 5?").
- 16√3 outside the choice chips, and the lit D chip, not before sol1-area L3.
- The word equilateral for triangle ACC′ not before sol2-area L1.
- Don't print the angles at B and D (about 98° and 82°) and never draw a right-angle mark at B or D.
- Variant: no right-angle spin label, C′ or 18 before variant-sol says them. The right-angle mark at A is on from variant L0. Don't print a length for AB, CB or CD.
- No decimals on screen. Every spoken number is on screen at that moment.

## Scenes
**intro** Base view from frame 0: whole figure, labels A B C D, 7, 8. L0: triangle ABD fills, 49√3/4 on the panel; on "one piece short" a red cross strikes it and triangle BCD pulses with "?".
**question** Full prompt card + five choice chips at once on L0. L0: ABD traces, 7. L1: arc BD below glows, C pops. L2: AC glows, 8. L3: ABCD outline traces A→B→C→D→A. L4: nothing new.
**asked** L0: 7 and 8 glow; "?" on CB and on CD. L1: ABD tints, then BCD tints; goal chip "Area of ABCD = ?".
**try1** countdown, figure, prompt and choices visible.

**sol1-plan** L0: AC draws bold, BD fades to faint; the two pieces drift ~12 px apart and come back, amber / teal. L1: 7 and 8 flash in each piece; arcs with "?" on the two angles at C.
**sol1-angle** BD comes back at full strength for this scene. L0: panel "angle = ½ of its arc", with a small inset. L1: arc AB glows; angle ADB and angle ACB marked in one colour. L2: triangle ABD flashes, 60° in both. L3: arc AD glows; angle ABD and angle ACD in a second colour, both 60°.
**sol1-left** BD faint again, triangle ACD dimmed. L0: CB extends dashed past B to F, height AF drops, right-angle mark at F. L1: triangle AFC outlined; panel inset: side-8 equilateral triangle cut in half by its height. L2: CF = 4; panel "8² − 4² = 48", AF = 4√3. L3: triangle ABF highlighted (AB = 7); panel "7² − 48". L4: "= 1", BF = 1; bracket C→F: "4 − 1 = 3"; 3 onto CB.
**sol1-right** L0: triangle ACD highlighted; 8, 7, 60°; height from A drops onto CD, 4√3. L1: foot labelled G, right-angle mark, CG = 4, GD = 1 beside a chip "CD = 3 or 5?" (keep D's side of G unmarked until L5: put the 1 on the panel only). L2: panel ghost: triangle ABC with its mirror image, equal marks at B and D, tag "what if 3?". L3: arc A–D–C glows for the angle at B, arc A–B–C for the angle at D, together a full ring "360°"; "∠B + ∠D = ½ · 360° = 180°". L4: ghost shows "90° and 90°", then a red cross; the right-angle mark at F pulses. L5: "4 + 1 = 5", 1 on GD, 5 onto CD.
**sol1-area** L0: both heights 4√3 bold, bases 3 and 5 bold. L1: "½ · 3 · 4√3 = 6√3" (amber). L2: "½ · 5 · 4√3 = 10√3" (teal). L3: "6√3 + 10√3 = 16√3", chip D lights, chime at the END. Strong beat.

**sol2-spin** Spin view, clean figure: no F, G, 3 or 5. L0: AC bold; ABC amber, ACD teal. L1: triangle ABC rotates counterclockwise about A by one shared angle 0→60°, faint ghost at its old place, small arc at A "60°". Rigid rotation (never tween the corners in straight lines). THE motion beat; it runs over L1 and the first half of L2. L2: AB and AD equal ticks as AB lands on AD. L3: the two angles at D marked: ∠ADC teal, the arrived ∠ABC amber; ghost ∠ABC at B also amber. L4: "∠B + ∠D = 180°"; a straightedge sweeps C→D→C′.
**sol2-area** L0: AC and AC′ equal ticks, both 8; 60° at A between them. L1: outline of triangle ACC′ bold, one colour, other corners 60°, 8 on all three sides. L2: "Area = (√3/4) · side²". L3: "(√3/4) · 8² = (√3/4) · 64 = 16√3", chip D lights, chime. L4: tip card "two equal sides at one corner + corners on a circle → spin".

**traps** Base view on the left with BD at full strength (no F, G); cards on the right in the spoken order A, E, C, B:
- L0 card A: 49√3/4 = △ABD only. L1: BCD flashes red as missing, "base 3" on CB.
- L2 inset (triangle BCD alone, enlarged): BC extended past C to H, height DH, right-angle mark at H, 60° + 60° inside at C, "180° − 120° = 60°" outside, CD = 5, DH = 5√3/2.
- L3: "½ · 3 · 5√3/2 = 15√3/4"; card E: 49√3/4 + 3 · 5√3/2 = 49√3/4 + 30√3/4 = 79√3/4 ("no ½").
- L4 card C: 3 · 5 · √3 = 15√3 = 4 · 15√3/4.
- L5 card B: (√3/4) · 7 · 8 = 14√3; "needs side · side, the same side".
**variant** Variant view, card: "A, B, C, D on a circle, AB = AD, ∠A = 90°, AC = 6. Area of ABCD = ?" L0: right-angle mark at A, ticks on AB and AD. L1: circle pulses, AC with 6, outline traces.
**try2** countdown, figure and card visible.
**variant-sol** L0: rigid spin of ABC by 90° about A, AB lands on AD, "90°". L1: "∠B + ∠D = 180°", line C→D→C′. L2: outline of ACC′, right-angle mark at A, 6 on AC and AC′. L3: "½ · 6 · 6 = 18", chime at the end; pill "18".
**recap** L0: ABCD on its circle, opposite pairs coloured, "opposite angles: 180°". L1: small replay of the 60° spin, ending in one triangle. L2: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Note on the picture
The prompt doesn't say which of CB and CD is shorter. The bank figure (and ours) has C nearer to B, so CB = 3. The mirror picture swaps 3 and 5 and gives the same area (checked).

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"What's missing?"** ("missing?" red). Title: "A 7, an 8, and a Circle: Find the Area | AMC 10 Geometry". Figure big on the right: circle, green-filled ABD, purple-filled BCD, bold ABCD outline, "7" on AB, "8" on AC, "?" on CB and CD. No 3, 5, F, G, choices or answer.

## As built (scenes differ from the plan above)
- Files: `geo.tsx` (points, `Fig`, `Spin`, `Choices`), `scenes1.tsx` (intro to sol1-area), `scenes2.tsx` (sol2 to recap), `parts.tsx` (`wf` word cues from `words.json`, `Parts` = a row whose pieces appear when said).
- Pause scenes: try1 keeps the question card and choices (48 px) with a small ring in the corner by the circle (no heading); try2 uses the full ring at 0.85 scale under the card.
- Where F/B labels clash (sol1-left/right/area): B label below the point, the 7 on AB drawn inside the triangle.
- sol1-right: the ghost is a mirror kite (equal marks at B and D, then 90° labels); the arcs for B and D and the 360° ring come with L3. No numeric angle at B or D anywhere.
- traps: one card at a time on the right (A, then E, C, B); the BCD inset (with H, DH, 60° marks) replaces nothing and ends when card E arrives.
- Choices are not shown in sol2-area until "root three over four"; D lights with the answer, chime at the end of the line.
- After review: `asked` keeps the question card and choices (no goal chips). sol2-area shows √3/4 · 8² = √3/4 · 64 = 16√3. In the traps the "180° − 120°" row gives way to the area row.

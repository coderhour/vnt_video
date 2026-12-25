# Builder brief: 2026-12-24-spin-three-meets-five

Question `amc_practice_amc10_geometry_template:c5-064` (AMC 10, level 4): equilateral ABC on a circle, P on the arc BC away from A, PB = 3, PC = 5. Area of ABPC?
Choices A 17√3/2, B 49√3/4, **C 16√3** (correct), D 79√3/4, E 32√3. Variant: AB = AC with a right angle at A, PB = 4, PC = 6 → **25**. `verify.py` asserts every number and coordinate below.
55 lines. Hook pattern: **trap-first** (as assigned). Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />` in recap.

Title: "Just 3 and 5: One Spin Finds the Area | AMC 10 Geometry". Thumb hook: **"Too little info?"**
Pairs considered: (1) the chosen one; (2) "One Spin Solves This Circle Puzzle | AMC 10 Geometry" + "3, 5 and…?"; (3) "Don't Stop at the Triangle! | AMC 10 Circle Area" + "One piece short"; (4) "Equilateral Triangle in a Circle, Plus P | AMC 10 Geometry" + "Add or subtract?"; (5) "Turn 4 Sides Into 3 | AMC 10 Geometry" + "Spin it". (1) beats (2) because it has the problem's numbers and the thumb asks a real doubt (only two lengths are given).

## Figure (maths coords, y up, circle center = (0,0), to scale; compute from formulas, don't type rounded values)
**Main**, R = 7/√3 ≈ 4.0415:
- A (0, 4.0415), B (−3.5, −2.0207), C (3.5, −2.0207), P (−8/7, −3.8765).
- H (0.8214, −5.4230) = foot of the height from C to line BP, i.e. P + (5/2)·unit(P − B). It is outside the circle.
- P′ (6.2857, −0.9073) = P rotated +60° (counterclockwise) about A. B rotates onto C. P, C, P′ are collinear, PP′ = 8.
**Variant**, R = √13 ≈ 3.6056: A (0, R), B (−R, 0), C (R, 0), P (−1.3868, −3.3282); spin +90° counterclockwise about A gives P′ (6.9338, 2.2188). PP′ = 10; its midpoint M is the foot of the height from A.

Views (screen = center + scale·(x, −y)); zoom smoothly between them:
- *Base* (intro, question, asked, try1, sol1-plan, sol1-angle, traps): 84 px/unit, center (440, 480). Circle x 101–779, y 141–819.
- *Side* (sol1-side, sol1-area): 72 px/unit, center (440, 425). H at (499, 815). Put no label below H.
- *Spin* (sol2-*): 80 px/unit, center (390, 470). P′ at (893, 543).
- *Variant* (variant, try2, variant-sol): 78 px/unit, center (360, 470). P′ at (901, 297).
Equation panel x ≈ 970–1880.
If A's label would hit the chapter pill, put it to the right of A. Label 3 goes outside BP (lower left), label 5 outside PC (below). Labels ≥ 48 px with white halos; `\dfrac` in KaTeX.

Colours: circle grey; ABPC outline dark ink; triangle ABC green #0cc281 light fill; triangle BPC purple #7b61ff light fill; in Solution 2, triangle ABP amber, triangle APC teal (NOT the Solution 1 colours, it is a different cut). Traps #ef4343, correct #21c45d.

## Global rules: never show X before line Y
- The segment AP is not in the prompt: don't draw it before sol2-spin L0.
- BC is a side of the triangle in the prompt, so it is drawn from the start.
- Angle numbers: 60° at A not before sol1-angle L0; 120° at P not before sol1-angle L4. H, the extension and the height not before sol1-side L0.
- "BC = 7" not before sol1-side L6. 49√3/4 appears in the intro and the choices only, then not before sol1-area L1.
- 16√3 outside the choice chips and the lit C chip not before sol1-area L5.
- Solution 2: no "8" before sol2-spin L5; no 60° at A in the spun triangle before sol2-area L0; the word equilateral / 60° in the other corners not before sol2-area L1.
- Don't mark any right angle at B or C: in the main figure those angles are about 98° and 82°. Don't print those numbers either.
- Variant: no right-angle mark at P, no AP, no 10, 5 or 25 before variant-sol says them. The right-angle mark at A is on from variant L0.
- No decimals on screen. Captions own y > 860. Every spoken number is on screen at that moment.

## Scenes (lines from 0)
**intro** Base view from frame 0, whole figure, labels A B C P 3 5. L0: triangle ABC fills and 49√3/4 appears on the panel; on "one piece short" a red cross strikes it and triangle BPC pulses with a "?".
**question** Full prompt card + five choice chips at once on L0. L0: triangle traces. L1: the arc BC below glows, P pops. L2: 3, then 5. L3: ABPC outline traces A→B→P→C→A. L4: name line, nothing new.
**asked** L0: 3 and 5 glow; "?" on side BC. L1: ABC tints, then BPC tints; goal chip "Area of ABPC = ?".
**try1** `<Countdown seconds={5}>`, figure, prompt and choices visible.

**sol1-plan** L0: BC draws bold; the two pieces drift ~12 px apart and come back, tinted green / purple. L1: BC glows with "?"; the angle at P gets an arc with "?".
**sol1-angle** L0: 60° at A; the bottom arc B–P–C glows (this is the arc the angle at A opens toward). L1: that fades to a thin colour; the big arc B–A–C glows in the second colour, with the angle BPC mark in the same colour. L2: panel "angle = ½ of its arc". L3: both arcs lit together as a full ring, "360°", then "∠A + ∠P = ½ · 360°". L4: "= 180°", then "∠P = 180° − 60° = 120°", which goes onto the figure.
**sol1-side** Zoom to Side. L0: BP extends dashed past P to H, then the height CH drops, with a right-angle mark at H. L1: "180° − 120° = 60°" and 60° in angle CPH. L2: ghost the mirror image of triangle PHC across CH (mirror of P is 2H − P = (2.7857, −6.9694); at this scale that is y 927, below the stage), so do NOT draw it on the main figure: use a small inset in the panel, an equilateral triangle of side 5 cut in half by its height. L3: PH = 5/2; panel "5² − (5/2)² = 75/4", CH = 5√3/2. L4: bracket B→H: "3 + 5/2 = 11/2". L5: right triangle BHC highlighted; "BC² = 121/4 + 75/4". L6: "= 196/4 = 49", then "BC = 7", the "?" on BC becomes 7.
**sol1-area** L0: "Area = (√3/4) · side²", with ABC highlighted. L1: "(√3/4) · 49 = 49√3/4"; tag "not done!". L2: BPC highlighted, base BP = 3 bold, height CH bold (it falls on the extended base; keep the dashed part). L3: "½ · 3 · 5√3/2 = 15√3/4". L4: "49√3/4 + 15√3/4 = 64√3/4". L5: "= 16√3", chip C lights, chime at the END of the line. This is a strong beat.

**sol2-spin** Spin view, clean figure without H. L0: AP draws; ABP amber, APC teal. L1: triangle ABP rotates counterclockwise about A by one shared angle 0→60°, leaving a faint ghost outline at its old place; a small arc at A shows "60°". This is a rigid rotation (never tween the corners in straight lines). THE motion beat of the video; let it take most of L1 and L2's first half. L2: AB and AC flash with equal ticks as AB lands on AC. L3: the two angles at C marked: ∠ACP teal, the arrived ∠ABP amber; ghost ∠ABP at B also marked amber. L4: B and C pulse; "∠B + ∠C = 180°". L5: a straightedge line sweeps along P→C→P′; "5 + 3 = 8" under it. The arrived length 3 is labelled on CP′.
**sol2-area** L0: AP and AP′ equal ticks; 60° at A between them. L1: outline of triangle APP′ goes bold, one colour, other corners 60°, "side 8" on all three. L2: "(√3/4) · 8² = (√3/4) · 64 = 16√3", chip C lights, chime. L3: tip card: "two equal sides at one corner + corners on a circle → spin".

**traps** Base view on the left, one card per choice on the right, in the spoken order B, A, D, E:
- B: 49√3/4 = △ABC only (BPC flashes red as missing).
- A: 49√3/4 − 15√3/4 = 34√3/4 = 17√3/2 (minus sign red, "should be +").
- D: 49√3/4 + 3 · 5√3/2 = 49√3/4 + 30√3/4 = 79√3/4 ("no ½").
- E: 8 · 4√3 = 32√3 ("no ½"; small inset: side-8 equilateral triangle with height 4√3).
**variant** Variant view, card: "AB = AC, ∠A = 90°, P on the arc BC away from A, PB = 4, PC = 6. Area of ABPC = ?" L0: right-angle mark at A, ticks on AB and AC. L1: 4 and 6, then the outline traces.
**try2** countdown, figure and card visible.
**variant-sol** L0: AP draws, rigid spin by 90° about A, AB lands on AC, "90°". L1: "∠B + ∠C = 180°", line P→C→P′, "6 + 4 = 10". L2: outline of APP′ with the right-angle mark at A and ticks on AP, AP′. L3: height from A to M, right-angle mark at M, 45° at P and P′ and in both halves at A. L4: half of the side = 5, height = 5. L5: "½ · 10 · 5 = 25", chime at the end; pill "25".
**recap** L0: ABPC on its circle, opposite pairs coloured, "opposite angles: 180°". L1: small replay of the 60° spin, ending in one triangle. L2: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Too little info?" ("Too little" red). Figure big on the right: circle, green-filled ABC, purple-filled BPC, bold ABPC outline, large "3" on BP and "5" on PC, a big "?" in the middle of ABC. No AP, no 7, no 8, no choices, no answer.

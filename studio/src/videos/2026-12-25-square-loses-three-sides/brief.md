# Builder brief: 2026-12-25-square-loses-three-sides

Question `amc_practice_amc10_mock_test_template:c4-070` (AMC 10, level 4)
Prompt: Quadrilateral ABCD has AB = BC = CD = 2. The fourth side DA (overlined) may have any length. What is the largest possible area of ABCD?
Choices A 4, B 2+2√2, **C 3√3** (correct), D 4√2, E 6√3. Variant: pentagon ABCDE, four sides of 2, EA free → **4 + 4√2**. `verify.py` asserts every number and coordinate below.
Core trick: swing each end stick to a right angle, or reflect across the free side DA: the best shape is half a regular hexagon.
56 lines. Hook pattern: **surprise**. Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />` in recap.

Title: "3 Sides of 2, One Free: Largest Area? | AMC 10 Geometry". Thumb hook: **"Is Square Best?"** (Changed in review: SKILL §7, the thumb never rules out the trap.)
Pairs considered: (1) the chosen one; (2) "3 Equal Sides: Is a Square Best? | AMC 10 Geometry" + "Nope. Bigger!"; (3) "Three Sticks, One Gap: Most Area? | AMC 10 Geometry" + "Not a square"; (4) "Bend 3 Sticks to Hold the Most | AMC 10 Geometry" + "Think it's 4?"; (5) "Quadrilateral 2, 2, 2 and ? | AMC 10 Largest Area" + "Square loses!". (1) beats (2) because it has the problem's numbers and the search words "largest area", and leaves the square to the thumb.

## Figures (maths coords, y up, to scale)
Default mapping: 150 px/unit, screen x = 140 + 150x, y = 560 − 150y, base line DA at y 560. Right panel for equations x ≈ 900–1880.
- **Generic** (question, asked, try1, swings): A (0,0), B (0.4, 1.9596), C (2.35, 1.5152), D (3.6555, 0). Area ≈ 4.77, not the best shape: ∠ACD ≈ 98°, ∠ABD ≈ 71°. Don't write these numbers on screen.
- **Square**: A (0,0), B (0,2), C (2,2), D (2,0); shift +1 in x to center it in the figure area.
- **Best**: A (0,0), B (1,√3), C (3,√3), D (4,0), O (2,0). Screen A (140,560), B (290,300), C (590,300), D (740,560), O (440,560).
- **One swing** (choice B): A (0,0), B (0.3382,1.9712), C (2.3094,1.6330), D (3.4641,0). Right angles at B (∠ABC) and C (∠ACD). It is the square with triangle ABC kept and D swung.
- **Hexagon**: Best plus C′ (3,−√3) and B′ (1,−√3): screen y 300–820, x 140–740.
- **Variant generic**: A (0,0), B (0.3,1.9774), C (2.2,2.6019), D (4,1.7301), E (5.0033,0). Use 120 px/unit (600 wide).
- **Octagon**, radius R = 1/sin 22.5° ≈ 2.6131, corners at R(cos 45k°, sin 45k°), k = 0…7, with A and E at the two ends of the horizontal axis. 105 px/unit gives 549 px across; center (440, 540).

Colours: the three fixed sides thick dark with "2" labels; free side DA dashed grey with "any length"; shape fill pale amber; frozen triangle grey-blue; swinging triangle purple #7b61ff; right angles green #0cc281; traps #ef4343; correct #21c45d.
Labels A–E, O and all lengths ≥ 48 px, outside the shape.

## Global rules: never show X before line Y (lines counted from 0)
- 3√3 as the answer: only from sol1-area L3 (as a choice chip from question L3). No glow on chip C before that.
- The Best shape, 60° and any hexagon: not before sol1-center L0 (Best shape), sol1-center L5 (60°), sol2 L1 (hexagon). In the intro the lean stops at 80°. In swing scenes no readout of the area number, just "area ↑".
- sol1-center: the drawn figure really has x = 2. Until L7 don't put equal ticks across an x side and a 2 side, and don't write 60° at A, B, C, D.
- Regular hexagon: not before sol2 L3. 6√3 only from sol2 L4 (chip excepted).
- Variant: no octagon, 45°, √2 or 4 + 4√2 before variant-sol says it.
- When sticks move, turn them about the hinge (each stays exactly 2 long). Never tween the corners in straight lines.
- Captions own y > 860. Every spoken expression is on screen as KaTeX at that moment.

## Scenes
**intro** L0: square from frame 0, three thick sides "2, 2, 2", bottom side dashed "free". L1: "Square = biggest?" stamp struck through in red; both upright sides lean outward, same lean each side: angle at A goes 90° → 80° with the 2-long top centered (corners A (−1−2cos a, 0), B (−1, 2 sin a), C (1, 2 sin a), D (1+2cos a, 0) about the middle), with an "area ↑" arrow. Stop at 80°.
**question** L0: full question card on the right at once; Generic figure draws A→B→C→D, "2" pops on AB, BC, CD. L1: dashed DA glows, "any length", a small ↔ arrow at D. L2: fill pulses, "Area = ?". L3–4: choices light as read. L5: name line, nothing new.
**asked** L0: sticks lift slightly, hinge dots at B and C; bend through three valid shapes: Square, Generic, then a flatter one (sticks at 30°, 0°, −30°: A (0,0), B (1.732,1), C (3.732,1), D (5.464,0), at 110 px/unit so that it fits). L1: the dashed gap stretches along; goal chip "most area = ?".
**try1** `<Countdown seconds={5}>`, Generic figure and choices visible.

**sol1-swing** (Generic, no ground line)
- L0: AC draws; triangle ABC fills grey-blue with a "frozen" chip; stick CD wiggles about C.
- L1: base AC thick; the height from D to line AC drawn dashed (extend AC past C if the foot falls outside); chip "area = ½ · AC · height".
- L2: D sweeps on its arc of radius 2 about C, from ∠ACD = 45° up to 130° and back; the dashed height grows and shrinks; settle at 90° (D = (3.4338, −0.1657)), the height now lies on CD, "height = 2 (max)", green right-angle mark at C.
- L3: row "∠ACD = 90°", highlight sweep.
- L4: back to Generic (fade, not a tween). BD draws; triangle BCD grey-blue "frozen"; AB sweeps about B, ∠ABD from 45° to 130°, and settles at 90° (A = (−0.6314, 0.2461)).
- L5: row "∠ABD = 90°" under the first; both rows light with "both!". Keep the last swung figure dimmed: the Best shape arrives in the next scene.
**sol1-center**
- L0: crossfade to Best with AC, BD, right-angle marks at C and B; dot O at the middle of DA; then DA glows as the long side of triangle ACD, then of ABD.
- L1: inset at right (x 1000–1700, y 260–700): triangle ACD, plus its copy turned 180° about O, making rectangle A–C–D–C″ (sides 2 and 2√3, unlabelled); both diagonals draw and cross at O; four equal half-diagonals get one tick each.
- L2: on the main figure OA, OC, OD light with equal ticks (from triangle ACD); then OB lights (from triangle ABD). Row "OA = OC = OD", then "= OB".
- L3: each gets the label x. AC and BD fade out; OB and OC stay; three triangles tint in three colours.
- L4: chip "x, x, 2" on each triangle in turn, "all identical".
- L5: angles AOB, BOC, COD fill the same colour; straight-line arc at O; row "180° ÷ 3 = 60°".
- L6: one triangle enlarged at right: 60° at O, two equal angle marks; row "180° − 60° = 120°".
- L7: row "120° ÷ 2 = 60°", all three angles 60°, "x = 2"; every x on the figure becomes 2. The aha: one strong motion beat.
**sol1-area** L0: enlarged equilateral triangle at right, cut by its height; labels 1 and 2, height "h". L1: "h² = 2² − 1² = 4 − 1 = 3", then "h = √3". L2: "½ · 2 · √3 = √3". L3: √3 lands in each triangle of the main figure; "3 · √3 = 3√3"; Answer badge "C · 3√3", chime at the end of the line.

**sol2** starts with the Generic shape, clean, base at y 560.
- L0: DA becomes a mirror line (light blue shimmer), label "free".
- L1: the reflection of Generic flips down below DA (B′ (0.4,−1.9596), C′ (2.35,−1.5152)); DA fades to a thin dash; six sides count 1–6, each "2"; chip "area × 2".
- L2: fact card "Fixed sides → biggest when all corners are on one circle"; beside it a small pair: a lopsided hexagon with six equal sides (the current one) and an empty circle. Don't draw the regular hexagon yet.
- L3: crossfade to the regular hexagon on its circle, center (440,560), radius 300 px; equal ticks and equal angle marks.
- L4: three long diagonals draw, six triangles, √3 in each; "6 · √3 = 6√3" (label "hexagon", never as the answer).
- L5: the cut runs along DA; the lower half fades; three whole sides glow 1, 2, 3.
- L6: "6√3 ÷ 2 = 3√3" ✓, chime.
- L7: compare card "No fact needed → swing the sides" / "One free side → mirror it".

**traps** figure left, one card at a time on the right:
- L0, A 4: square with AC, "∠ACD = 45°", "2 × 2 = 4".
- L1, B 2+2√2: triangle ABC of the square frozen, CD turns about C from 45° to 90° (the drawing may end tilted; or rotate the result into the One swing coordinates). Rows "AC = √(2² + 2²) = 2√2", "△ABC = ½ · 2 · 2 = 2", "△ACD = ½ · 2√2 · 2 = 2√2", "2 + 2√2".
- L2: BD draws, "∠ABD < 90°" in red at B, the AB stick wiggles, "area ↑ still possible".
- L3, E 6√3: whole hexagon red, lower half struck out, "6√3 ÷ 2".
- L4, D 4√2: "(4√2)² = 16 · 2 = 32", "(3√3)² = 9 · 3 = 27", "32 > 27".
- L5: number line or list "4 < 2+2√2 < 3√3 | 4√2 < 6√3" with a "limit" bar after 3√3; D struck out.

**variant** L0: variant generic pentagon draws, "2" on AB, BC, CD, DE ("four" emphasised), dashed EA "any length". L1: "Area = ?"; mirror shimmer on EA only, no reflection drawn.
**try2** countdown 5, figure and question visible.
**variant-sol**
- L0: the pentagon flips down (eight sides counted), then crossfade to the regular octagon, EA horizontal through its center, upper half amber. Note "corners on one circle".
- L1: amber stays on its half; the whole octagon turns 22.5° so that four sides are level or upright; the box draws around it; four empty corner triangles tint red-free grey, right-angle marks, long side "2".
- L2: enlarged corner: legs "a", "a² + a² = 2² = 4", "a² = 2", "a = √2".
- L3: top of the box: √2 + 2 + √2 = 2 + 2√2.
- L4: "(2 + 2√2)² = 4 + 8√2 + 8 = 12 + 8√2".
- L5: "½ · √2 · √2 = 1" on each corner, "12 + 8√2 − 4 = 8 + 8√2".
- L6: octagon turns back, the lower half fades; "(8 + 8√2) ÷ 2 = 4 + 4√2", answer badge, chime at the end.
**recap** L0: Best figure, mirror flip to the hexagon, DA fades. L1: circle draws round it, then the upper half stays filled "÷ 2". L2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", lines "Is Square" and "Best?" ("Best?" in red #ef4343). Figure: the square dashed red behind, and in front the amber three-stick shape leaned to 80° (intro formula, ~210 px/unit) with "2" on its three thick sides and a big "?" inside; bottom side dashed. Never the 60° shape, a hexagon or 3√3; no choices, no A–D letters.

meta.json: replace the "CHAPTERS" line with the lines tts.py prints. App-first: `"mp4": "pending"`, no mp4 render.

# Builder brief: 2026-12-25-barrels-under-the-arch

Question `amc_practice_amc10_geometry_template:c3-002` (AMC 10, level 4): Circle ω has radius 25, and chord AB of ω has length 48, dividing the circular disk into two regions. Two congruent circles lie inside the smaller region so that they are externally tangent to each other, both tangent to segment AB, and both internally tangent to minor arc AB. What is the radius of each of the two congruent circles?
Choices: **A 8** (correct), B 9, C 12, D 14, E 16. `verify.py` asserts every number below, incl. the variant (3).
Core trick: right triangle joining the centers, r² + (7 + r)² = (25 − r)².
Line refs = `scene[i]`, 0-based. Hook pattern: **real-world setup** (two barrels wedged under a bridge arch; the ground is the chord).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

Title + thumb pairs considered:
1. **"Two Equal Circles Under an Arc: How Big? | AMC 10 Geometry" + "Think It's 9?"** (chosen)
2. "Two Barrels Under a Bridge: How Big? | AMC 10 Geometry" + "Think It's 9?"
3. "A Chord, an Arc, Two Circles: Not 9! | AMC 10 Geometry" + "Squeezed In!"
4. "Wedged Between Chord and Arc | AMC 10 Geometry" + "Radius = ?"
5. "Three Circles Hide One Triangle | AMC 10 Geometry" + "How Big?"
Chosen over #2 because it carries the searched words "circles" and "arc"; the thumb names the tempting trap and shares no word with the title.

## Global rules
- Before `sol1-solve[7]`: never show 8 as the radius, nor 15, 17 or 72. The only earlier 8 is in the choices row. Label the small radius "r" everywhere until then.
- Before `sol1-chord[4]`: never show 7. Before `sol1-chord[2]`: never show 24.
- Never highlight choice A before `sol1-solve[8]`. In `sol2`, cross out E, D, C on [3] and B on [5] on a fresh choices row (grey, not red X on A).
- 12 as a circle size appears only in `sol2[3]` (as text) and `traps[1]`–`traps[2]`; the big-region picture only on `traps[2]`.
- Variant: no 3, 4, 5 or 21 before `variant-a[2]`.
- No size-changing animation of the small circles that passes through a choice value with a number readout. In `sol2` draw the r = 9 circle at its final size.
- Colours: big circle / arc `#333`, chord `#333` thick, small circles primary `#0cc281` (light fill), triangle O-F-P secondary `#7b61ff`, traps `#ef4343`, answer `#21c45d`.
- Maths in KaTeX, ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figures (y up; O = origin; the figure is to scale)
Points: O (0, 0), A (−24, 7), B (24, 7), M (0, 7), top of arch K (0, 25), P (8, 15), Q (−8, 15), F (0, 15) = foot of P on the middle line, T = 25/17·(8, 15) ≈ (11.76, 22.06). Small circles touch the chord at (±8, 7) and each other at F.
- **View 1, whole disk**: x' = 440 + 14x, y' = 480 − 14y. Disk 350 px radius (y' 130–830); A (104, 382), B (776, 382); small centers (328, 270) and (552, 270), radius 112 px.
- **View 2, arch zoom** (sol1, sol2): x' = 480 + 18x, y' = 720 − 18y. A (48, 594), M (480, 594), B (912, 594), O (480, 720), K (480, 270), P (624, 450), Q (336, 450), F (480, 450), T (692, 323), small radius 144 px. Clip the big circle below y' = 800 and fade it out there.
- The middle line = dashed vertical O–K. F is both the right-angle corner and the point where the small circles touch: name it F only as a dot, the voice never says "F".
- **Variant view**: R = 8, chord y = 1: x' = 440 + 44x, y' = 480 − 44y. Chord ends (±√63, 1) → (91, 436) and (789, 436); centers (±3, 4) → (308, 304), (572, 304), radius 132 px. Never label the chord's length.
- Right panel for equations x 980–1880.

## Scenes
- **intro**: from frame 0 a bridge arch (stone band following the arc A–K–B only, in View 2) over flat ground on the chord line, with the two circles drawn as barrel ends (a rim ring and hub). [1] "?" with a radius arrow on one barrel. Nothing below the ground.
- **question**: View 1 left; full question card + choices row A–E on the right from the first frame. The bridge dissolves into the diagram. [0] name line, no wordmark. [1] radius 25 (label a radius from O going down-left, away from the small circles). [2] chord 48 with a span bracket below the chord. [3] shade the smaller region, then pulse the five touching points: F, two on the chord, two on the arc. [4] sweep the goal. [5] choices light up in turn.
- **asked**: [0] pairs "ground = chord AB", "bridge = arc", "barrels = circles". [1] "same size → one number: r", r drawn in both circles.
- **try1**: pause card, question and View 1 visible.
- **sol1-chord** (View 2): [0] dots at the three centers O, P, Q (P and Q unlabelled). [1] label O, "O M = ?" as a dashed drop. [2] dashed slanted paths from O to the chord fade out, the perpendicular stays: M, right-angle mark, faint O–A and O–B with equal ticks (why M is the middle), "AM = 24". [3] triangle OMA filled lightly, "OA = 25". [4] "OM² = 25² − 24² = 625 − 576 = 49", "OM = 7", label 7 on O–M.
- **sol1-centers** (View 2, triangle OMA fades, label 7 stays): [0] label P. [1] vertical r from P down to the chord; then on the middle line O–M "7" plus M–F "r", bracket "7 + r". [2] point T pulses, short tangent segment at T perpendicular to O–T. [3] two radii O–T and P–T with one right-angle mark at T, then O, P, T lit as one line. [4] O–T "25" split into "25 − r" and "r". [5] flip arrow left ↔ right across the middle line; side note "same height, same distance from O"; F pulses. [6] segment F–P, label r, with a right-angle mark at F.
- **sol1-solve** (figure left, rows right, one row per line): [0] triangle O-F-P filled violet with labels r, 7 + r, 25 − r. [1] r² + (7 + r)² = (25 − r)². [2] left: r² + 49 + 14r + r² = 2r² + 14r + 49. [3] right: 625 − 50r + r². [4] row "2r² + 14r + 49 = 625 − 50r + r²", then chips "− r²", "+ 50r", "− 49" on both sides (never skip this row). [5] r² + 64r = 576. [6] r(r + 64) = 576. [7] small table: "6 × 70 = 420 (too small)", "8 × 72 = 576 ✓". [8] "r = 8", badge A at the END of the line with the chime. [9] triangle labels become 8, 15 (= 7 + 8), 17 (= 25 − 8); "8² + 15² = 64 + 225 = 289 = 17²".
- **sol2** (View 2, fresh, choices row at the right): [0] arrow from chord to K, "?". [1] O–K "25", O–M "7", then "25 − 7 = 18" on M–K. [2] "2r ≤ 18, r ≤ 9". [3] cross out 12, 14, 16. [4] draw ONE dashed circle centre (0, 16), radius 9 (View 2: (480, 432), 162 px) under the arch, touching chord at M and arc at K; slide a ghost copy half a step to the right, where it pokes through the arc in red, and back. [5] the real pair returns, "r < 9", cross out 9, 8 remains green. [6] two pills "choices → tallest spot" / "no choices → triangle".
- **traps** (figure left, card right): [0] B: single circle radius 9 in the middle, "7 + 2r = 25 → r = 9". [1] C: "r² + (7 − r)² = (25 − r)² → r = 12". Red strike on the minus; keep the original figure. [2] View 1 with two circles of radius 12 in the BIGGER region: centers (±12, −5) → (272, 550), (608, 550), 168 px; label 12; note "bigger region: 12 ✓". [3] D: "2 × 7 = 14", "2 × 14 = 28 > 18"; one red circle radius 14 standing on the chord at the middle, centre (0, 21) in View 1 → (440, 186), 196 px: its top is off the stage, so clip it at the frame or show the 28 bar next to the 18 bar instead (preferred: bars). [4] E: "48 ÷ 3 = 16", then a diameter 16 = 2 × 8 across one small circle.
- **variant-q**: Variant view + card "Radius 8, chord 1 from the center. Two equal circles in the smaller region touch each other, the chord and the arc. Radius = ?". [0] label 8 (radius going down-left) and 1 (O to chord). [1] pulse the touching points.
- **try2**: pause card, card + figure visible.
- **variant-a**: [0] triangle (0, 0), (0, 4), (3, 4) with labels r, 1 + r, 8 − r (the figure's own numbers hidden). [1] rows "r² + (1 + r)² = (8 − r)²", "2r² + 2r + 1 = 64 − 16r + r²", "r² + 18r = 63". [2] "r(r + 18) = 63", "3 × 21 = 63 ✓". [3] "r = 3" badge, chime; labels 3, 4, 5.
- **recap**: [0] two circles touching from outside, centers joined, "R + r" (the segment P–Q of the main figure, "r + r", also works). [1] O–P inside the big circle, "25 − 8", then the violet triangle glows. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Think It's **9**?" (96 px, 9 in red). Big figure right: the arch and chord (View 2 crop, thick strokes) with the two green circles filling the gap and one "r = ?" label. No 8, no triangle, no choices.

# Builder brief: 2026-12-25-line-through-crossing-point

Question `amc_practice_amc10_mock_test_template:c2-028` (AMC 10, level 4)
Prompt: Two circles with radii \(7\) and \(9\) have centers \(10\) apart, so they cross at two points. Let \(A\) be one of these points. A line through \(A\) meets the first circle again at \(P\) and the second circle again at \(Q\). What is the greatest possible length of \(PQ\)?
Choices: A 10, B 14, C 16, **D 20 (correct)**, E 32. Variant: radii 8 and 15, right angle between the radii to A → **34**.
Core trick: the midpoints of the chords AP and AQ are the feet of the perpendiculars from the centers, so PQ = 2 × gap, and the gap (shadow of the center segment) is at most 10.

`verify.py` asserts every number and coordinate below. 54 lines; `L0` = first line of a scene. Hook pattern: **real-world setup** (assigned): two overlapping rugs and a ribbon. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
App-first: keep `"mp4": "pending"`, do not render video.mp4. Replace the line `CHAPTERS` in meta.json with the chapter lines from tts.py.

Title + thumb pairs considered:
1. **"How Long Can the Ribbon Be? | AMC 10 Circle Geometry" + "Think it's 32?"** (chosen)
2. "Two Circles, One Turning Line | AMC 10 Geometry" + "Stop it when?"
3. "Think It's 32? Two Crossing Circles | AMC 10 Geometry" + "Can't reach!"
4. "Spin the Line Through Point A | AMC 10 Circles" + "Longest PQ?"
5. "Radii 7 and 9, Centers 10 Apart | AMC 10 Geometry" + "Flat or steep?"
#1 beats #2: a real object and a real question, readable alone in 27 characters, while the thumb names the trap (32 = both diameters). They share no key word.

## Figure (maths units, y up; same px per unit on both axes; draw everything from the formula)
First center O1 (0, 0), r 7. Second center O2 (10, 0), r 9. A (3.4, 6.119), B (3.4, −6.119).
Line at angle θ through A, d = (cos θ, sin θ). M = foot of O1 on the line = A + ((O1 − A)·d) d, N = foot of O2, P = 2M − A, Q = 2N − A. PQ = 20 cos θ. A is between P and Q for −29° < θ < 47°.
Screen: 36 px/unit, O1 at (300, 490): O2 (660, 490), A (422, 270), B (422, 710). Circles span x 48–984, y 166–814. Panel x 1040–1880.

| pose | P | Q | M | N |
|---|---|---|---|---|
| **tilt** θ = 25° | (−6.87, 1.33) | (9.56, 8.99) | (−1.74, 3.72) | (6.48, 7.55) |
| **steep** θ = −60° | (7.0, −0.11) | (12.0, −8.78) | (5.2, 3.0) | (7.7, −1.33) |
| **flat** θ = 0° | (−3.4, 6.119) | (16.6, 6.119) | (0, 6.119) | (10, 6.119) |

Slid gap in the tilt pose: from O1 to K (8.21, 3.83). Right angle at K; K is on the perpendicular from O2 to N.
**Variant**: O1 (0, 0) r 8, O2 (17, 0) r 15, A (3.765, 7.059). 22 px/unit, O1 at (230, 490): circles span x 54–934, y 160–820. Tilt θ = 20°: P (−7.42, 2.99), Q (22.60, 13.92). Flat: P (−3.765, 7.059), Q (30.235, 7.059).

Colours: first circle and its chord purple #7b61ff, second circle and its chord dark ink, gap (M to N) thick #0cc281, centers' segment grey, traps #ef4343, correct #21c45d. Labels ≥ 48 px with white halos. On screen use only the letters A, P, Q (and B in sol2). Don't label O1, O2, M, N, K: use dots, pulses and colours ("gap" is a word label).

## Global rules: never show X before line Y
- No length readout for PQ or for the gap, ever, while the line turns. 20 appears only in the choice chips before sol1-reach L2.
- The flat pose is never held before sol1-reach L0. Before that, sweeps run 25° → 42° → 8° → 25° and never cross 0°.
- Perpendiculars, midpoints: not before sol1-mid L2. The word "gap" and the green segment: not before sol1-double L0.
- "10" on the centers' segment is given data, so it may stay on. "gap ≤ 10": not before sol1-shadow L3.
- Point B: no letter before sol2 L0 (the crossing point itself is always visible).
- Diameters 14 and 18: 14 not before sol2 L5, 18 not before sol2 L7 (as BQ).
- Variant: 17 not before variant-sol L3; 34 not before L4. In try2 and variant the centers' segment carries "?".
- The main circles' radii to A do NOT make a right angle (about 76°): no right-angle mark there. The variant's radii do.
- Captions own y > 860.

## Scenes
**intro** L0: tilt pose from frame 0; the circles are two round rugs (soft purple and warm grey fills, thin inner ring as a border), the ribbon is a wide #0cc281 band P–Q with cut ends exactly on the rims; the crossing point pulses. No numbers. L1: the ribbon turns 25° → 40° → 25° about the crossing point, its ends staying on the rims; "How long?" chip.
**question** L0: rugs become plain circles; full prompt card on the right from the first frame; radii 7 and 9 and the centers' segment 10 draw as spoken; both crossing points pulse. L1: A label pops. L2: line draws through A, then P, then Q as spoken. L3: PQ highlights, "PQ = ?". L4: chips light as read. L5: name line, nothing new.
**asked** L0: pin icon at A; the line sweeps (range above). L1: PQ highlighted while it sweeps, goal chip "longest PQ = ?".
**try1**: `<Countdown seconds={5}>`, tilt figure and choices visible.

**sol1-mid** tilt pose. L0: P and Q pulse with small motion arrows; then the second circle dims to 25%. L1: chord AP thick purple, both ends pulse. L2: perpendicular from the first center, right-angle mark, midpoint dot, equal ticks on the two halves. L3: radii to P and A draw, "7" on each; triangle fills and one half folds over the perpendicular onto the other. L4: second circle returns, first dims a little; same perpendicular, dot and double ticks on chord AQ (the two chords have different lengths, so use different tick marks). Fade the radii.
**sol1-double** L0: green gap segment between the midpoints, label "gap"; its two parts tint purple and ink: "gap = ½ AP + ½ AQ". L1: "PQ = AP + AQ", then "PQ = 2 × gap". L2: turn to the steep pose (jump-fade or a quick turn; A stays pinned): P and Q both below A. L3: "PQ = AQ − AP", "gap = ½ AQ − ½ AP", "PQ = 2 × gap ✓"; offset the two chords as parallel bars beside the line so the overlap is readable. Back to the tilt pose at the end.
**sol1-shadow** tilt pose. L0: both perpendiculars glow with right-angle marks and parallel arrows. L1: a copy of the gap slides down along the perpendicular from the first midpoint to the first center; its other end runs along the second perpendicular to K; leave a ghost rectangle. L2: triangle O1–K–O2 fills, right-angle mark at K, "gap" on the leg, 10 on the longest side. L3: panel "leg ≤ longest side", "gap ≤ 10".
**sol1-reach** L0: the line turns smoothly 25° → 0°, triangle live (K slides to the second center). L1: triangle flat; both perpendiculars upright, a rectangle between them; "gap = 10". L2: "PQ = 2 × 10 = 20", Answer badge "D · 20", chime at the END of the line.

**sol2** clean tilt pose, solution 1 marks gone. L0: B label pops at the lower crossing point. L1: BP and BQ draw, triangle fills lightly. L2: angle arc at P; its sides PA and PB glow, chord AB dashed. L3: the line sweeps between −15° and 40°; the arc at P keeps its opening; trace P's arc of the first circle. Panel: "same chord AB → same angle". L4: arc at Q keeps too; ghost outlines of 3 triangles (θ = −15°, 10°, 35°) shown side by side in the panel, "same shape". L5: turn to flat; BP passes through the first center, "BP = 14". L6: right-angle mark at A on P's side ("angle on a diameter = 90°"), then on Q's side with "180° − 90° = 90°" (P, A, Q are on one straight line). L7: BQ passes through the second center, "BQ = 18", equal ticks on both halves of BP and of BQ, center dots pulse. L8: centers' segment 10 and PQ glow in parallel: "10 = ½ PQ", "PQ = 20 ✓". L9: steep pose inset: PQ lies inside chord AQ; "PQ < AQ ≤ 18 < 20". L10: compare card "Midpoints → works with one crossing point" / "Growing triangle → uses both A and B".

**traps** flat pose on the left, one red card at a time on the right.
- L0, A: gap highlighted, "gap = 10", "PQ = 2 × 10".
- L1, B: a dashed red diameter of the first circle (from the lower crossing point up through the first center to P), "7 + 7 = 14"; then PQ highlights and its part inside the bigger circle, A to Q, pulses.
- L2, C: bent path first center → A → second center in red, "7 + 9 = 16", the kink at A circled.
- L3, E: "14 + 18 = 32"; both diameters drawn along the center line.
- L4: the red line through both centers extends; A sits above it with a dashed gap and a cross.

**variant** variant tilt pose. L0: 8 and 15 on the radii to A, right-angle mark at A. L1: line with P, Q; "greatest PQ = ?"; "?" on the centers' segment.
**try2**: `<Countdown seconds={5}>`, figure and question visible.
**variant-sol** L0: "PQ = 2 × gap", "gap ≤ distance between centers". L1: right triangle fills, longest side "?". L2: "8² + 15² = 64 + 225". L3: "= 289 = 17²", "?" becomes 17. L4: line turns to flat, "PQ = 2 × 17 = 34", Answer badge "34", chime at the end.
**recap** main tilt pose. L0: midpoints and perpendiculars draw on both chords. L1: gap green, "PQ = 2 × gap". L2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook lines "Think" and "it's 32?" ("32?" in red #ef4343). Figure: the two rugs (solid tints, dark outlines) with the wide green ribbon in the tilt pose, about 26 px/unit (26 units ≈ 676 px), a big dot at the crossing point, radii 7 and 9 from the centers drawn DOWN to the lower rims so they stay clear of the ribbon, labels ≥ 56 px. No 10, no 20, no midpoints.

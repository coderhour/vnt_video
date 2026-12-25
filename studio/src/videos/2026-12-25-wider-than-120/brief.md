# Builder brief: 2026-12-25-wider-than-120

Question `amc_practice_amc10_counting_template:c1-938` (AMC 10, level 4).
Prompt: Equilateral triangle \(ABC\) has side length \(2\), as shown. A point \(P\) is chosen at random inside the triangle. What is the probability that \(\angle APB\) is greater than \(120^\circ\)?
Choices: A (2π√3 − 9)/27, B (4π√3 − 9)/54, C (4π√3 − 9)/36, **D (4π√3 − 9)/27 (correct, ≈ 0.473)**, E (36 − 4π√3)/27.
Variant (right angle at C, legs 2, angle > 135°): **π/2 − 1** (≈ 0.571).
Core trick: points that see AB at a fixed angle lie on an arc through A and B; region = circle segment (the "cap") ÷ triangle.
`verify.py` asserts every number and coordinate below (the two probabilities by a grid count that uses no circle).
Hook pattern: **surprise** (as assigned): no curve in the triangle, yet the answer has pi (all five choices do, so it spoils nothing).
Sign-off: "Happy solving!". App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the list from tts.py.
Line numbers below are 1-based inside each scene.

## Figure (maths units, y up, true to scale)
- A (−1, 0), B (1, 0), C (0, √3 ≈ 1.732), M (0, √3/3 ≈ 0.577) = center, K (0, −0.577) = M flipped over AB, C' (0, −1.732) = C flipped.
- Circle: center K, radius 2√3/3 ≈ 1.155. It passes through A, M, B and C'. The cap = the part of the circle's disk above AB; top of the cap is M.
- Slice K-A-B: from 30° to 150° seen from K. AC and BC touch the circle at A and B; the arc must never cross them.
- Views: intro to sol1-center: x −1.3..1.3, y −0.3..1.95 (about 330 px per unit). From sol1-flip line 1 the view zooms out to x −1.4..1.4, y −1.9..1.95 (about 190 px per unit), figure on the left, rows in a right panel. sol1-angle and sol1-inside: zoom to x −1.2..1.2, y −0.75..1.8 (about 290 px per unit). Nothing below y = 860 px.
- Colors, fixed all video: triangle ABC ink outline; cap (angle > 120°) green #0cc281 fill; K, slice and radii purple #7b61ff; triangle KAB light orange; red #ef4343 only for traps. Label 2 under AB until the flip, then beside AB's right end (outside), so it doesn't sit on the lines to K.
- Points of P: question P (−0.25, 1.05), angle 85.5°. asked: slide P from (0.05, 1.45), 69°, to (0.1, 0.2), 157°.
- On the arc: P or Q (−0.395, 0.508) (110° seen from K). Below the arc, on segment AQ: (−0.667, 0.279), 130.5°. Above, on ray AQ past Q: (−0.032, 0.812), 101.8°.

## Never show X before line Y
- No circle, arc, cap or green region before sol1-center line 4 (a faint dashed arc "?" there). In `asked` line 2 only the outline of the triangle pulses with "colored part = ?"; don't tint any region.
- The live angle readout in `asked` may show 69° to 157°, but no marker or trace where it passes 120°.
- M not before sol1-center line 2; K not before sol1-flip line 1; the center mark on K not before sol1-flip line 5.
- 120° at P on the arc not before sol1-angle line 5 (show "?" from line 1). Green cap fill not before sol1-inside line 3.
- C' and the flipped triangle appear in sol1-flip; the three caps not before sol2-circle line 2.
- Choice D highlighted, or 47% / 0.473, not before sol1-divide line 4 / 5. In `question` all five choices show, unmarked.
- variant and try2: only the triangle, the labels 2 and 2, the right-angle mark at C, and P with "> 135°?". No square, K or arc.

## Scenes
- intro: frame 0 = triangle ABC with labels, P as a dot. Line 1 the three sides trace. Line 2 P hops to 4 or 5 seeded spots, then a big "π?!" pill beside the figure.
- question: full question text card from line 1, figure beside it. Line 1 side label 2 pulses (all sides equal ticks). Line 2 P lands. Line 3 PA and PB drawn, angle arc at P with "> 120°?", the five choices pop in as `<Tex>` with \dfrac, digits ≥ 48 px. Line 4 calm.
- asked: line 1 P slides from high to low in the middle, PA and PB follow, live readout in degrees. Line 2 goal row "probability = colored area ÷ area of triangle".
- try1: question, choices and figure stay visible, Countdown 5.
- sol1-center: line 1 row "∠APB = 120° exactly → border". Line 2 M pops, MA, MB, MC and three equal angle arcs. Line 3 row "360° ÷ 3 = 120°", check on M. Line 4 dashed circle arc A-M-B with "?" and a small "π → circle" note.
- sol1-flip: line 1 the triangle turns over AB (a real flip: scale y from 1 to −1 about AB), the copy stays light, M' is labelled K. Line 2 triangle MAB filled, "1/3 of the area", same base AB; height bar at the side cut in 3 equal parts, M at the first cut. Line 3 bracket K–M = 2 parts (one below AB, one above), bracket M–C = 2 parts, row "KM = MC". Line 4 MA, MB, MC get one tick, then MA → KA and MB → KB flip down with the same tick. Line 5 KA, KM, KB pulse with equal ticks; the circle through A, M, B is drawn from K.
- sol1-angle: line 1 P on the arc at (−0.395, 0.508), PA, PB, "?" at P. Line 2 KA, KP, KB with equal ticks; triangles KAP (light purple) and KPB (light orange); matching arcs: one arc at A and in P's left part, two arcs at B and in P's right part. Line 3 rows "2 × 180° = 360°", then ∠AKB = 120° marked at K (it is M's 120° angle, flipped). Line 4 row "360° − 120° = 240°" = 2 left arcs + 2 right arcs; P's pair pulses. Line 5 "240° ÷ 2 = 120°" at P, then P sweeps the arc from near A to near B with a constant 120° readout.
- sol1-inside: line 1 P at (−0.667, 0.279), extend AP to Q on the arc. Line 2 fill triangle PQB; outside angle at P marked, row "∠APB = ∠AQB + ∠PBQ > 120°". Line 3 P moves to (−0.032, 0.812), beyond Q on the same ray; triangle QPB filled, now Q's angle is the outside one: "< 120°"; then the cap fills green with a "> 120°" label. Line 4 at A: 30° (KAB) + 60° (BAC) = 90° with a square mark between KA and AC; mirrored mark at B.
- sol1-area: picture equation "cap = slice − triangle KAB". Line 2 rows "height = √3", "r = (2/3)√3", "r² = 4·3/9 = 4/3" (these three rows must all be visible by the line's end). Line 3 "slice = (1/3)·π·(4/3) = 4π/9", with 120° out of 360°. Line 4 "area ABC = ½ · 2 · √3 = √3", triangle KAB flips up onto MAB, "√3/3". Line 5 "cap = 4π/9 − √3/3".
- sol1-divide: line 1 row "(4π/9 − √3/3) ÷ √3", second part → "1/3 = 9/27". Line 2 "4π/(9√3) · √3/√3". Line 3 "4π√3/27" (9 · 3 = 27 shown). Line 4 "(4π√3 − 9)/27", Answer D, chime at line end. Line 5 "≈ 0.473" beside the green cap in the triangle.
- sol2-circle: line 1 flipped triangle A-B-C' in ink, its center K, the original triangle faint. Line 2 the whole circle through A, B, C', three caps light up one after the other, ours (above AB) green, the others light grey-green. Line 3 rows "circle = π · 4/3 = 4π/3", "3 caps = 4π/3 − √3". Line 4 "÷ 3 → 4π/9 − √3/3", check mark next to Solution 1's cap. Line 5 pill "matching caps → whole circle".
- traps (one red card per line, choice value large): line 1 A "60° slice: 2π/9 − √3/3, then ÷ √3", 60° slice against the 120° slice. Line 2 B "÷ (2 · √3) instead of ÷ (½ · 2 · √3)". Line 3 C "(4π/3 − √3) ÷ 4, then ÷ √3", 3 caps counted 1, 2, 3. Line 4 E the part above the arc shaded red, "1 − (4π√3 − 9)/27 = (36 − 4π√3)/27".
- variant / try2: A (−1.414, 0), B (1.414, 0), C (0, 1.414), legs labelled 2, square mark at C, P (−0.2, 0.8) with "> 135°?". Don't label AB. Countdown 5 in try2.
- variant-sol: K (0, −1.414), arc center K radius 2, top of the arc (0, 0.586). Line 1 the flip makes square A-C-B-K, then the arc from A to B. Line 2 square mark at K, "360° − 90° = 270°" with a P on the arc and the two isosceles triangles as in sol1-angle. Line 3 "270° ÷ 2 = 135°". Line 4 "quarter circle = ¼ · π · 2² = π", "triangle = ½ · 2 · 2 = 2", "cap = π − 2". Line 5 "(π − 2) ÷ 2 = π/2 − 1", chime at line end. Line 6 red card "π ÷ 4": quarter circle in the square, crossed out.
- recap: line 1 main figure with the arc, P sliding on it, readout 120°. Line 2 slice − triangle = cap, picture equation. Line 3 `<SignOff text="Happy solving!" />`.
- Fractions in rows use \dfrac, digits ≥ 48 px.

## Thumb
Chip "AMC 10 Practice". Hook "Wide enough?" ("enough?" in red #ef4343). Figure: triangle ABC, big, label 2 under AB, P as a fat dot at (0.2, 0.85), PA and PB, angle arc at P with "> 120°?". No M, K, arc, circle or shading.

Title / thumb pairs considered:
1. "Random Point in a Triangle: Why Pi? | AMC 10 Probability" / "Wide enough?" (chosen)
2. "Can You Find the Pi in This Triangle? | AMC 10 Probability" / "Wide enough?"
3. "One Random Point, One Wide Angle | AMC 10 Probability" / "Over 120°?"
4. "No Curves Here. So Why Pi? | AMC 10 Probability" / "Pick a point"
5. "It Looks Easy: A Point in a Triangle | AMC 10 Probability" / "How wide?"
Pair 1 beats pair 2: it says what happens (a random point) and carries the search words "random point" and "triangle".
Query test: "random point in triangle probability", "geometric probability AMC 10", "angle APB greater than 120": covered by the title and the first description lines.

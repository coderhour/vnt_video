# Builder brief: 2026-12-25-sprinkler-dry-corner

Question: `amc_practice_amc10_mock_test_template:c2-119` (AMC 10, level 4)
Prompt: Right triangle \(ABC\) has \(\angle C=90^\circ\), \(CA=8\) and \(CB=6\). A circle inside the triangle is tangent to \(\overline{CA}\) and to \(\overline{AB}\), and it is externally tangent to the circle with diameter \(\overline{CB}\). What is its radius?
Choices: A 1, B 6/5, C 4/3 (correct), D 2, E 16/3. The bank has no figure; ours is below.
Core trick: the center on the bisector of A is (8 − 3r, r); touching the diameter-CB circle gives one distance equation. Solution 2: both circles rest on CA, so gap + 3r = 8.

Variant (same yard, wet circle on diameter CA, pad in corner B) = 1. Hook pattern: real-world setup (as assigned). Sign-off: "Happy solving!". `verify.py` checks every number here and in the narration.
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the lines tts.py prints.

## Global rules
- Never show 4/3 as the answer, P = (4, 4/3), T_A = (4, 0), "3r = 4" or any solved length before sol1-solve L6. The choice row may list 4/3 like the others, with no highlight before that line. In the variant, no "1" and no (1, 4) before variant-answer L5.
- The figure is to scale from frame 0, with no grid, axes ticks or midpoint mark on CA (P sits right above the middle of CA; don't point it out and don't put a tick there).
- The wet circle is a WHOLE circle: half is outside the yard (x < 0), and it also pokes a little past AB near B. That is true to the question. Never clip it to the triangle or call it a pond inside the yard.
- Colours: triangle ink; wet circle light blue fill, blue outline; pad green (primary) fill; "circle touching all three sides" purple (secondary); traps red.
- KaTeX `\dfrac`, digits ≥ 48 px, one idea per row, rows end before x ≈ 1880, stage above y ≈ 860.
- Answer chimes at the END of the line that says the answer.

## Figure (maths plane, y up, equal axes)
- C (0,0), A (8,0), B (0,6). Right-angle mark at C. Labels: A right, B above, C just BELOW the line at x = 0. "8" under CA, "6" just right of CB (inside the wet circle), "10" outside AB (only from sol1-corner L3).
- Wet circle: center M (0,3), radius 3. It touches CA at C (0,0); its top is B. Sprinkler icon/dot at M.
- Pad: center P (4, 4/3), radius 4/3. Touches CA at (4,0), AB at (4.8, 2.4), wet circle at J (36/13, 24/13) ≈ (2.769, 1.846), which lies on segment MP.
- Three-side circle: center I (2,2), radius 2. Touches CA at (2,0), CB at (0,2), AB at (3.2, 3.6).
- View: x −3.4..8.8, y −0.9..6.6; ~100 px/unit full width, ~72 px/unit as a left figure with rows on the right.
- Right triangle for the distance: M (0,3), corner Q (0, 4/3), P (4, 4/3). Legs 8 − 3r (across) and 3 − r (down), long side MP.

## Scenes (L0 = first line)
**intro** full-width figure from frame 0. L0: sprinkler drops arc out from M and the wet circle fills blue. L1: the pad outlines in green with "r = ?"; its three touch dots pulse.
**question** full prompt card (KaTeX) beside the figure, up at the scene's first frame. L0: triangle strokes, 90° mark, 8, 6. L1: pad glows, touch dots on CA and AB. L2: wet circle glows with CB drawn as its diameter, J pulses, the goal underlines. L3: calm. L4: choices A–C. L5: D–E.
**asked** L0: three touch dots light one by one with chips "CA", "AB", "wet circle"; then a radius of the pad is labelled r, "goal: r" (draw it at a neutral angle, not to a touch point).
**try1** Countdown 5; question, figure, choices visible.
**sol1-corner** wet circle and pad fade out; only the triangle.
- L0: a purple circle in corner A touching CA and AB, e.g. radius 0.8 at (5.6, 0.8).
- L1: it scales about A (center (8 − 3k, k)), k moving 0.8 → 1.7 → 0.5. No readout, and no pause at 4/3. Dashed line from A through the centers.
- L2: it settles at k = 2, touching all three sides (dots at the three touch points).
- L3: "10" on AB with row "8² + 6² = 100 = 10²"; three slices I–A–C, I–C–B, I–A–B tinted differently.
- L4: a radius to each side, each with a right-angle mark, labelled R. Row "slice = ½ × side × R".
- L5: row "Area = ½(8 + 6 + 10) × R = 12R".
- L6: row "Area = ½ × 8 × 6 = 24", then "12R = 24", "R = 2".
- L7: small square C, (2,0), I, (0,2) highlights; brackets under CA: "2" from C, "6" from A (8 − 2 = 6).
- L8: "radius 2 → 6 from A", "radius r → 3r from A" (pin the second one, green). A smaller ghost copy shows r and 3r.
**sol1-equation** figure left, rows right. The wet circle and pad return.
- L0: pad radius straight down to CA = r; bracket from its touch point to A = 3r.
- L1: P labelled; bracket from C to the touch point = 8 − 3r; "P: 8 − 3r right, r up".
- L2: M labelled, brackets CM = 3 and MB = 3; "M: 0 right, 3 up".
- L3: line M → J → P draws, MJ = 3 and JP = r; row "MP = 3 + r".
- L4: right triangle M–Q–P fills, legs "8 − 3r" and "3 − r" (show 3 down to height r).
- L5: row "(8 − 3r)² + (3 − r)² = (3 + r)²".
**sol1-solve** rows, one at a time; small labelled triangle stays left.
- L0: (8 − 3r)² = (3 + r)² − (3 − r)², then "= (9 + 6r + r²) − (9 − 6r + r²)".
- L1: strike both 9s and both r²; "(8 − 3r)² = 12r".
- L2: 64 − 48r + 9r² = 12r, then 9r² − 60r + 64 = 0.
- L3: (3r − 4)(3r − 16) = 0, small note "−48r − 12r = −60r, 4 × 16 = 64".
- L4: two chips "r = 4/3" and "r = 16/3", neutral, no winner yet.
- L5: figure with only the purple three-side circle, "biggest that fits: radius 2".
- L6: "16/3 = 5⅓ > 5 > 2" gets a red ✗; then 4/3 turns green, badge "C · 4/3", chime, confetti.
- L7: triangle with 12/3, 5/3, 13/3; notes "8 − 3r = 4 = 12/3", "3 − r = 5/3", "3 + r = 13/3", row "5² + 12² = 13²".
**sol2** fresh figure, floor CA drawn thick; 4/3 hidden again.
- L0: M to C = 3 = radius, right angle and touch dot at C.
- L1: both floor touch dots (C and the pad's) glow.
- L2: bracket "gap" on the floor between them; triangle M–Q–P with legs "gap", 3 − r, side 3 + r.
- L3: gap² = (3 + r)² − (3 − r)² = 12r ("as before: 9s and r² cancel").
- L4: floor splits into "gap = √(12r)" and "3r"; row "√(12r) + 3r = 8".
- L5: "u = √(3r)". L6: "3r = u²", "√(12r) = √(4 · 3r) = 2u", then "u² + 2u = 8".
- L7: "u² + 2u + 1 = 9", "(u + 1)² = 9". Optional square picture: u by u, two u-by-1 strips, a 1 by 1 corner.
- L8: "u + 1 = 3" (✗ "u + 1 = −3 → u = −4 < 0"), "u = 2", "3r = u² = 4", "r = 4/3 ✓", chime.
- L9: chips "both circles rest on one line → gap + rest = whole" / "otherwise → coordinates".
**traps** one card at a time, letter + value in red.
- L0: circle radius 2 at (2,2) over the wet circle, overlap red; "MP² = 2² + 1² = 5, touching needs (3 + 2)² = 25".
- L1: zoomed-out figure (x −14..9, y −1..11.5): circle radius 16/3 at (−8, 16/3), touching line CA extended and line AB extended (dashed extensions), and touching the wet circle from the left.
- L2: circle radius 1 at (5, 1); legs 5 and 2: "MP² = 5² + 2² = 29", "needs (3 + 1)² = 16", gap marked red.
- L3: circle radius 6/5 at (4.4, 1.2); "MP² = 4.4² + 1.8² = 22.6", "needs 4.2² = 17.64", smaller gap marked red.
**variant** same triangle. Wet circle center M′ (4,0), radius 4, whole circle (y −4..4, through C and A; it pokes past AB). Use a view x −0.8..8.8, y −4.4..6.6 (~72 px/unit). Question text on screen, including "a circle INSIDE the triangle". L0: new wet circle, radius 4. L1: pad in corner B as a dashed green circle with "?" drawn NOT to scale, e.g. radius 0.7 at (0.7, 4.6), note "not to scale"; touch chips CB, AB, wet circle.
**try2** Countdown 5; question visible.
**variant-answer** keep the sketch until L5.
- L0: purple circle (2,2) radius 2; brackets on CB: 2 from C, 4 from B. L1: "radius 2 → 4 from B", "radius r → 2r from B".
- L2: CB is the floor: the wet circle touches it at C. "gap² = (4 + r)² − (4 − r)² = 16r".
- L3: "gap = 4√r", CB splits: "2r + 4√r = 6".
- L4: "r + 2√r = 3", "u = √r", "u² + 2u = 3".
- L5: "(u + 1)² = 4", "u = 1", "r = u² = 1", badge "1", chime. The sketch becomes the true pad: center (1,4), radius 1, touching CB at (0,4), AB at (1.6, 4.8), the wet circle at (1.6, 3.2).
- L6: right triangle (4,0), (1,0), (1,4): legs 3 and 4, long side 5; "5 = 4 + 1 ✓".
**recap** L0: circle sliding in corner A along the dashed line, "radius r → 3r from A" (same scaling as sol1-corner). L1: main figure with MP = 3 + r, chip "does it fit?". L2: `<SignOff text="Happy solving!" />`.

## Thumb
Hook "Think it's 2?" ("2?" in red), chip "AMC 10 Practice". Figure: triangle, whole wet circle in blue with a sprinkler dot at M, green pad at its true size with a big white "?" inside. Side labels 8 and 6 ≥ 64 px. No 4/3, no equations, no choices.

Title + thumb pairs considered:
1. "How Big Is the Dry Corner Circle? | AMC 10 Tangent Circles" + "Think it's 2?" (chosen: the question and the trap in one unit, with the search words "tangent circles")
2. "A Sprinkler Meets a Tangent Circle | AMC 10 Geometry" + "Stay dry!" (runner-up: no question to answer)
3. "Tucked Between 2 Fences: How Big? | AMC 10 Geometry" + "Stay dry!"
4. "One Circle, Three Touches | AMC 10 Geometry" + "Not 2!"
5. "This Equation Gives 2 Circles | AMC 10 Geometry" + "Which fits?"

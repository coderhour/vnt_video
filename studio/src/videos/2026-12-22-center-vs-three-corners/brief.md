# Brief: 2026-12-22-center-vs-three-corners

Question `amc_practice_amc10_geometry_template:c5-141` (AMC 10, level 4). Answer **C, 3√3/(4π) ≈ 0.4135**.
Hook pattern: **surprise** ("the corners win MORE than half the circle": true, corners' share = 1 − 0.4135 ≈ 58.6%).
Title: "Center vs 3 Corners: Who's Closer? | AMC 10 Probability". **Thumb hook: "Does O Get Half?"** (no word shared with the title).
Title pairs considered: "Center vs 3 Corners: Who's Closer?" / "Does O Get Half?" (chosen: names from the problem + a contest framing, and the thumb adds the hook's claim); "Closer to the Center Than Any Corner? | AMC 10 Geometry" / "Find O's Zone" (runner-up: plainer, no tension); "Random Point in a Circle: Closer to O?" / "3 Rivals, 1 Center"; "3 Corners Steal Half the Circle?!" / "Where Does O Win?"; "The Hidden Flipped Triangle" / "Closer to O?" (spoils the method).
Sign-off: "See you at the next one!" (`SignOff text="See you at the next one!"`). 60 lines. `verify.py` asserts everything below.
Not a duplicate: nearest videos are `2026-12-14-closer-to-center` (AMC 8, square + midpoint, answer 7/16) and
`2026-12-21-cube-center-twelve-rivals` (3D cube); this one's twist (zone = the inscribed triangle flipped, touching the circle) is new.

## Figure (maths coords, y up; one unit = 150 px, O at screen ≈ (560, 470), radius 2 units = 300 px)
- Circle: center O (0,0), radius 2. Corners (upright triangle, as in the bank figure): A (0, 2) top, B (−√3, −1) ≈ (−1.732, −1), C (√3, −1).
  Label A, B, C outside the circle-points, O just right-below the dot. Labels ≥ 48 px.
- Bisector of OA: horizontal line y = 1 (midpoint of OA = (0,1)). Bisector of OB: through (−√3, 1) and (0, −2). Bisector of OC: through (√3, 1) and (0, −2).
- O's zone = flipped triangle A' (0, −2), B' (√3, 1), C' (−√3, 1) (A' opposite A, etc.). Its corners are ON the circle.
  Draw the bisector lines extended ~0.5 unit beyond the circle (not stopping at it) so the figure doesn't pre-announce "corners on the circle" before line "Two is the radius!".
- Colors: O / O's zone green `#0cc281`, rivals A, B, C and their zones soft red/neutral, lines purple `#7b61ff`, traps `#ef4343`.
- Right panel (x ≥ 1000) for equation rows (KaTeX ≥ 48 px, `\dfrac`); stage above y ≈ 860.
- Nothing misleading: the triangle is genuinely equilateral and inscribed; BC is at y = −1 (1 unit from O), genuinely perpendicular to OA.

## Global rules
- Never show 3√3/(4π) highlighted as correct, "41%" or choice C marked before sol1-area line 5 ("So the probability is…").
- Never draw the flipped triangle as a finished filled zone before sol1-three-lines line 3 ("box in a triangle").
- Don't call out "corners on the circle" (pulse) before sol1-corners line 3 ("Two is the radius!").
- In the intro, don't show any number for O's share (the hook only claims corners > half).
- Every spoken number on screen: radius 2, distance 1, 1 + 2 = 3, √3, 2√3, 3√3, 4π, etc.

## Scenes
1. **intro** (chapter "The question", ≤ 8 s): figure on screen from frame 0. A random dot pulses inside; dashed lines from it to O (green) and to A, B, C (red), like a tug-of-war. Line 1: "MORE than half" pill on the corners' side (no shading of the real zone, no numbers). Line 2: "?" over O.
2. **question**: full question card by ~8 s with the figure (bank figure: circle, inscribed equilateral triangle, O). Line 5–6: choice row A–E in KaTeX: 3√3/(16π), 1/4, 3√3/(4π), 1 − 3√3/(4π), 2/3 + √3/(4π) (line 5 reads A–C, line 6 D–E; light up each as read). Line 7: "Hi, I'm Vantee." (name line, nothing new).
3. **asked**: line 1: label corners A, B, C in red, chip "3 rivals". Line 2: goal row "P = (area where O beats all three) / (area of circle)".
4. **try1** (pause, hold 5): `<Countdown seconds={5}>`, question + figure still visible.
5. **sol1-one-rival** (chapter "Solution 1: Perpendicular bisectors"): line 1: tag "radius 2" on a radius (O to A). Line 2: hide B, C (fade to 20%); a probe dot slides along y = 1 with equal-length ticks to O and A. Line 3: draw the purple line y = 1 with a right-angle mark at (0,1) and midpoint ticks on OA. Line 4: shade O's side (below y = 1) faint green, A's side (above) faint red. Line 5: brace "2" on OA, "1" from O to the line.
6. **sol1-three-lines**: line 1: draw bisectors of OB and OC (each with right-angle mark at the midpoints (−√3/2, −1/2), (√3/2, −1/2)). Line 2: "1" on each perpendicular from O; each corner's side shades faint red. Line 3: fill the enclosed triangle green (the zone), label "O wins". Line 4: rotate the whole picture 120° about O (smooth, it maps to itself; ghost stays aligned). Line 5: tick marks on the zone's 3 sides = equilateral; O at its center.
7. **sol1-corners**: line 1: draw one median of the zone (from A' (0,−2) up through O to (0,1)); mark O→side = 1, O→corner = 2 ("2 : 1"). Line 2: row "O to side = 1 → O to corner = 2"; radius-2 ticks from O to the three zone corners. Line 3: pulse the zone corners A', B', C' on the circle (the aha beat, soft chime at line end). Line 4: ghost the original triangle ABC with it: same triangle, upside down (Star-of-David look).
8. **sol1-area**: line 1: height bar from top side (y = 1) to A' (0, −2): "1 + 2 = 3". Line 2: right triangle O, (0,1), B' (√3, 1) highlighted: legs 1 and √3, hypotenuse 2; row √(2² − 1²) = √3. Line 3: rows "side = 2√3", "Area = ½ × 2√3 × 3". Line 4: "= 3√3"; circle area "π × 2² = 4π". Line 5: big fraction 3√3/(4π) ≈ 0.41 (41%). Line 6: choice C chip lights green, `Answer` + chime at line end.
9. **sol2-flip** (chapter "Solution 2: Flip the triangle"): clean figure, ABC only. Line 2: highlight OA and side BC (y = −1), right-angle mark where OA's extension meets BC at (0,−1). Line 3: "1" from O to BC. Line 4: rotate triangle ABC 180° about O (ghost of the original stays faint). Line 5: rotated BC lands on y = 1 (above O, on A's side), right-angle mark at (0,1). Line 6: midpoint tick on OA at (0,1) + "perpendicular bisector!" label; the line matches sol1's purple line exactly (overlay flash).
10. **sol2-area**: line 1: the flipped triangle turns green = O's zone. Line 2: arrow "same area" between flipped and original. Line 3: split original ABC into OBC, OCA, OAB (three colors). Line 4: on OBC: base BC = 2√3, height 1 (from O to (0,−1)), "area √3". Line 5: "3 × √3 = 3√3", "3√3/(4π)" with a ✓. Line 6: tip card "Pick it when the zone is a shape you know".
11. **traps** (chapter "Common traps"): trap cards with their sums.
   - Lines 1–2 (A): small triangle with CORNERS 1 from O: (0,1), (−√3/2, −1/2), (√3/2, −1/2) drawn red inside; "area 3√3/4", "(3√3/4) / 4π = 3√3/(16π)" ✗, "= ¼ of the answer".
   - Line 3 (B): red disk radius 1 centered at O; "π × 1² / 4π = 1/4" ✗ ("closer to the edge", not to the corners).
   - Line 4 (D): shade the three corner zones red (everything outside the flipped triangle); "1 − 3√3/(4π) ≈ 0.59" ✗ "corners' share".
   - Lines 5–7 (E): only line y = 1; cap above it red (sector from O to (−√3, 1) and (√3, 1), 120°, minus triangle O(−√3,1)(√3,1)); rows "cap = 4π/3 − √3", "O keeps 4π − cap = 8π/3 + √3", "÷ 4π = 2/3 + √3/(4π)" ✗; then line 7 end: B and C flash red "rivals too!".
12. **variant** (chapter "Your turn: a variant"): circle radius 2 with an inscribed square, corners (2,0), (0,2), (−2,0), (0,−2) (diamond orientation), O at center. Question card.
13. **try2** (pause, hold 5): `<Countdown seconds={5}>`, variant still visible. Don't show any bisectors yet.
14. **variant-answer**: line 1: bisectors x = ±1, y = ±1 drawn, zone = axis-aligned square with corners (±1, ±1), side "2". Line 2: "√2" from O to (1,1), a visible gap to the circle ("√2 < 2, inside"). Line 3: "4 / 4π = 1/π ≈ 0.32" answer chip + chime at line end.
15. **recap** (chapter "Recap", ≥ 10 s): line 1: card "closer to P than Q → P's side of the perpendicular bisector" with a mini two-dot sketch. Line 2: three cuts carving the flipped triangle (mini of scene 7). Line 3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Does O Get Half?" at 96 px ("Half?" in red). Figure big: circle, upright inscribed equilateral triangle, O green dot, one random point with dashed lines to O (green) and to the three corners (red). No zone shading, no flipped triangle, no numbers, no choices.

# Brief: 2026-12-01-circles-stacked-in-bowl

Question: amc_practice_amc10_mock_test_template:c3-017 (AMC 10, level 5). Answer: 26 (choice E). Variant answer: 37.
60 narration lines. Hook pattern: trap-first (25). Sign-off: "You have got this!" (`SignOff text="You have got this!"`).
Contract: narration.json + verify.py (`python3 studio/src/videos/2026-12-01-circles-stacked-in-bowl/verify.py`, ~9 s).

## Thumb (chosen title + thumb hook)
- Title: "Stacked Circles in a Parabola: Not 25! | AMC 10 Geometry" (56 chars).
- Thumb hook: **"How High?"** (96 px, no word shared with the title). Chip "AMC 10 Practice".
- Figure: the bowl y = x²/4 with both circles (true coordinates below), C1 labelled "r = 6" (radius segment drawn),
  C2's center as a dot with a big red "?" beside it and a dashed level line to the y-axis. No 26, no axis numbers, no choices.
- Runner-up: "Think It's 25? Circles in a Bowl | AMC 10 Geometry" + thumb "How High?". The chosen one puts the search words
  "circles" and "parabola" in the first 40 chars.

## Shared figure (maths coords, y up, EQUAL scale on both axes, or the circles stop being round and tangent)
- Parabola y = x²/4, draw x in [-12.2, 12.2] (y up to ~37). Suggested map: 20 px/unit, origin at screen (480, 820):
  X = 480 + 20x, Y = 820 - 20y. Top of C2 (y = 36) lands at Y = 100. Right panel x >= 1000 for equation rows.
- C1: center (0, 10), r = 6, touches the parabola at (±√32, 8) ≈ (±5.657, 8). Screen center (480, 620), r 120 px.
- C2: center (0, 26), r = 10, touches the parabola at (±√96, 24) ≈ (±9.798, 24). Screen center (480, 300), r 200 px.
- C1 and C2 touch at (0, 16). The touch points sit 2 units (40 px) BELOW each center: this must be visible, it is the lesson.
- No axis numbers until the answer reveal (a tick at 24/25/26 would give the answer away). Only label O at the origin.
- Colours: C1 primary #0cc281, C2 secondary #7b61ff, parabola #333, traps #ef4343, success #21c45d.

## Scenes
- intro (1 line): figure from frame 0 (parabola + both circles, "r = 6" on C1, "?" at C2's center). On the line, a red
  "25?" chip pops near C2's center, then gets a red strike as "It's wrong" is said.
- question (7 lines): full question card on the right (by ~8 s): y = x²/4, centers on the y-axis, each tangent to the parabola
  at two points, externally tangent, r₁ = 6, C₂ larger, "y-coordinate of the center of C₂?". Line 2: blink the four touch points
  and the y-axis. Line 3: mark the circle-circle touch point and "r = 6". Lines 5–6: choice row (A) 20 (B) 22 (C) 24 (D) 25 (E) 26 (<Choices>).
  Line 7: "Hi, I'm Vantee." own line.
- asked (2 lines): highlight sweep (Mark) on "radius 6" (given) and on "y-coordinate of C₂'s center" (goal); a dashed level
  line from C2's center to the y-axis with "k₂ = ?".
- try1: pause card, <Countdown seconds={5}>, figure still visible.
- sol1-dist (4 lines; chapter "Solution 1: the nearest point"): fade C2 to ghost. L1: C1's center labelled (0, k).
  L2: a point P on the parabola at height y (show at the right-hand side, e.g. at (4, 4)), with "x² = 4y" on the right.
  L3: right triangle from center to P: horizontal leg x (label "x, so x² = 4y"), vertical leg (y − k); row
  "d² = 4y + (y − k)²". L4: show several dashed spokes from the center to the curve (to (0,0), (4,4), (√32, 8), (√48,12)); the
  shortest one is the radius: highlight it at the touch point.
- sol1-square (7 lines): rows on the right, one per line, never skipping:
  L1 "d² = y² − 2ky + 4y + k²"; L2 "d² = (y − k + 2)² + 4k − 4"; L3 underline (…)² ≥ 0, row "smallest d² = 4k − 4";
  L4 "at y = k − 2": on the figure, draw the level line through the center and the touch points 2 below it with a "2" brace (big aha beat).
  L5 rows "4k − 4 = 6² = 36" → "k = 10"; label C1's center (0, 10).
  L6–L7 a small table for k = 10: y = 4 → 16 + 36 = 52; y = 12 → 48 + 4 = 52; y = 8 → 32 + 4 = 36 (green, smallest).
  Show the matching spokes on the figure at heights 4, 8, 12 (screen Y 740, 660, 580). Check: L6 says both 52 rows, L7 the 36 row.
- sol1-stack (8 lines): C2 returns. L1: top of C1 at (0, 16): label "10 + 6 = 16". L2: C2's radius r drawn upward from (0,16)
  to its center, label "center = 16 + r". L3 row "r² = 4(height) − 4". L4 rows "r² = 4(16 + r) − 4" → "r² = 60 + 4r".
  L5 "r² − 4r − 60 = 0". L6 a side note "−10 × 6 = −60, −10 + 6 = −4". L7 "(r − 10)(r + 6) = 0", strike r = −6 ("radius > 0"),
  "r = 10". L8 "16 + 10 = 26": answer reveal on choice E (Answer, chime at END of the line). Only now may the axis show 26.
- sol2-disc (7 lines; chapter "Solution 2: the discriminant"): rows: L1 "x² + (y − k)² = r²"; L2 x² → 4y travels in (morph);
  L3 "y² + (4 − 2k)y + (k² − r²) = 0" (keep it ≤ x 1880; break across two rows if needed); L4 on the figure: the two touch points
  joined by one horizontal line ("one height"); L5 "b² − 4ac = 0"; L6 "(4 − 2k)² − 4(k² − r²) = 0" then
  "16 − 16k + 4k² − 4k² + 4r² = 0" with the k² terms struck (\cancel both) → "16 − 16k + 4r² = 0"; L7 "k = r²/4 + 1" boxed, green
  "same rule" pill.
- sol2-diff (6 lines): L1 on the figure the center-to-center gap brace from (0,10) to (0,26) labelled "6 + r"; row "k₂ − k₁ = r + 6".
  L2 "k₂ − k₁ = (r² − 36)/4" (the +1's cancel: show "(r²/4 + 1) − (36/4 + 1)" first). L3 "(r − 6)(r + 6)/4 = r + 6".
  L4 divide by r + 6 (strike both) → "(r − 6)/4 = 1". L5 "r − 6 = 4, r = 10", "k₂ = 10²/4 + 1 = 26". L6 pill "next radius = +4"
  with a small ladder 6 → 10 (+4).
- traps (6 lines; chapter "Common traps"): one red card per choice, each with its sum:
  D: "10²/4 = 25" and a mini figure with a dashed level line through C2's center and red X's where the level line would meet the
  parabola (the wrong "touch points"); L3 the real touch points 2 below in green, "+1".
  C: "touch height 26 − 2 = 24" (point at (9.8, 24) highlighted). A: "10 + 10 = 20 (forgot the 6)".
  B: "10 + 6 + 6 = 22 (gap 6 + 6)". Choice E (26) green at the end of the scene.
- variant (3 lines; chapter "Your turn: a variant"): new figure, same parabola, three stacked circles with the bottom one
  labelled "r = 4" and the top center "?" (show circles as outlines; their true coords: centers (0,5), (0,17), (0,37), radii 4, 8, 12;
  this is taller: use ~11 px/unit, origin (480, 840), top of the third circle y = 49 → Y ≈ 301; draw the parabola for x in ±14.2 so it reaches y ≈ 50).
  Don't label the upper radii or centers before the answer.
- try2: pause card, <Countdown seconds={5}>.
- variant-answer (4 lines): L1 "4²/4 + 1 = 5". L2 radii 4 → 8 → 12 (+4 each). L3 "12²/4 + 1 = 36 + 1 = 37" (answer, chime).
  L4 stack check on the y-axis: 5 + 4 + 8 + 8 + 12 = 37, each piece a coloured segment along the axis.
- recap (3 lines; chapter "Recap"): key idea card: "A circle touches a curve where the curve is closest to its center."
  and "y = x²/4: center = r²/4 + 1". L3 SignOff text "You have got this!".

## Wrong-choice sums (all checked in verify.py)
A 20 = 10 + 10 · B 22 = 10 + 2·6 · C 24 = 26 − 2 · D 25 = 10²/4 · E 26 = 10²/4 + 1 (correct).

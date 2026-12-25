# Builder brief: 2026-12-24-growing-circle-four-hits

Question `amc_practice_amc10_algebra_template:c1-614` (AMC 10, level 4): For how many positive integers r do the circle x² + y² = r² and the parabola y = x² − 9 meet at exactly four points? Choices A 5, **B 6** (correct_index 1), C 7, D 8, E 9.
Answer **6** (r = 3, …, 8). Variant (y = x² − 6): **3** (r = 3, 4, 5). `verify.py` asserts every number. 59 lines; `caption_digits` + `captions` map.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in meta.json with the chapter lines from tts.py.
Hook pattern: **guess first**, as assigned. Sign-off: `<SignOff start={at(scene, 3, 0.1)} text="Keep exploring!" />` (4th recap line; `at` is 0-based).
Duplicate check: no existing video or 2026-12-24 brief has a circle-meets-parabola count (`circle-in-parabola-lens`, `circles-stacked-in-bowl` are tangent-circle problems).

Title: "Circle Meets Parabola 4 Times: How Many? | AMC 10 Algebra". Thumb hook: **"Just Touching?"** ("Touching?" in red `#ef4343`).
Pairs considered: (1) chosen; (2) "This Circle Hits a Curve 4 Times | AMC 10 Algebra" / "Five or More?"; (3) "Grow the Circle: Which Sizes Work? | AMC 10 Algebra" / "4 Hits?"; (4) "Radius 3: Touch or Cross? | AMC 10 Algebra" / "Zoom In!"; (5) "Circle vs Parabola: Count the r | AMC 10 Algebra" / "Looks Tangent?".
(1) beat (4): it carries the search words "circle" and "parabola", and the thumb still names the radius-3 trap.

Line numbers below are 1-based inside each scene.

## Figures
All curves come from the formulas, y up, EQUAL scale on both axes. The origin is not the vertex: label the axes.
- **WIDE** (r up to 10): about 37 px per unit, y from −10.3 to 10.3 (about 762 px tall), x from −10.3 to 10.3. Keep it above screen y = 860. Clip the parabola at the window; it leaves the top at x ≈ ±4.4.
- **MEDIUM** (r = 1 to 5): about 68 px per unit, y from −9.4 to 1.8 shows the bottom; for r = 5 use WIDE. When in doubt use WIDE.
- **ZOOM** (radius 3): window x 2.72 to 3.12, y −1.25 to 0.25, equal scale, about 500 px per unit (200 × 750 px panel, in a lens frame linked to the WIDE spot by two thin lines). Curve strokes at most 5 px. At height −½ the circle is only 0.043 units outside the parabola (about 21 px): do not exaggerate it, the gap is visible at this scale.
- Parabola purple `#7b61ff`, circle green `#0cc281`, meeting points as dark round dots. Dots are computed, never placed by eye.
- Meeting heights: y = (−1 ± √(4r² − 35))/2, x = ±√(y + 9), valid only for y ≥ −9.
  - r = 3: (±3, 0), (±2.828, −1). r = 4: y ≈ 2.193, −3.193. r = 5: 3.531, −4.531. r = 6: 4.720, −5.720. r = 7: 5.844, −6.844. r = 8: 6.933, −7.933.
  - r = 9: (±4.123, 8) and (0, −9): three points. r = 10: (±4.249, 9.052): two points. r = 1, 2: none, the circle floats inside the bowl.
- **HEIGHT GRAPH** (used in sol1-small L1–L2 and sol1-count): horizontal axis = height y from −9 to 9, vertical axis = r² from 0 to 90. Plot r² = y² + y + 9 only for y ≥ −9 (closed dot at (−9, 81)). Lowest point (−½, 8¾). Title it "r² at each height" so nobody mistakes it for the question's parabola; use a third color (amber).

## Never show X before line Y
- The count 6, the list 3…8 or a highlighted choice B: not before sol1-count (list L2, count L3). The plain choices row in `question` / `try1` is fine.
- The number of points at any named radius: not before its own line (r = 2 at sol1-small L3, r = 3 at sol1-zoom L2–L3, r = 9 at sol1-big L2). The intro and question figure uses r = 5 with NO radius label.
- 8¾ not before sol1-small L2. "r < 9" not before sol1-big. A running circle animation must never carry a counter of working radii.
- Whole-number steps only: the circle goes r = 1 → 2 → 3 by a cut or a short crossfade, not a tween with dots on it.
- Variant: 5¾, 36 and the list 3, 4, 5 not before variant-sol L2, L3, L4.

## Scenes
- **intro**: frame 0 = WIDE figure, parabola + r = 5 circle + 4 dots. L1: the dots pulse one at a time. L2: two chips "5" and "more than 5" with a "?".
- **question**: full question card left, WIDE figure right. L1 circle and "x² + y² = r²"; L2 parabola and "y = x² − 9"; L3 "exactly four points" marked, dots pulse; L4 choices A–E; L5 name line, calm. The full question text is on screen from L1.
- **asked**: L1 ring the vertex (0, −9), label "height −9". L2 radius arm from the origin labeled r; faint circles r = 1, 2, 3 (no dots); goal pill "count every r with 4 points".
- **try1**: question and figure stay visible, Countdown 5.
- **sol1-mirror**: WIDE, r = 5. L1 dashed y-axis as a mirror. L2 a dashed level segment joins the right dot to its left twin (upper pair, then lower pair); at "bottom" ring the vertex, tag "no twin". L3 two level lines, tags "height 1" and "height 2", rule card "4 points = 2 heights, both above −9".
- **sol1-combine**: rows. L1 "y = x² − 9" then "x² = y + 9". L2 in "x² + y² = r²" the term x² is swapped for the moving (y + 9): "y + 9 + y² = r²", then tidy "r² = y² + y + 9" (hold).
- **sol1-table**: formula r² = y² + y + 9 pinned on top. 3-column table: upper height | lower height | r². L1 row 0, −1 → 9, with the working "0 + 0 + 9" and "1 − 1 + 9". L2 rows 1, −2 → 11 ("1 + 1 + 9", "4 − 2 + 9") and 2, −3 → 15 ("4 + 2 + 9", "9 − 3 + 9"). L3 a vertical number line of heights with arcs joining each pair, centre mark −½. L4 rows 3,−4→21; 4,−5→29; 5,−6→39; 6,−7→51; 7,−8→65 fill in fast (gray), then 8, −9 → 81 lands bold, "−9 = bottom" tag. Working for the last row: "64 + 8 + 9", "81 − 9 + 9". r² values are not radii: label the column r², and do not mark any row as a working radius.
- **sol1-small**: L1 HEIGHT GRAPH draws, marker drops to y = −½. L2 "¼ − ½ + 9 = 8¾", plus the reason row "y² + y + 9 = (y + ½)² + 8¾, and a square is never below 0". L3 "2² = 4 < 8¾" with the r = 2 circle inside the bowl, no dots, "misses". L4 "3² = 9 > 8¾" with a check.
- **sol1-zoom**: L1 WIDE r = 3; ring the spot near (3, 0), "just a touch?"; lens opens to ZOOM. L2 dots at (3, 0) and (√8, −1) land on their words, labels "height 0", "height −1". L3 lens closes; left twins appear, "r = 3: 4 points". This is the aha beat: give it the strongest motion.
- **sol1-big**: WIDE r = 9. L1 levels y = 8 and y = −9. L2 two dots at height 8, one dot at the bottom, "2 + 1 = 3 points", red cross. L3 r = 10: only the two upper dots, "the lower height would be below −9: off the curve".
- **sol1-count**: L1 HEIGHT GRAPH with dashed lines at 8¾ and 81, band between them shaded, row "8¾ < r² < 81". L2 level lines 9, 16, 25, 36, 49, 64 enter one per number, each cutting the graph at two dots (heights need not be whole), chips 3…8. L3 Answer B: 6, chime at line end.
- **sol2-setup**: rows. L1 "r² = y² + y + 9" → "y² + y + (9 − r²) = 0". L2 "y = \dfrac{-1 ± \sqrt{\,?\,}}{2}" (a = 1, b = 1, c = 9 − r² tag). L3 "? = 1 − 4(9 − r²)". L4 "= 1 − 36 + 4r² = 4r² − 35", then the full formula.
- **sol2-tests**: L1 "Test 1: two heights → 4r² − 35 > 0 → 4r² > 35". L2 "r = 2: 4·4 = 16 ✗", "r = 3: 4·9 = 36 ✓", "r ≥ 3". L3 "Test 2: \dfrac{-1 − \sqrt{4r² − 35}}{2} > −9". L4 rows "−1 − √(4r² − 35) > −18", "−√(4r² − 35) > −17", "√(4r² − 35) < 17" (sign flips, inequality turns: highlight it). L5 "4r² − 35 < 289". L6 "4r² < 324", "r² < 81", "r < 9".
- **sol2-end**: chips 3 4 5 6 7 8, "6 values" with a check; second half pill "use it when the table isn't neat".
- **traps** (red cards, one per line, mini figure each): A "r = 3 thrown out: 4, 5, 6, 7, 8 → 5" + small ZOOM, "9 > 8¾, so r = 3 stays". C "3, 4, …, 9 → 7" + r = 9 figure, "3 points". D "1, 2, …, 8 → 8" + r = 1 and 2 circles inside the bowl, "0 points". E "1, 2, …, 9 → 9", strike 1, 2 and 9.
- **variant / try2**: figure with y = x² − 6 (vertex (0, −6)), about 58 px per unit, y from −6.5 to 6.5; one circle r = 4 WITHOUT dots, radius labeled "r = ?". Full variant text on the card. Countdown 5 in try2.
- **variant-sol**: L1 "x² = y + 6", "r² = y² + y + 6". L2 "¼ − ½ + 6 = 5¾". L3 "36 − 6 + 6 = 36", "r = 6 gives 3 points". L4 "5¾ < r² < 36", "2² = 4 ✗", then 9, 16, 25 → r = 3, 4, 5; figure shows the three circles one at a time with 4 dots each. L5 "3", chime at line end.
- **recap**: L1 "2 equations → 1 equation in y". L2 WIDE r = 9: twins at height 8, one point at the bottom. L3 the r = 3 lens, "9 > 8¾". L4 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook "Just Touching?" at 96 px, "Touching?" red. Figure: r = 3 circle and the parabola, large, cropped to y from −5 to 4, thick strokes, a red ring around the spot near (3, −½) with a "?". No radius label, no dots, no equations, no 6.

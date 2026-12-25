# Builder brief: 2026-12-25-random-box-grabs-corner

Question: `amc_practice_amc10_counting_template:c1-354` (AMC 10, level 4)
Prompt: A rectangle is chosen at random from all the rectangles in a \(4\times 4\) grid of unit squares. Squares count as rectangles. What is the probability that it contains at least one of the four corner squares of the grid?
Choices: A 9/25, B 47/100, **C 49/100 (correct)**, D 13/25, E 16/25. The bank figure is the grid with its corner squares shaded gray.
Core trick: inclusion-exclusion over four corners (64 − 18 + 4 − 1), or (row block touches the outside) × (column block touches the outside) = 7 × 7.
Variant (3 rows × 5 columns) = 45/90 = **1/2**.

Hook: "which is bigger / guess first" (as assigned): catch or miss? Paid off in sol1-fix L6 (49 catch, 51 miss). Sign-off: "Now go try the variant again without me!".
Contract: `narration.json` + `verify.py` (asserts every number here). L0 = first line of a scene.
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the lines tts.py prints. The `captions` overrides are keyed by line text: if you reword one of those lines, change its key too.
Related, not duplicates: `2026-11-29-rectangles-dodge-corners` (AMC 8: TWO opposite corners, one overlap) and `2026-11-29-cover-middle-squares` (AMC 8: the four MIDDLE squares, rows × columns). This one needs pairs, triples and the group of four.

## Figure G (4 × 4 grid)
- Maths coordinates: columns x 0–4 left to right, rows y 0–4 TOP to BOTTOM. Row 1 is the top row. Everything square and to scale.
- Left panel: 160 px per unit, so 640 × 640; left edge x = 120, top y = 150, bottom y = 790. Right panel for sums x 860–1880, digits ≥ 48 px, one idea per row, `\dfrac`.
- Corner squares: (col, row) = (1,1), (4,1), (1,4), (4,4), soft gray with a purple tint. They stay shaded in every scene with this grid.
- A chosen rectangle = 8 px outline exactly on the grid lines plus a light fill (corner squares still visible through it). Green outline = catches a corner, dark ink = undecided, red = misses.
- Show one rectangle at a time. Moving sides step from grid line to grid line (never a tween through half squares); at most 4 faint ghosts.

## Figure V (variant, 3 rows × 5 columns)
- 150 px per unit, 750 × 450; left edge x = 80, top y = 240. Corner squares (1,1), (5,1), (1,3), (5,3) shaded the same way.

## Never show X before Y
- 49 or 49/100 as the answer (or C highlighted): not before sol1-fix L5. On the choice row it is one plain chip among five. "51" not before sol1-fix L6.
- 64: not before sol1-corner L3. 18 and 46: not before sol1-overlap L4. "+4" / "−1": not before sol1-fix L2 / L3.
- The choices over 100 (36, 47, 49, 52, 64): not before traps L0.
- The random rectangles in the intro carry no running tally (it would hint at the ratio).
- 7 not before sol2-count L2. In the variant, 5, 9, 45, 90 and 1/2 only on the line that says them.

## Scenes
- **intro** (frame 0 = figure G, centred, big, corners shaded): L0 one ink rectangle hops between four spots: columns 2–3 rows 2–3 (miss), columns 1–2 rows 1–3 (catch), columns 2–4 rows 2–2 (miss), columns 3–4 rows 3–4 (catch); no verdict labels. L1 two pills "CATCH" and "MISS" with a "?" between.
- **question**: full prompt card and figure G up from L0. L1 corners pulse once, side labels "4" and "4". L2 three example rectangles in turn, the last a 1 × 1 square tagged "counts too". L3 Mark sweep on "at least one". L4–L5 choice chips A–E as read, fractions with `\dfrac`.
- **asked**: L0 trace the grid lines, then three examples: one corner (columns 1–2, rows 1–2) "1", two corners (columns 1–4, rows 1–2) "2", whole grid "4". Do not show a "3" example: none exists. L1 goal row "catchers / all rectangles = ? / ?".
- **try1**: pause card, `<Countdown seconds={5}>`, prompt and figure visible.
- **sol1-total**: L0 the five up-and-down lines light with dots 1–5 above them; one pair glows. L1 arcs from line 1 to the four lines on its right, then 3, 2, 1: "4 + 3 + 2 + 1 = 10". L2 same for the across lines "10", then "10 × 10 = 100".
- **sol1-corner**: L0 only the top-left square bright, the other three dimmed. L1 the left and top sides of a rectangle lock (small lock icons) on x = 0 and y = 0. L2 right side steps through x = 1, 2, 3, 4 and bottom side through y = 1, 2, 3, 4, landing dots on each line; "4 × 4 = 16". L3 each corner gets a "16" tag in turn; "16 + 16 + 16 + 16 = 64".
- **sol1-overlap**: L0 a columns 1–4 rows 1–2 rectangle with counter "2×", then six mini pair icons (4 side pairs, 2 diagonal pairs). L1 rectangle locked on left, top, right; bottom steps y = 1, 2, 3, 4, counter ×1 to ×4. L2 the four side-pair icons each get "4": "4 × 4 = 16" (top, bottom, left, right edge). L3 the two diagonal icons light, whole grid outlined, "1" and "1". L4 "16 + 2 = 18", then "64 − 18 = 46".
- **sol1-fix**: a tally strip "whole grid counted:" under the figure. L0 whole grid outlined, its four corners pulse. L1 tally "+4", "−6", "= −2" in red. L2 four mini icons, each leaving one corner out (this shows why there are four groups), each tagged "1"; row "+ 4". L3 one icon with all four corners; row "− 1". L4 tally "4 − 6 + 4 − 1 = 1", green check. L5 "46 + 4 − 1 =", then 49 at the END of the line, with the chime. L6 "49/100", chip C green, small bar "catch 49 | miss 51" to scale.
- **sol2-blocks**: L0 rows 2–4 tint blue across the grid, columns 3–4 tint yellow, their crossing gets the rectangle outline. L1 outside rows (1 and 4) get tags "outside", then outside columns (1 and 4); corner squares glow at the crossings. L2 rule card "catches a corner = rows reach the outside AND columns reach the outside". L3 the L0 blocks again: bottom row and right column flash and cross at the bottom-right corner square. **Aha beat.**
- **sol2-count**: L0 ten small row-block bars (each a 4-tall strip with its block filled): four of height 1, three of height 2, two of height 3, one of height 4; "10". L1 the three inside bars (row 2; row 3; rows 2–3) turn red as named. L2 "10 − 3 = 7", the other seven go green. L3 the strip turns sideways for columns, "7", then "7 × 7 = 49", "49/100" and a check. L4 tip card "rows and columns chosen separately → multiply".
- **traps** (red cards, one at a time, mini figure): L0 table A–E: 9/25 = 36/100, 47/100, 49/100, 13/25 = 52/100, 16/25 = 64/100. L1 E "16 + 16 + 16 + 16 = 64", tag "overlaps not fixed". L2 A "100 − 64 = 36". L3 A again: "exactly 1 corner: 4 × 9 = 36" (right side stops at 1, 2, 3 and so does the bottom), plus a two-corner rectangle and the whole grid "left out". L4 B "64 − 18 + 1 = 47". L5 tally "−2 + 3 = 1", so "46 + 3 = 49". L6 D "exactly 2 corners: 4 edges × 3 = 12" (each edge's 4 minus the whole grid), "64 − 12 = 52". L7 whole grid still "4×", "52 − 3 = 49".
- **variant**: L0 figure V, labels "3 rows" and "5 columns". L1 full question text, "probability = ?".
- **try2**: pause card, `<Countdown seconds={5}>`, figure V and the question visible.
- **variant-ans**: L0 four across lines dotted, "3 + 2 + 1 = 6". L1 the middle-row strip alone goes red, "6 − 1 = 5". L2 six up-and-down lines dotted, "5 + 4 + 3 + 2 + 1 = 15". L3 columns 2–4 bracketed, "3 + 2 + 1 = 6 inside" (three columns have four lines, as in L0), "15 − 6 = 9". L4 "5 × 9 = 45", "6 × 15 = 90". L5 "45/90 =", then "1/2" at the END, chime; bar "catch 45 | miss 45".
- **recap**: L0 "64 − 18 + 4 − 1" with mini icons (one corner, pair, three, four). L1 the 7 × 7 picture: blue row blocks, yellow column blocks. L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Fair Bet?"** (96 px+, "Fair" in purple). Figure: grid G, big, four corner squares shaded, one thick ink rectangle on columns 2–4, rows 2–3 that just misses the corners, and a "?". No numbers, no answer, no choices.

## Title / thumb pairs considered
1. **"Will It Catch a Corner? 4×4 Grid | AMC 10 Probability" + "Fair Bet?"** (chosen)
2. "Random Rectangle: Corner or No Corner? | AMC 10 Probability" + "Better Than Half?" (runner-up)
3. "100 Rectangles, 4 Corners | AMC 10 Counting" + "Hit or Miss?"
4. "Counted 4 Times, Taken Away 6 | AMC 10 Counting" + "Minus Two?!"
5. "Rectangles in a 4×4 Grid | AMC 10 Probability" + "Not 64!"
#1 beats #2 because its hook reads whole in 40 characters and names the grid, and a sibling already uses "Better Than Half?".
Query test: "AMC 10 probability rectangles in a grid", "how many rectangles in a 4 by 4 grid", "inclusion exclusion AMC 10": key words are in the title or the first description lines.

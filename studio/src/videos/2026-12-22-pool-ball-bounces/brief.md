# Builder brief: 2026-12-22-pool-ball-bounces

Question `amc_practice_amc10_geometry_template:c5-106` (AMC 10, level 4). Answer **39 (C)**. Variant (12 by 9 table, same 3:2 direction) answer **15**.
Contract: `narration.json` (60 lines) + `verify.py` (runs, asserts: exact Fraction simulation of the real bounces = unfolding = two-dots count; traps; variant).
Hook pattern: which is bigger / guess first ("fewer than twenty, or more?"). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Thumb hook: **"More Than 20?"** (title: "10 by 7 Pool Table: How Many Bounces? | AMC 10 Geometry"; no shared key word).
Related older video using the same unfolding idea on a triangle: `2026-12-01-mirror-triangle-light` (different shape and counting; not a duplicate). Its Composition may have reusable "flip the shape" animation ideas.

Line numbers below are global, 1-based (L1 = intro line 0, L60 = last recap line).

## Coordinates (maths, y up; convert to screen y-down)
- Real table: (0,0)-(10,0)-(10,7)-(0,7), long sides horizontal, drawn TO SCALE 10:7 (e.g. 60 px/unit = 600x420). Ball starts at bottom-left (0,0). Labels "10" under the bottom side, "7" right of the right side (as in the bank SVG).
- Direction: 3 right for every 2 up (slope 2/3, to scale). Real bounce points (verify.py prints them):
  B1 = (10, 20/3) right side; B2 = (9.5, 7) top side (a very short segment: 0.5 left, 1/3 up); B3 = (0, 2/3) left side; B4 = (1, 0) bottom side.
- Unfolded line: (3s, 2s) for s steps, ends at (210, 140) at s = 70 = 21 tables across x 20 tables up. Grid of copies: vertical lines x = 10k, horizontal y = 7k.
  Full grid aspect 210:140 = 1.5: fit ~1260x840 max at ~6 px/unit (each table ~60x42 px) above y = 860; or show it zoomed (first 3x3 copies big), then zoom out.
  The line passes NEAR some grid corners (e.g. (21,14) is 1 unit right of corner (20,14)) but never through one before (210,140) (asserted). Keep the line thin (2-3 px) so near-misses don't look like hits.
- Variant table 12 by 9 (to scale 4:3), same slope 2/3; unfolded end (108, 72) = 9 tables across x 8 up.
- Pool look: light felt-green table fill (pale, not dark), brown/grey rail, small dark corner pockets are fine. White/cream ball. Vantee colours for highlights.

## Scenes
- **intro (L1)**: figure from frame 0: the real table with the ball at (0,0) and the first segment as an arrow (to about (9,6), like the bank SVG). Big chip "Fewer than 20 or more than 20?" with two buttons "< 20" / "> 20". No path beyond the arrow.
- **question (L2-L8)**: full question card + the table figure by ~8 s. L3 highlight "10 by 7" and the side labels; L5 show a small step triangle on the arrow: "3 across, 2 up" (legs labelled 3 and 2); L6 a tiny equal-angle mark sketch at a wall (generic, not a real bounce point); L8 choice row 15 / 20 / 39 / 40 / 41.
- **asked (L9-L10)**: L9 faint zigzag hint (just the first 2 segments, dashed). L10 two pills: "count: hits on a side" (green) and "corner = STOP, not a bounce" (red ring at a corner pocket).
- **try1 (L11)**: pause card, `hold: 5`, `<Countdown seconds={5}>`, question still visible.
- **sol1-trace (L12-L15)**: draw the real path segment by segment on the real table: L12 (0,0)->B1 with "6 2/3" height label at B1 ("6\\tfrac{2}{3}" shown as `6\dfrac{2}{3}`, >= 48 px); L13 B1->B2 (zoom inset if too short to see); L14 B2->B3->B4; a small counter "bounces: 1, 2, 3, 4" (stops at 4). L15 fade the path to a tangle look (still only these 4 bounces drawn; do NOT draw more segments, never a number past 4).
- **sol1-unfold (L16-L21)**: L16 mirror icon / a copy of the table appears beyond the right side. L17 flip animation: the table copy flips across x = 10 (like a page turning), the segment B1->B2 flips with it and lines up with the first segment into ONE straight line. L18 the straight line continues into the copy. L19 more copies tile out (step outward, don't pop all at once) to a grid; the straight line from (0,0) at slope 2/3. L20 pulse each crossing point with a small dot (first few: x=10 at y=20/3, y=7 at x=10.5) and show "crossing = bounce". L21 a ring at a grid corner: "grid corner = stop".
- **sol1-aim (L22-L29)**: right panel with rows. L23 step triangle "1 step = 3 across, 2 up". L24 row "across : up = 3 : 2 → whole number of steps". L25 row "3 × steps = multiple of 10 → steps: 10, 20, 30, …" (list). L26 row "2 × steps = multiple of 7 → steps: 7, 14, 21, …". L27 circle 70 where both lists meet: "70 steps". L28 "70 × 3 = 210 across, 70 × 2 = 140 up". L29 "210 ÷ 10 = 21 tables, 140 ÷ 7 = 20 tables"; zoom out to the full 21 x 20 grid with the line ending at the top-right grid corner (210,140), ring it.
- **sol1-count (L30-L35)**: L30 highlight vertical grid lines in purple with ticks "10, 20, …, 210"; L31 the x = 210 line goes grey ("finish"), counter "upright: 20". L32 horizontal lines in green "7, 14, …, 140", y = 140 greyed, counter "flat: 19". L33 a small "no crossing at a corner" note with one near-miss zoomed (line passes beside, not through). L34 the answer reveal: "20 + 19 = 39" + Answer badge C 39 (chime at the END of the line). L35 small inset: the real table with the ball in the bottom-right pocket; labels "21 odd → right side", "20 even → bottom".
  Keep the two counters SEPARATE; no running total that passes through 39 before L34.
- **sol2 (L36-L44)**: back to the real table. L36 a dot on the bottom edge under the ball (purple); L37 a dot on the left edge level with the ball (green). L38 bottom dot ping-pongs 0↔10, label "an end every 10 across"; L39 side dot 0↔7, "an end every 7 up". L40 both dots at an end together = corner. L41 "70 steps: 210 across, 140 up". L42 "210 ÷ 10 = 21 end-hits", "140 ÷ 7 = 20 end-hits". L43 "(21 − 1) + (20 − 1) = 20 + 19 = 39". L44 "20 off the short sides, 19 off the long sides".
- **traps (L45-L50)**: trap cards (red header, the wrong choice big):
  - A 15 (L45-L46): a 1:1 line (45°) on a mini grid; "70 across = 7 tables, 70 up = 10 tables", "6 + 9 = 15".
  - B 20 (L47-L48): directions swapped (2 along the long side, 3 along the short side; steeper line); "steps: multiple of 5 and of 7 → 35", "70 across = 7 tables, 105 up = 15 tables", "6 + 14 = 20".
  - D 40 (L49): "39 + 1 (the corner)" = 40, the corner pocket marked "stop, not a bounce".
  - E 41 (L50): "39 + 2" = 41, both sides at the corner highlighted.
- **variant (L51-L52)**: 12 by 9 table to scale, ball at bottom-left, same 3-across-2-up step triangle. Question "How many bounces?" Never show 15 (or 36, 9, 8 tables) before L54.
- **try2 (L53)**: pause card, `hold: 5`, `<Countdown seconds={5}>`.
- **variant-sol (L54-L57)**: L54 "3 × steps = multiple of 12 → steps: 4, 8, 12, …"; L55 "2 × steps = multiple of 9 → steps: 9, 18, 27, 36"; L56 circle 36: "108 ÷ 12 = 9 tables, 72 ÷ 9 = 8 tables", small 9 x 8 grid with the line; L57 "8 + 7 = 15" answer badge (chime at line end).
- **recap (L58-L60)**: L58 card "Flip the table, not the ball"; L59 "bounces = grid-line crossings; find the first corner, then count"; L60 SignOff.

## Global rules
- Never show 39 (or a 20 + 19 sum) before L34 except as choice C in the choice row. Never draw the real path past bounce 4.
- Never show 15 for the variant (or its 36 / 9 / 8 numbers) before L54-L57.
- Every number spoken is on screen at that moment ("six and two thirds" = 6⅔ label at L12).
- "Three across, two up" = right and UP on screen (maths y-up figure).

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "More Than 20?" at 96 px ("20" in red). Figure: the 10 by 7 pool table big, ball at bottom-left, the first 4 real bounce segments drawn as a bright dashed path with an arrow at the end, labels 10 and 7. No 39, no choices, no captions.

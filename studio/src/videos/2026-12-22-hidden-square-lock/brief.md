# Builder brief: 2026-12-22-hidden-square-lock

Question `amc_practice_amc10_number_theory_template:c3-013` (AMC 10, level 4): How many ordered pairs of positive integers
(x, y) satisfy x² − 4xy + 5y² = 425? Choices A 6, B 8, C 10, D 12, E 16. Answer **10 (C)**.
`verify.py` asserts everything below (brute force: the 10 pairs (10,13) (19,16) (30,5) (30,19) (35,8) (35,20) (42,13) (45,16)
(45,20) (46,19); the completed square; the 15..20 scan; the y = 1..20 table; the y ≥ 10 sign rule; traps; variant = 7).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: real-world setup (a puzzle lock). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
59 narration lines; `caption_digits: true` + a `captions` map for the math lines are in narration.json.
Duplicate check: nearest are `2026-11-30-square-sum-balance` (a² + b² = 25(a + b), no cross term, no sign twist) and
`2026-12-15-right-triangles-on-65-circle` (lattice points on a circle). Neither has the xy cross term or the "both signs, keep x > 0" check.

Title: "x² − 4xy + 5y² = 425: How Many Pairs? | AMC 10 Number Theory" (60 chars). Thumb hook: **"Think It's 12?"** ("12" in red).
Pairs considered: (1) chosen / "Think It's 12?"; (2) "Two Squares Make 425: How Many Pairs?" / "Hidden Square?" (61+ chars, and
gives the method away); (3) "Think It's 12 Pairs? Check the Signs" / "x² − 4xy + 5y²" (title spends the trap, weak search words);
(4) "The Hidden Square in x² − 4xy + 5y²" / "Only 425?"; (5) "Count the Pairs That Make 425 | AMC 10 Diophantine" / "Spot the Square".
(1) won: the equation itself is what a kid pastes into search, and the thumb names the real trap (12 = both signs everywhere)
without repeating a title word.

## Visual language
- Equation on screen as KaTeX, ≥ 64 px in cards, ≥ 48 px everywhere. Colors: the **square part** (x − 2y)² / the "other
  number" (16, 13, 20 …) = green `#0cc281`; **y** and the leftover y² = purple `#7b61ff`; failing sign / negative x = red `#ef4343`.
- **The lock** (intro, question, Thumb): a rounded padlock (shackle on top), body ~760×420 centered at (960, 470); on its
  face a dark display strip with `x^2 - 4xy + 5y^2` and "= 425" in a lit (green) readout. Two small number wheels "x" and "y"
  below the display showing "?" (never real values). Plain, flat, Vantee colors.
- **Pair table** (sol1-signs, reused in sol2-sign and traps): one row per y value, columns
  `y | other number | x = 2y + it | x = 2y − it | pairs`. Rows in order y = 5, 8, 13, 16, 19, 20:
  5 | 20 | 30 | −10 ✗ | 1;  8 | 19 | 35 | −3 ✗ | 1;  13 | 16 | 42 | 10 | 2;  16 | 13 | 45 | 19 | 2;  19 | 8 | 46 | 30 | 2;  20 | 5 | 45 | 35 | 2.
  Row height ~78 px, table top y ≈ 200 so 6 rows + header end above y ≈ 760; numbers ≥ 48 px. Red ✗ cells for the two negatives.

## Global rules
- Never show "10" as an answer (badge, total, count) before sol1-signs L6. The pair table's "pairs" column stays empty until
  each row is spoken; the running total appears only at L6.
- Never show 12 or 16 as counts before the traps (the Thumb's "12?" is the exception, it's the Thumb only).
- The intro/question lock never shows a real pair or the completed square.
- Variant: never show 7 before variant-answer L4.

## Scenes (L = line index within the scene)
**intro** (lock on screen from frame 0): L0 the display strip glows on "score", readout "= 425" pulses. L1 the two wheels
spin briefly and land on "?" "?", a small "how many (x, y)?" tag appears.
**question**: lock shrinks to the top-left (~0.45 scale); full question card on the right: "How many ordered pairs of positive
integers (x, y) satisfy" + big `x^2 - 4xy + 5y^2 = 425`. L1: the equation's terms highlight left to right with the voice.
L2 name line. L3–L4: choice row A 6 · B 8 · C 10 · D 12 · E 16 (neutral), each lights as spoken.
**asked**: L0 chips "x ≥ 1", "y ≥ 1", "whole numbers". L1 two small tokens "(1, 2)" ≠ "(2, 1)" (just to show ordered; these
are NOT solutions: label them "example" in grey).
**try1** pause: question card + choices, `<Countdown seconds={5}>`.

**sol1-square** (chapter): equation morph, one step per line.
L0 underline x² − 4xy (green). L1 show the row `(x - 2y)^2 = x^2 - 4xy + 4y^2` under it (green box).
L2 split 5y² into 4y² + y²: `x^2 - 4xy + 4y^2 + y^2 = 425`, the 4y² joins the green group, the y² (purple) slides off to the right.
L3 green group collapses into `(x-2y)^2`: final row `(x-2y)^2 + y^2 = 425`, big, boxed. L4 two empty square tiles
"□² + □² = 425" (green tile, purple tile) as the goal.
**sol1-pairs**: left column list of trial rows, built one per line, each row "b² → 425 − b² = r".
L0: a small side note "bigger square > 212 (half of 425)" and "21² = 441 too big" (grey), range tag "15 … 20".
L1 row 20² = 400 → 25 = 5² ✓ (green check). L2 rows 19² = 361 → 64 = 8² ✓ and 16² = 256 → 169 = 13² ✓.
L3 rows 18² = 324 → 101, 17² = 289 → 136, 15² = 225 → 200, each grey ✗. (Display rows in order 20, 19, 18, 17, 16, 15 so the
list reads top-down; only highlight in the spoken order.) L4 three green chips {20, 5}, {19, 8}, {16, 13}. L5 each chip splits
into its two orders: six purple y-chips 5, 8, 13, 16, 19, 20 with the green partner under each.
**sol1-signs**: build the pair table (see above), row by row.
L0 row y = 13: "x − 26 = ±16" written beside it. L1 fill 42 and 10 (both green), pairs = 2. L2 row y = 5: "x − 10 = ±20".
L3 fill 30, and −10 in red with ✗; pairs = 1. L4 row y = 8: show "16 − 19 < 0" in red, fill 35 and −3 ✗; pairs = 1.
L5 rows 16, 19, 20 fill all at once: 45/19, 46/30, 45/35; pairs 2, 2, 2. L6 sum under the pairs column
"2 × 4 + 1 + 1 = 10", green Answer badge "10 (C)" placed right of the table; chime at the END of L6.

**sol2-formula** (chapter): one row per line, right panel stays clean.
L0 `x^2 - (4y)x + (5y^2 - 425) = 0` with labels a = 1, b = −4y, c = 5y² − 425 (small grey). L1 same row read aloud (highlight).
L2 `b^2 - 4ac = 16y^2 - 4(5y^2 - 425)`. L3 `= 16y^2 - 20y^2 + 1700 = 1700 - 4y^2 = 4(425 - y^2)` (show the middle step).
L4 `x = \dfrac{4y \pm 2\sqrt{425 - y^2}}{2} = 2y \pm \sqrt{425 - y^2}` (boxed).
**sol2-scan**: L0 tag "425 − y² must be a perfect square". L1 table y = 1..20 in two columns of ten (y | 425 − y²):
1 424, 2 421, 3 416, 4 409, 5 400, 6 389, 7 376, 8 361, 9 344, 10 325 | 11 304, 12 281, 13 256, 14 229, 15 200, 16 169,
17 136, 18 101, 19 64, 20 25 (≥ 48 px; a scanning highlight bar moves down). L2 the six hits light green with their roots:
400 = 20², 361 = 19², 256 = 16², 169 = 13², 64 = 8², 25 = 5². L3 the six y values fly into a row "5, 8, 13, 16, 19, 20" with a ✓
"same as Solution 1".
**sol2-sign**: L0 `x = 2y - \sqrt{425 - y^2} > 0 ?` L1 `2y > \sqrt{425 - y^2}` → `4y^2 > 425 - y^2`. L2 `5y^2 > 425` → `y^2 > 85`.
L3 a number line 0..20 with a threshold at √85 (between 9 and 10; mark 9² = 81 < 85 < 100 = 10²), "y ≥ 10" shaded green; dots at
5 and 8 red (left of it), 13, 16, 19, 20 green. L4 "1 + 1 + 2 × 4 = 10" (no new badge, a green ✓ "again"). L5 small card
"can't spot the square? → quadratic formula".

**traps** (chapter): red trap card per line, each with its sum, the pair table (mini) on the left as reference.
L0 D "12 = 6 × 2": the two ✗ cells (−10, −3) flash red. L1 A "6 = plus sign only": the four minus-sign pairs (10, 19, 30, 35)
glow as "missed: 4"; card reads "6 + 4 = 10". L2 B "8 = 2 × 4": rows y = 5 and y = 8 greyed out entirely. L3 those rows' plus
cells (30, 5) and (35, 8) pop back green with a check "30² − 4·30·5 + 5·25 = 425" (one check is enough on screen).
L4 E "16 > 12 = 6 y values × 2 signs, the most possible".

**variant** (chapter): card `x^2 - 4xy + 5y^2 = 65`, "how many (x, y), both positive?". **try2**: `<Countdown seconds={5}>`.
**variant-answer**: L0 `(x-2y)^2 + y^2 = 65`, "65 = 64 + 1 = 49 + 16". L1 y-chips 1, 8, 4, 7; rule "minus sign: 5y² > 65 → y² > 13 → y ≥ 4".
Then a 4-row table (y | other | 2y + | 2y − | pairs): 1 | 8 | 10 | −6 ✗ | 1 (L2); 4 | 7 | 15 | 1 | 2 (L3, the "1" gets an
amber ring: "8 − 7 = 1 > 0"); 7 | 4 | 18 | 10 | 2 and 8 | 1 | 17 | 15 | 2 (fill at L4). L4 "1 + 2 × 3 = 7", green badge "7"; chime at END of L4.
**recap** (chapter): L0 two-step card: "① complete the square → sum of two squares". L1 "② both signs, keep x > 0".
L2 SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook **"Think It's 12?"** at 96 px, "12" in red. Figure: the lock (big, right ~55% of the frame) with
`x^2 - 4xy + 5y^2 = 425` on its display and "?" "?" wheels. No answer, no completed square, no choices.

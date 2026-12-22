# Builder brief: 2026-12-21-average-lands-on-dot

Question `amc_practice_amc10_counting_template:c5-062` (AMC 10, level 5): the 25 points (x, y), x, y ∈ {0,1,2,3,4}.
How many ways to choose 3 different points so the average x and the average y are both integers?
Choices A 200, B 232, C 248, D 264, E 296. Answer **248 (C)**. `verify.py` asserts every number below
(brute force 248; 16 + 68 + 68 + 96; 41² = 1681, 1681 − 25 − 168 = 1488, ÷ 6 = 248; traps; variant 804).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: real-world setup (three friends on garden posts; their average spot). Sign-off: "See you at the next one!"
(`<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`).
Title: "Pick 3 of 25 Dots: Is the Average a Dot? | AMC 10 Counting". Thumb hook: **"Think It's 232?"** (232 in red).
60 narration lines; `caption_digits: true` + a `captions` map for the math lines are already in narration.json.
Duplicate check: nearest existing video is `2026-11-16-three-numbers-sum-mult-3` (1-D: 3 numbers from 1–12); this one is the
2-D version (9 boxes, lines of boxes), not a number swap.

## Figure conventions (use everywhere)
- **Grid**: maths plane, y UP. 5 × 5 dots, x = 0..4 left→right, y = 0..4 bottom→top, spacing 110 px, axis numbers 0–4 under
  / left of the grid (≥ 48 px). Suggested origin (left-bottom dot) at screen (260, 760) → top-right dot at (700, 320).
- **Remainder colors** (x remainder on columns, y remainder on rows; same palette both axes):
  remainder 0 → green `#0cc281` (values 0, 3), remainder 1 → purple `#7b61ff` (1, 4), remainder 2 → amber `#f59e0b` (2).
- **Box table** (after the fold): 3 × 3 cells, ~190 px each, columns = x remainder 0, 1, 2 left→right, rows = y remainder
  0, 1, 2 BOTTOM→TOP (same orientation as the grid, so the fold reads as a physical slide). Header "x ÷ 3 remainder" under,
  "y ÷ 3 remainder" left. Box name = (x rem, y rem).
  Box contents (verify.py `box`): (0,0) = (0,0),(0,3),(3,0),(3,3); (1,0) = (1,0),(1,3),(4,0),(4,3); (0,1) = (0,1),(0,4),(3,1),(3,4);
  (1,1) = (1,1),(1,4),(4,1),(4,4); (2,0) = (2,0),(2,3); (2,1) = (2,1),(2,4); (0,2) = (0,2),(3,2); (1,2) = (1,2),(4,2); (2,2) = (2,2).
  Inside a box draw its points as a mini cluster keeping their relative places (x = 0 point left of x = 3, y = 0 below y = 3),
  never overlapping; size badge in the corner: 4 / 4 / 2 bottom row, 4 / 4 / 2 middle row, 2 / 2 / 1 top row.
- **Spread-out patterns** (one box per row and column), 6 total:
  slant A ("one way", y − x constant mod 3): {(0,0),(1,1),(2,2)}, {(0,1),(1,2),(2,0)}, {(0,2),(1,0),(2,1)};
  slant B ("other way", x + y constant mod 3): {(0,2),(1,1),(2,0)}, {(0,0),(1,2),(2,1)}, {(0,1),(1,0),(2,2)}.
  Draw each as its 3 cells tinted + a connecting polyline through the cell centres (wrapped ones are NOT straight lines; don't
  imply they are geometric lines, just highlight the 3 cells).
- Example friends (intro / asked): A (0,0), B (4,1), C (2,2) → x sum 6, y sum 3, average spot (2,1) (a real triangle, not
  collinear; verified). Failing example in `asked`: C moved to (2,3) → y sum 4, 4 ÷ 3 not whole.

## Global rules
- Never show 248 as THE answer, green badge, or highlight choice C before `sol1-lines` line 6. 232 appears as a sum
  (68 + 68 + 96) only from `sol1-lines` line 6 onward and in traps; style neutral.
- No running counter passing through 200 / 232 / 248 / 264 / 296.
- The box table must not appear before `sol1-fold` line 1 (line 0 is the column slide). Spread-out patterns not before
  `sol1-lines` line 0. "41²" not before `sol2-lists` line 4. Variant answer 804 not before `variant-answer` line 4.
- Spoken = shown: every number the voice says is on screen on that line (captions already digit-form).
- Stage above y ≈ 860; KaTeX ≥ 48 px; rows end before x ≈ 1880; chime at END of answer lines.

## Scenes
**intro** (chapter "The question", ≤ 8 s, figure from frame 0): the 5 × 5 grid as garden posts (small post icons or dots).
Line 0: three friend markers (circles labelled A, B, C, colors of your choice NOT the remainder palette, e.g. navy) pop onto
(0,0), (4,1), (2,2). Line 1: thin dashed lines from each friend to the average spot (2,1), a star appears there with a "?"
pulsing above it (don't add a ✓ here).

**question**: question card (KaTeX) by ~8 s: "The 25 points (x, y) with x and y each in {0, 1, 2, 3, 4} are marked. How many ways
are there to choose three different marked points so that the average of their x-coordinates and the average of their
y-coordinates are both integers?" Keep the grid small on the left. Choices row A 200, B 232, C 248, D 264, E 296, each pill
pops on its spoken name (lines 4–5). Line 3 = name line.

**asked**: line 0: chip "group of 3 — order doesn't matter" with {A, B, C} = {C, A, B}. Line 1: two rows next to the grid with
the example friends: "x: 0 + 4 + 2 = 6 → 6 ÷ 3 = 2 ✓", "y: 0 + 1 + 2 = 3 → 3 ÷ 3 = 1 ✓"; then C slides to (2,3) and the y row
becomes "0 + 1 + 3 = 4 → 4 ÷ 3 ✗" (red). Goal box: "x sum and y sum: multiples of 3".

**try1**: pause card, `<Countdown seconds={5}>`, question + choices visible.

**sol1-rule** (chapter "Solution 1: Fold Into Boxes"): line 0: title "remainder ÷ 3". Line 1: under the grid's x-axis the
values 0 1 2 3 4 get remainder tags 0 1 2 0 1 in the palette colors (0 & 3 green, 1 & 4 purple, 2 amber); same tags on the
y-axis. Line 2: right panel, green cards "0+0+0", "1+1+1", "2+2+2" (label "all same") and "0+1+2 = 3" (label "all different").
Line 3: red ✗ cards for all six two-alike sums: 0+0+1 = 1, 0+0+2 = 2, 1+1+0 = 2, 1+1+2 = 4, 2+2+0 = 4, 2+2+1 = 5 (Mark the
spoken 1+1+2 = 4). Line 4: rule sticky "all the same OR all different" — keep it pinned top-right through sol2-fix.

**sol1-fold**: line 0: the columns x = 3 and x = 4 slide LEFT by 3 units onto columns x = 0 and x = 1 (dots form side-by-side
pairs; draw them nudged so none overlap). Line 1: rows y = 3 and y = 4 slide DOWN onto y = 0 and y = 1; the result settles into
the 3 × 3 box table (layout above), headers 0 1 2. Line 2: ring box (0,0) and label its 4 points (0,0), (3,0), (0,3), (3,3);
show "2 × 2 = 4" (x is 0 or 3, y is 0 or 3). Line 3: size badges appear on all nine boxes (4, 4, 2 / 4, 4, 2 / 2, 2, 1);
Mark the 2s and then the single 1 at (2,2). Small check under the table: "4·4 + 4·2 + 1 = 25".

**sol1-cases**: line 0: in box (0,0), the 4 choose-3 picks flash one by one (each leaves out one point) with "×4" counter;
Line 1: the four boxes of 4 glow, "4 × 4 = 16" (green case-1 total in a side tally). Boxes of 2 and 1 get "can't hold 3".
Line 2: two points in one box + a third in another box → red ✗ with "x: same, same → must be same" note. Line 3: highlight
the bottom row (row y rem 0) as one band; tally "rows". Line 4: highlight a column; tally "columns".

**sol1-lines**: line 0: show the 6 spread-out patterns as 6 mini 3 × 3 tables in a 3 + 3 strip (top strip = slant A, bottom
strip = slant B, same order as listed above); "3 × 2 × 1 = 6". Line 1: big table again, row 0 highlighted: "4 × 4 × 2 = 32".
Line 2: row 1 "32", row 2 "2 × 2 × 1 = 4", tally "rows: 32 + 32 + 4 = 68". Line 3: tally "columns: 68". Line 4: one spread
pattern, e.g. {(0,0),(1,1),(2,2)} on the big table; under each of its cells write its size as (x count) × (y count):
2·2, 2·2, 1·1. Line 5: regroup to "(2 × 2 × 1) × (2 × 2 × 1) = 16", then "6 × 16 = 96". Line 6: tally sum
"16 + 68 + 68 + 96 = 248", answer badge, choice C highlights green, chime at END of line.

**sol2-lists** (chapter "Solution 2: Split x and y"): line 0: split screen "x lists" | "y lists". Line 1: three slots
( _ , _ , _ ) of x values, e.g. (3, 0, 0) and (1, 2, 0) shown as samples (sums 3 and 3; NOT a bad one needed).
Line 2: "same: 2³ + 2³ + 1³ = 17" with the color groups {0,3}, {1,4}, {2}. Line 3: "different: 6 × 2 × 2 × 1 = 24",
"17 + 24 = 41". Line 4: y side copies "41"; "41 × 41 = 41² = 1681 point lists" (a point list = x list zipped with y list).

**sol2-fix**: line 0: "− 25 (all three the same point)". Line 1: list (P, P, Q) with Q inside P's box (small box table,
rule sticky glows). Line 2: "16 × 3 + 8 × 1 = 56" next to the box table (boxes of 4: each point has 3 box-mates; boxes of 2:
1; box (2,2): 0). Line 3: "3 × 56 = 168". Line 4: "1681 − 25 − 168 = 1488". Line 5: "1488 ÷ 6 = 248" (green, second
confirm, smaller chime). Line 6: tip card "x rule and y rule independent → split them".

**traps** (chapter "Common traps"): four red trap cards, each with its sum:
- B: "232 = 68 + 68 + 96 (no same-box 16)"
- D: "264 = 248 + 16 (same-box counted twice)"
- A: "200 = 16 + 68 + 68 + 3 × 16" — line 2 shows the slant A strip only; line 3 adds the slant B strip with a "missed!" tag.
- E: "296 = 16 + 68 + 68 + 9 × 16" with "only 6 patterns exist".

**variant** (chapter "Your turn: a variant"): 6 × 6 grid (x, y ∈ 0..5), "36 points", question text "how many groups of 3
different points have whole-number average x and y?".
**try2**: pause card `<Countdown seconds={5}>`, variant visible.
**variant-answer**: line 0: axis tags 0 1 2 0 1 2 (palette). Line 1: 3 × 3 table, every box "4"; "9 × 4 = 36".
Line 2: "3 rows + 3 columns + 6 patterns = 12". Line 3: "4³ = 64", "12 × 64 = 768". Line 4: "36 + 768 = 804" green badge,
chime at end.

**recap** (chapter "Recap"): line 0: card "sum divisible by n → swap each item for its remainder". Line 1: "count only the
remainder patterns that work" with the mini box table. Line 2: SignOff "See you at the next one!".

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; hook "Think It's **232**?" (232 in error red `#ef4343`), 96 px; figure: big 5 × 5 dot grid (right
half), three navy friend dots at (0,0), (4,1), (2,2) with a thin dashed triangle and a star with "?" at (2,1). No answer,
no 248, no choices, no captions.

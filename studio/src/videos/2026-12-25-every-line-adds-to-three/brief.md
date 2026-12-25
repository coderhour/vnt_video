# Builder brief: 2026-12-25-every-line-adds-to-three

Question `amc_practice_amc10_counting_template:c5-143`
Prompt: Whole numbers, each 0 or more, are written in the 9 squares of a 3×3 grid so that every row and every column adds up to 3. How many grids are possible?
Choices (A) 6 (B) 21 (C) 55 (D) 100 (E) 1000. Answer **C, 55**. Variant: same, but no square holds a 3 → **31**.
Core trick: choose the first two rows; the third row is forced, so count only the pairs whose column totals stay ≤ 3.
`verify.py` asserts every number below. `caption_digits: true`. The `captions` map overrides some captions: reword such a line → change its key too. Line numbers are 0-based (L0 = first line of the scene).
Hook pattern: **trap-first**. Sign-off `SignOff text="Now go try the variant again without me!"` on recap L2.
Duplicate check: nearest is `2026-12-22-two-ones-each-way` (4×4, only 0s and 1s, split by row overlap): a different problem.

## Packaging
Title: "Every Line Adds to 3: How Many Grids? | AMC 10 Counting". Thumb hook: **"Think it's 100?"** (trap D).
Pairs considered: (1) chosen; (2) "The Last Row Has No Choice | AMC 10 Counting" / "Think it's 100?" (gives the method away);
(3) "Nine Squares, Six Sums of 3 | AMC 10 Counting" / "How Many Grids?" (vague); (4) "3×3 Grid, Rows and Columns Add to 3 | AMC 10
Counting" / "10 × 10?" (flat: a description, no question); (5) "Not 100 Grids! | AMC 10 Counting" / "Every Line = 3" (hides the puzzle).
(1) beat (2): it is a complete puzzle by itself and leaves the forced row for the video.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook at 96 px, "100" in `#ef4343`. Figure, big, right side: the 3×3 grid with top row
2, 1, 0 filled and six "?" squares, small green "= 3" at the end of each row and under each column. No 55, no choice row.

## Global rules
- Never show 55 before sol1-total L2 (the question card's choice row is the only exception). Never show 31 before variant-sol L4.
  Totals jump into place; no running counter. Chime at the END of the answer lines (sol1-total L2, sol2-twin L4, variant-sol L4).
- Don't say or show "the last row is forced" before sol1-forced L1.
- An unfinished or illegal grid must look it: "?" or empty squares, red column total. Never show a red total on a legal grid.
- Colours: legal / green layers = `#0cc281`, purple layers = `#7b61ff`, illegal = `#ef4343`, neutral ink `#333333`.
- Stage above y ≈ 860, maths ≥ 48 px, one idea per KaTeX row, rows end before x ≈ 1880.

## Recurring widgets
**Grid** `<Grid9 vals x y size>`: squares of side `size` (main grid 180, top-left at (160, 190), so it spans x 160–700, y 190–730). Digits
centred, about 0.55 × size. Row totals just right of the grid (x ≈ 780), column totals just below (y ≈ 790). Panel: x 920–1860.
**Row strip**: three joined 76 px squares with digits ≥ 48 px, for listing rows.
**Layers** (r, c from 1; ones at): green G1 (1,1)(2,2)(3,3) · G2 (1,2)(2,3)(3,1) · G3 (1,3)(2,1)(3,2);
purple P1 (1,3)(2,2)(3,1) · P2 (1,1)(2,3)(3,2) · P3 (1,2)(2,1)(3,3). Draw the ones as filled tiles, the zeros as faint 0s.

## Scenes
**intro** L0: from frame 0 the main grid (nine "?") with "= 3" at every row and column; panel "100?" big, struck red on "wrong".

**question**: full card up from the scene start (prompt text, choice row, grid with "?"). L1: underline "whole numbers, each 0 or more".
L2: underline "every row and every column adds up to 3".

**asked** L0: sweep the three rows, then the three columns, counting "6 sums". L1: fill 2 1 0 / 0 1 2 / 1 1 1; every total "3" with a check.
**try1**: PauseCard, question visible, `Countdown seconds={5}`.

**sol1-rows** (panel list of row strips, grid's top row highlighted): L1: 300, 030, 003, tag "3 rows". L2: 210, 201, 120, 021, 102, 012
(grouped by the place of the 2), `3 \times 2 = 6`. L3: 111, then `3 + 6 + 1 = 10`.

**sol1-forced** (grid left): L0: rows 2 1 0 and 0 1 2 in place, bottom row "? ? ?". L1: column by column, `2+0+?=3`, `1+1+?=3`, `0+2+?=3`
→ bottom 1 1 1 drops in with a lock icon: strong beat. L2: `9 - 6 = 3` beside the bottom row. L3: swap in rows 2 1 0 / 2 0 1; column 1
total "4" in red, `3 - 4 = -1`, bottom-left square shows −1 in red with a cross; leave the other two bottom squares "?".
L4: rule card "first two rows: every column ≤ 3".

**Cases** (same layout each time: first row on top of the grid, "room left" numbers under the columns, list of second rows in the panel):
- **sol1-case-three** L0: first row 3 0 0, room 0, 3, 3; column 1 greyed "full"; row two's first square 0. L1: strips 003, 012, 021, 030 one per
  phrase, "4 second rows".
- **sol1-case-two** L0: first row 2 1 0. L1: room 1, 2, 3. L2: strips 003, 012, 021 (starts with 0). L3: strips 102, 111, 120, "6 second rows".
- **sol1-case-ones** L0: first row 1 1 1, room 2, 2, 2. L1: all ten strips; 300, 030, 003 struck red; `10 - 3 = 7`.

**sol1-total** L0: first row 2 1 0 with second row 1 0 2 swaps columns 1 and 3 as whole columns → 0 1 2 / 2 0 1 (column totals 3, 1, 2 become
2, 1, 3, all ≤ 3); tag "still 6". L1: table, columns "first row", "how many", "second rows": `3 \times 4 = 12`, `6 \times 6 = 36`, `1 \times 7 = 7`.
L2: `12 + 36 + 7 = 55`, Answer badge "C) 55" after the pause, chime at the end.

**sol2-layers** L0: one layer (G1) big. L1: `3 \times 2 \times 1 = 6`; all six layers appear in one row, all in neutral ink (NO green/purple yet).
L2: G1 + G2 + P3 slide into one stack: the sum is 1 2 0 / 1 1 1 / 1 0 2, every total 3. (Layer sum is computed, never typed.)

**sol2-peel** L0: grid 2 1 0 / 0 1 2 / 1 1 1; peel G1 → 1 1 0 / 0 0 2 / 1 1 0. L1: two small grids: "line of zeros" (top row 0 0 0) and "block" (zeros
at rows 1–2, columns 1–2; small note "any 2 rows × 2 columns"). L2: first one: `0 \ne 3`; second one: 3 and 3 appear at the ends of rows 1
and 2, column 3 total "6" in red. L3: back to the peeled grid, tag "every line adds to 2", note `2 + 2 = 4 > 2`; peel P2 → 0 1 0 / 0 0 1 /
1 0 0; peel G2 → all zeros. Tag "3 peels".

**sol2-count** L0: tray of six layers. L1: icons A A A `6`; A A B `6 \times 5 = 30`. L2: A B C `\dfrac{6 \times 5 \times 4}{6} = 20`, note "6 orders of
the same 3 layers". L3: `6 + 30 + 20 = 56`, then "56 ≠ 55" with a "?".

**sol2-twin** L0: the six layers split into two groups and take their colours: green G1 G2 G3, purple P1 P2 P3; an arrow steps down each
one's ones, wrapping at the edge (green steps right, purple steps left). L1: both groups stack into 1 1 1 / 1 1 1 / 1 1 1, "=" between
them: strong beat. L2: G1 is lifted from the green stack; its squares (1,1), (2,2), (3,3) get rings coloured/labelled P2, P1, P3.
L3: P1 P2 P3 slide in, G2 and G3 leave; tag "3 for 3: the only swap". L4: `56 - 1 = 55`, check, chime at the end. L5: two cards: "Forced row: any
totals" and "Stacks: quicker, watch for twins".

**traps** (choice row on top, the current one lit; red sums; spoken order D, E, A, B):
- L0 D: `10 \times 10 = 100`, then `100 - 45 = 55`; mini pair 2 1 0 / 2 0 1 with column total 4. L1 E: `10 \times 10 \times 10 = 1000`.
- L2 A: the six grids with three 3s (3 at each layer's ones), `6`. L3 B: mini grid 2 0 0 / 0 1 1 / 0 1 1, "every line = 2 → 21".

**variant** L0: card "Whole numbers from 0 to 2 fill a 3×3 grid so that every row and every column adds up to 3. How many grids are
possible?", tag "no 3s", grid of "?". **try2**: PauseCard, 5 s, card visible.

**variant-sol** L0: strips 111 and the six orders of 2 1 0; 300, 030, 003 struck. L1: first row 111, seven strips, "7"; note "bottom = 2 − (row two), at most 2".
L2: first row 2 1 0 with the six strips 003, 012, 021, 102, 111, 120; strike 003. L3: strike 120, showing 2 1 0 / 1 2 0 / **0 0 3** with that 3 red; "4 left".
L4: `6 \times 4 + 1 \times 7 = 24 + 7 = 31`, Answer badge "31", chime at the end.

**recap** L0: grid, rows 1 and 2 glow, "choose". L1: row 3 gets the lock, "forced: keep it 0 or more". L2: SignOff card from `at(scene, 2, 0.1)`.

meta.json: replace the "CHAPTERS" line with the chapter list from `tts.py`.

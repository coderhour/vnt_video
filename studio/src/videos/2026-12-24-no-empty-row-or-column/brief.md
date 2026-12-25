# Builder brief: 2026-12-24-no-empty-row-or-column

Question `amc_practice_amc10_mixed_template:c4-137` (AMC 10, level 4, no figure in the bank). On-screen text, exact:
"Each cell of a 3×3 grid is filled with a 0 or a 1. How many fillings have at least one 1 in every row and at least one 1 in every column?"
Choices A 174, B 216, C 262, D 264, E 265. Answer **E, 265**. Variant: 4 kids (rows) × 3 clubs (columns), same rules → **2161**.
`verify.py` (brute force, every count in both solutions, trap sums, variant, all example grids below) passes. 60 lines (at the limit: don't add any).
Hook pattern: **real-world setup** (club sign-up sheet: rows = kids, columns = clubs, 1 = joined).

## Packaging
Title (58 chars): **"No Empty Row, No Empty Column: How Many? | AMC 10 Counting"**. Thumb hook: **"262? Not Quite!"** ("262?" in error red).
Pairs considered:
1. "No Empty Row, No Empty Column: How Many? | AMC 10 Counting" + "262? Not Quite!"  <- chosen
2. "3 Kids, 3 Clubs, No Empty Club? | AMC 10 Counting Problem" + "Think It's 262?"
3. "Fill a 3x3 Grid With 0s and 1s: Is It 262? | AMC 10" + "Subtracted Twice?"
4. "The 3 Grids You Subtract Twice | AMC 10 Counting" + "Not 262!" (gives away the method)
5. "343 Grids Follow One Rule, Not Both | AMC 10 Counting" + "How Many Left?"
Why 1 beat 2: its first 40 characters state the actual puzzle in searchable words (row, column); the thumb names a real wrong choice.

## Global rules
- Never highlight choice E, or show 265 outside the choice row, before sol1-total line 1. Before that line the total is "?".
- Don't show "81" before sol1-remove L3, "+3" before sol1-addback L4, 2161 before variant-answer L3.
- Traps: 262 = 343 − 81 must not appear as a running total in Solution 1. In sol1-total write `343 − 81 + 3` whole, never step through 262.
- "Empty" = all 0s, not blank. Undecided cells are blank white with a dashed border (or "?"), so they never look like 0s.
- Grid look: 1 = green `#0cc281` cell, white "1"; 0 = light grey cell, grey "0" (digits ≥ 56 px).
  A working-on empty column gets a red `#ef4343` outline; a missing column (Solution 2) an amber outline.
- Rows appear whole, one at a time. Never tween digits, never call a grid valid while it breaks a rule.
- Example grids allowed (rows top→bottom, all checked in verify.py):
  signup 110/001/100 (valid) · col1_empty 011/010/001 (rows fine, column 1 empty) · two_empty 001/001/001 (columns 1, 2 empty) ·
  reach_one 100/100 + 011 · reach_two 100/110 + 001 · reach_three 110/011 + 100 · both_bad 011/001/000 (row 3 and
  column 1 empty).
- Stage above y ≈ 860 (captions). KaTeX ≥ 48 px, one idea per row, nothing past x ≈ 1880.

## Layout (default)
Main grid left: cell 160 px, top-left (280, 210) → x 280–760, y 210–690. Column labels at y ≈ 165, row labels right-aligned at x ≈ 255.
Right panel x 880–1860 for pattern lists and maths rows. Watermark bottom-left stays clear.
A pattern "strip" = 3 cells of 64 px with 48 px digits.

## Scenes (L0 = first line)
- **intro**: signup grid from frame 0 as a sign-up sheet: rows Mia, Leo, Zoe, columns Art, Chess, Robots, check marks for 1s.
  L0 a tick lands at the end of each row; L1 a tick under each column, then a big "How many ways?" on the right.
- **question**: L0 checks turn into 1s and blanks into 0s; the FULL question card appears on the right on this line (by ~8–10 s).
  L1 outline the grid; L2 bracket every row, then every column. L3 chips A, B, C; L4 chips D, E (choice row under the card).
- **asked**: L0 name line, calm. L1 a sample row "0 0 0" with red ✗, then a sample column of three 0s with red ✗.
  L2 three strips, each with a green ✓: 100, 110, 111.
- **try1**: question card + choices + `<Countdown seconds={5}>`.
- **sol1-rows**: L0 two rule cards "every row has a 1" (lit) and "every column has a 1" (dimmed). L1 one row with "2 × 2 × 2 = 8" and all
  8 strips: 000, 001, 010, 011, 100, 101, 110, 111. L2 strike out 000 → "7 patterns". L3 "×7" tag beside each of the three rows of the
  grid, then `7 × 7 × 7 = 343`. L4 row ticks go green; show col1_empty with column 1 outlined red.
- **sol1-remove**: L0 column 1 locked to 0, 0, 0 (red outline), the other six cells undecided. L1 strips for the other two cells: 00 struck, 01, 10, 11
  left → "4 − 1 = 3". L2 `3 × 3 × 3 = 27`. L3 three mini grids, each with a different column red, "27" under each; `3 × 27 = 81`.
  L4 "343 − 81 ?" in amber with a magnifier or question mark; NO result.
- **sol1-addback**: L0 columns 1 and 2 both red and 0. L1 1s drop into column 3 → two_empty, label "1 filling". L2 the same grid is copied into two
  piles, "column 1 empty" and "column 2 empty", with a counter "counted 2×". L3 the three such grids side by side: 1s all in column 1, 2, 3
  (100×3, 010×3, 001×3). L4 a green "+1" on each → "+3". L5 an all-0 grid with red ✗ on every row, "0 fillings".
- **sol1-total**: L0 `343 − 81 + 3` builds term by term with labels "rows OK", "a column empty", "counted twice". L1 `= 265`, Answer badge "E", chime at
  the END of the line (the one strong beat). L2 name card "Inclusion–exclusion: subtract, then fix the double counts".
- **sol2**: grid with rows 1–2 tinted purple `#7b61ff` as "top pair", row 3 undecided. Under the columns a status row: reached (green dot) / missing (amber ring).
  Table on the right, columns: `columns reached | top pairs | ways for row 3 | fillings`; each number appears only on its line.
  - L0 the split and the empty table. L1 `7 × 7 = 49 pairs`.
  - L2 reach_one top pair 100/100; the 3 matching pairs shown small; table "1 | 3". L3 columns 2, 3 amber; row 3 = ? 1 1, the free cell flips 0 / 1 → "2".
    L4 `3 × 2 = 6`.
  - L5 reach_two top pair 100/110; the 3 ways to pick two columns: {1,2}, {1,3}, {2,3}. L6 strips on columns 1, 2 only: 100, 010, 110; `3 × 3 = 9`.
    L7 strike pairs 100/100 and 010/010 → `9 − 2 = 7`, `3 × 7 = 21`. L8 column 3 amber; row 3 = ? ? 1, two free cells, `2 × 2 = 4`. L9 `21 × 4 = 84`.
  - L10 reach_three top pair 110/011, all green; `49 − 3 − 21 = 25`. L11 row 3: 7 strips; `25 × 7 = 175`.
  - L12 `6 + 84 + 175 = 265` (chime). L13 two small tips: "small grid" and "double-check".
- **traps** (red cards, one at a time; put the choice value on every card):
  - L0 "C 262 = 343 − 81" with a faded "+ 3 missing".
  - L1 "D 264 = 343 − 81 + 3 − 1" with the all-0 grid and "already gone: its rows are empty".
  - L2 "A 174": `2⁹ = 512`. L3 `512 − 169 − 169 = 174`; small working `169 = 512 − 343`; the grid turned on its side shows why columns give the same number.
  - L4 two overlapping circles "empty row" / "empty column", the overlap flashing "subtracted twice" with 011/001/000 in it. Optional small `174 + 91 = 265`.
  - L5 "B 216 = 6 × 6 × 6 = 6³": the 7 strips with 111 also struck ("111 is allowed!") and "columns never checked".
- **variant**: 4 × 3 grid, cell 130 px, top-left (300, 170) → x 300–690, y 170–690; rows Mia, Leo, Zoe, Sam; same clubs. L1 row and column brackets.
- **try2**: the variant text and grid stay visible, `<Countdown seconds={5}>`.
- **variant-answer**: L0 `7 × 7 × 7 × 7 = 2401`. L1 `3 × 3 × 3 × 3 = 81`, then `3 × 81 = 243`. This 81 is for ONE column; label it "one column", because the main
  question's 81 was all three columns. L2 "+ 3" with the three single-column grids. L3 `2401 − 243 + 3 = 2161` (chime).
- **recap**: L0 two cards "Rule 1: count directly" → "Rule 2: subtract what breaks it". L1 third card "Give back what you subtracted twice".
  L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "262? Not Quite!" at 96 px, "262?" in `#ef4343`. Figure (right half): big 3×3 grid 011/010/001 with
column 1 (all 0s) outlined in red. No 265, no choices, no formula.

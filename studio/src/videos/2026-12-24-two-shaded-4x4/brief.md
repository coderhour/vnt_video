# Builder brief: 2026-12-24-two-shaded-4x4

Question `amc_practice_amc10_counting_template:c1-651` (AMC 10, level 4, no figure in the bank). On-screen text, exact:
"Two of the sixteen squares in a 4×4 grid are shaded. Two shadings count as the same if one can be turned or flipped over to match the other. How many different shadings are there?"
Choices A 21, B 30, C 32, D 60, E 120. Answer **A, 21**. Variant: 3×3 grid, two shaded → **8**.
`verify.py` (brute force of both solutions, every example below, traps, variant) passes. 58 lines. Hook pattern: **surprise**.

## Packaging
Title (54 chars): **"Shade 2 of 16 Squares: It's Not 120! | AMC 10 Counting"**. Thumb hook: **"Same or Different?"**
Pairs considered:
1. "Shade 2 of 16 Squares: It's Not 120! | AMC 10 Counting" + "Same or Different?"  <- chosen
2. "Turn It, Flip It: How Many Shadings? | AMC 10 Counting" + "Think It's 120?"
3. "8 Pictures, 1 Shading? | AMC 10 Counting Problem" + "Spot the Copies"
4. "Two Shaded Squares, 4x4 Grid: 120 Ways? | AMC 10 Counting" + "Too Many!"
5. "Why Can't You Divide 120 by 8? | AMC 10 Counting" + "Not 15!" (gives away part of the method)
Why 1 beat 2: the title states the puzzle and names a real wrong choice, and the thumb is a question the viewer can answer by looking.

## Global rules
- Cells are (row, column), 0-indexed from the TOP LEFT. Row 0 is the top.
- Never show 21, or highlight choice A, outside the choice row before sol1-total (21 lands at the END of the line). Never show 8 as the variant's answer before variant-sol L4.
- Sol 1 keeps a tally panel: corner+corner, middle+middle, edge+edge, corner+edge, corner+middle, edge+middle. Each count appears only on its line; before that "?". No running total.
- Kind colours, light tints: corner amber, edge blue, middle green `#0cc281`. SHADED squares are solid purple `#7b61ff`, so shading never looks like a kind tint. The fixed ("parked") square also gets a dark outline.
- "Edge square" = the 8 border squares that are NOT corners. Label it so on screen at sol1-plan L1.
- "Distance" = centre to centre. Draw it as a dark line between the two centres; no number labels.
- Turns and flips move the whole grid rigidly: a turn rotates 90° about the centre, a flip is scaleX/scaleY −1 or a 3D turn over the axis. In-between frames are only motion: count or label only at rest. Never cross-fade two shadings as if a square walked.
- Stage above y ≈ 860. KaTeX ≥ 48 px, nothing past x ≈ 1880.

## Layout (default)
Main grid left: cell 140 px, top-left (200, 190) → x 200–760, y 190–750. Centre of cell (r, c) = (270 + 140c, 260 + 140r). Right panel x 880–1860.

## Scenes (L0 = first line)
- **intro**: from frame 0, eight mini grids in 2 rows of 4 (cell 72 px, grid 288 px): the 8 looks of one corner + the edge square next to it:
  {00,01}, {03,13}, {33,32}, {30,20} (turns) and {03,02}, {33,23}, {30,31}, {00,10} (flips). Two digits = row, column.
  L1: all eight slide onto one pile, each turning/flipping into {00,01}; label "just 1 shading".
- **question**: L0 the FULL question card on the right at once, main grid left with {01,13} shaded. L1 the grid makes a quarter turn, then a flip, beside a still copy, label "same". L2 "How many?".
  L3 choice row, each chip as it is spoken.
- **asked**: L0 name line, calm. L1 eight move icons: turns 0°, 90°, 180°, 270°; flips over the vertical, the horizontal and the two diagonal lines. Labels "4 turns", "4 flips". L2 two matching minis merge into one, "count once".
- **try1**: question card + choices + `<Countdown seconds={5}>`.
- **sol1-plan**: L0/L1 tint and label the kinds: corners 00, 03, 30, 33 (4); the 8 edge squares; middles 11, 12, 21, 22 (4). L2 shade {01,13}, draw the distance line, quarter-turn the grid: tint and line length stay. L3 two label cards "kinds" + "distance"; "different → different shading".
- **sol1-same**: L0 two minis {00,03} "same side", {00,33} "opposite" → tally 2. Show a turn moving any same-side pair to the top. L1 {11,12}, {11,22} → tally 2.
- **sol1-edges**: L0 an edge pair moves until one square is parked at 01. L1 the 7 partners light up: 02, 10, 13, 20, 23, 31, 32, counter "7 partners".
  L2 only 13 and 20 stay lit, with equal-length lines from 01 to each (equal tick marks). L3 (the aha beat) grid with {01,13} makes a quarter turn COUNTERCLOCKWISE and lands on {20,01}. A copy of {01,20} waits beside it; they match.
  L4 the seven distance segments as straight bars, sorted short to long: partner 02, 10, then 13 = 20 (bracketed as equal), 23, 31, 32. Lengths 1, √2, √5, √5, √8, 3, √10 cells, to scale. Tally 6.
- **sol1-mixed**: L0 corner parked at 00. L1 dashed diagonal from top left to bottom right; the flip swaps 01↔10, 02↔20, 13↔31, 23↔32, one colour per pair. L2 `8 ÷ 2 = 4`, four distance lines from 00, one per pair (to 01, 02, 13, 23) → tally 4.
  L3 corner 00: 11 and 22 on the diagonal, 12↔21 swap → three minis {00,11}, {00,22}, {00,12} → tally 3. L4 edge parked at 01, lines to 11, 12, 21, 22, all different → tally 4.
- **sol1-total**: `2 + 2 + 6 + 4 + 3 + 4 = 21`, terms light with their tally rows; "= 21", Answer badge "A" and chime at the END of the line (strong beat).
- **sol2-count**: L0 title "count all, then fix the copies". L1 `\dfrac{16 × 15}{2} = 120`. L2 `120 ÷ 8 = 15` with a red ✗ "too small". L3 {00,33} and {03,30}: "only 2 looks".
- **sol2-score**: L0 card "score = moves that leave the picture the same". L1 the 8 looks of {00,01} with a "1" under each → `8 × 1 = 8`; the 2 looks of {00,33} with "4" under each → `2 × 4 = 8`. For {00,33} light its 4 keepers: no turn, half turn, both diagonal flips.
  L2 "every shading totals 8" → `different shadings = total score ÷ 8`.
- **sol2-moves**: right panel table `move | pictures kept`; each row lands on its line. Left grid shows the motion with partner squares in matching colours.
  - L0 "no turn: 120". L1 one loop 00→03→33→30 with arrows, "quarter turns: 0, 0" (two of them). L2 half turn: the 8 pairs (00↔33, 01↔32, 02↔31, 03↔30, 10↔23, 11↔22, 12↔21, 13↔20) → "8".
  - L3 left-right: each row 0↔3, 1↔2; top-bottom the same by columns → "8, 8". L4 diagonal 00, 11, 22, 33 stays: `4 × 3 ÷ 2 = 6`.
  - L5 the 6 swapping pairs 01↔10, 02↔20, 03↔30, 12↔21, 13↔31, 23↔32 → "+ 6"; `6 + 6 = 12`; both diagonal rows "12, 12".
- **sol2-total**: L0 `120 + 0 + 0 + 8 + 8 + 8 + 12 + 12 = 168`, `168 ÷ 8 = 21` (chime). L1 two tips: "small grid → sort", "long list → score". Optional small name tag "Burnside's lemma".
- **traps** (red cards, one at a time, value on each): L0 "E 120 = 16 × 15 ÷ 2, copies never grouped". L1 "D 60 = 120 ÷ 2, if every shading had 2 looks". L2 "B 30 = 120 ÷ 4, if every shading had 4 looks".
  L3 "C 32: turns only", flip icons struck out. L4 mirror twins {00,01} and {03,02} on either side of a mirror line, "no turn matches them"; `21 + 11 = 32`. Optional small check `(120 + 8) ÷ 4 = 32`.
- **variant**: 3×3 grid, cell 170 px, top-left (220, 200), shaded {00,12} as the example; text card right.
- **try2**: variant text and grid stay, `<Countdown seconds={5}>`.
- **variant-sol**: L0 tint 4 corners, 4 edge squares (01, 10, 12, 21), centre 11. L1 minis {00,02}, {00,22}; {01,12}, {01,21}. L2 {00,01} touching, {00,12} not. L3 {00,11}, {01,11}. L4 `2 + 2 + 2 + 1 + 1 = 8` (chime at the end). No running total earlier.
- **recap**: L0 card "Sort by kind → park one → match partners". L1 card "Total what each move keeps ÷ number of moves". L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Same or Different?" at 96 px ("Different?" in `#ef4343`). Figure (right half): two 4×4 grids side by side, or stacked if tight, with {01,13} and {01,20} shaded purple and a curved turn arrow with "?" between them. No 21, no 120, no choices.

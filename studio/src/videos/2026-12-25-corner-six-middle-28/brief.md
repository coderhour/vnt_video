# Builder brief: 2026-12-25-corner-six-middle-28

- **question_id:** `amc_practice_amc10_mock_test_template:c1-365` (AMC 10-style, level 4)
- **Prompt:** One of the \(36\) unit squares of a \(6 \times 6\) grid is chosen at random. What is the expected number of squares of any size, with sides on the grid lines, that contain the chosen unit square?
- **Choices:** A 91/9 · B 91/6 · **C 140/9 (correct)** · D 35/2 · E 91/4
- **Core trick:** swap the order of counting: add k²(7−k)² cells over all grid squares, instead of counting squares cell by cell.
- **Variant:** 4 × 4 grid → 104/16 = 13/2.
- **Hook pattern:** surprise (as assigned). **Sign-off:** `<SignOff text="Keep that pencil moving!">`.

## Global rules
- Never show 140, 140/9 or 15.6 before sol1-answer (only the choice row may show 140/9, all five alike, with no highlight).
- Never show 560 before sol2-answer line 1. In sol2-sizes, list each product but keep NO running total.
- Never show 91 before traps (the choice row excepted), and never 104, 6.5 or 13/2 before variant-sol lines 4 and 5.
- The full number table appears cell by cell, on the line that says each number. In the intro only 6 and 28 are visible. From `question` to `try1` the grid is blank: 6 and 28 fade out at the start of `question`.
- Highlight cells with a solid pale fill, squares with ONE thick outline at a time. Never leave outlines of many overlapping squares on the grid. Slide one square through its spots (step from grid line to grid line, no resting between lines) and show a ×n counter.
- Rows count from the top, columns from the left. Direction words match the screen.
- All maths ≥ 48 px, `\dfrac` for fractions, stage above y = 860.

## Figure coordinates (screen px, y down)
- 6 × 6 grid: cell 108, left x = 120, top y = 160, right x = 768, bottom y = 808. Cell (row r, column c) has its top-left at (120 + 108(c−1), 160 + 108(r−1)).
- Size-k square starting at row a, column b: top-left (120 + 108(b−1), 160 + 108(a−1)), side 108k. It must satisfy a, b ≤ 7 − k.
- Right panel: x 860 to 1840.
- Variant grid 4 × 4: cell 150, left x = 140, top y = 180, ends (740, 780).
- Colours: corner cell purple `#7b61ff`, middle cell green `#0cc281`, the moving square's outline in a third colour (amber), traps red `#ef4343`.

Number table (rows and columns 1 to 6; mirror symmetric):

| | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| 1 | 6 | 10 | 12 | 12 | 10 | 6 |
| 2 | 10 | 18 | 22 | 22 | 18 | 10 |
| 3 | 12 | 22 | 28 | 28 | 22 | 12 |
| 4 | 12 | 22 | 28 | 28 | 22 | 12 |
| 5 | 10 | 18 | 22 | 22 | 18 | 10 |
| 6 | 6 | 10 | 12 | 12 | 10 | 6 |

## Scenes
- **intro**: grid on screen from frame 0. L1: cell (1,1) filled purple, "6" pops in it on "six". L2: cell (3,3) filled green, "28" pops in it on "twenty-eight".
- **question**: grid stays left, blank. The full prompt text (all of it, as in the bank) is on the right from the scene's first frame, choice row A to E under it. L2: one random-looking cell, (2,4), gets a fill and a "?". L3: outline a 1×1, a 2×2 and a 3×3 one after another, on grid lines. L4: highlight "expected number" and "contain". Choices are not read aloud.
- **asked**: L1: label (2,4) "cell", then outline that same cell as a 1×1 square with a check. L2: "expected number = average" card on the right. L3: a sweep of the fill over all 36 cells; card reads "average over 36 cells".
- **try1**: countdown 5 s, prompt still visible, blank grid.
- **sol1-top** (squares contain the highlighted cell throughout):
  - L1: every cell gets a faint "?"; panel: "How many squares contain this cell?"
  - L2: highlight (1,1). One outline grows from the corner in steps, size 1, 2, 3, 4, 5, 6, always pinned at (1,1).
  - L3: panel "sizes 1 to 6: 1 spot each → 6"; write 6 in (1,1).
  - L4: highlight (1,2). A 3×3 outline at rows 1 to 3 steps from start column 1 to start column 2; the top grid edge glows (cannot go up).
  - L5: panel table with header "width 1 2 3 4 5 6" and row "column 2: 1 2 2 2 2 1"; the four 2s light up. Show start column 1 then start column 2 for width 2 and for width 5.
  - L6: the two 1s light up (width 1 is the cell itself, width 6 fills the grid), then "1+2+2+2+2+1 = 10"; write 10 in (1,2).
- **sol1-middle**:
  - L1: highlight (1,3). Table row "column 3: 1 2 3 3 2 1" appears number by number. As each lands, step the outline along the top row through its start columns: width 2 starts at 2, 3; width 3 at 1, 2, 3; width 4 at 1, 2, 3; width 5 at 1, 2 (its right side then touches the grid edge); width 6 at 1. If time is short, show widths 3 and 5 only, with a note "width 5: only 2 spots in the grid".
  - L2: "1+2+3+3+2+1 = 12"; write 12 in (1,3).
  - L3: highlight (3,3); a 3×3 outline steps sideways, then down.
  - L4: panel "sideways spots × up-and-down spots"; show the 3×3 start corners as a 3 by 3 set of dots (rows 1 to 3, columns 1 to 3) = 3 × 3 = 9.
  - L5: rows "1 2 3 3 2 1" × "1 2 3 3 2 1" → "1 4 9 9 4 1", then "= 28"; write 28 in (3,3).
  - L6: "(2,2): 1+4+4+4+4+1 = 18", then "(2,3): 1+4+6+6+4+1 = 22" with the rows "1 2 2 2 2 1" and "1 2 3 3 2 1" above it; write 18 and 22.
- **sol1-answer**:
  - L1: (2,1) = 10, (3,1) = 12 and (3,2) = 22 fill in as named, by a flip over the diagonal, with a small note "rows and columns swap".
  - L2: the 3 × 3 quarter flips over the vertical middle line x = 444, and both over the horizontal middle line y = 484.
  - L3: outline the top-left quarter; dim the rest.
  - L4: row sums at the right of the quarter: 6+10+12 = 28, 10+18+22 = 50, 12+22+28 = 62; then 28+50+62 = 140.
  - L5: "140/9 ≈ 15.6", choice C goes green at the END of the line (chime).
- **sol2-flip**: L1: numbers clear from the grid; "Flip the question!" L2: two cards: "cell → squares that contain it?" is struck out, "square → cells it covers?" stays. L3: a 2×2 at rows 2 to 3, columns 2 to 3 drops one round chip on each of its 4 cells. L4: drop chips from a few more squares that contain (3,3) and show the count in (3,3) ticking up; do not finish at a wrong total: stop with "one chip per square that contains it", no final number.
- **sol2-sizes**: panel table, one row per line, columns "size | squares | chips each | chips": 1×1 36·1 = 36; 2×2 25·4 = 100; 3×3 16·9 = 144; 4×4 9·16 = 144; 5×5 4·25 = 100; 6×6 1·36 = 36. On the grid one outline of that size slides through its spots; the squares counter shows "5 × 5 = 25", "4 × 4 = 16", "3 × 3 = 9", "2 × 2 = 4". No running total.
- **sol2-answer**: L1: 36+100+144+144+100+36 = 560, then 560/36. L2: ÷4 on top and bottom → 140/9, check mark, chime at the end of the line. L3: two small pictures: a cell table with different numbers, and equal 2×2 squares, each "4 cells".
- **traps**: one red card per choice, the correct idea in green.
  - L1: "36 + 25 + 16 + 9 + 4 + 1 = 91 squares in the grid"; choices A, B and E light up red.
  - L2: A = 91 ÷ 9 (quarter outline). L3: B = 91 ÷ 6 (six sizes). L4: E = 91 ÷ 4 (four quarters).
  - L5: a 3×3 outline: "counted once ✗" → "counts 9 times, once per cell ✓".
  - L6: D = 140 ÷ 8 = 35/2 ✗; quarter grid with its 9 cells numbered.
- **variant**: 4 × 4 grid and full variant text: "One of the 16 unit squares of a 4 × 4 grid is chosen at random. What is the expected number of squares of any size, with sides on the grid lines, that contain the chosen unit square?"
- **try2**: countdown 5 s, the variant text stays visible.
- **variant-sol**: same table: 1×1 16·1 = 16; 2×2 9·4 = 36; 3×3 4·9 = 36; 4×4 1·16 = 16 (L4, then 16+36+36+16 = 104). L5: 104/16 = 13/2 = 6.5, chime at the end.
- **recap**: L1: cell card fades, square card glows. L2: "average = total cells covered ÷ number of cells". L3: blank 5 × 5 grid (do not show 259/25), then SignOff on "Keep that pencil moving!".

## Thumb
- Hook: **"6 here, 28 there?"** (28 in red), chip "AMC 10 Practice".
- Figure: the 6 × 6 grid, big, corner cell purple with "6", cell (3,3) green with "28". Nothing else. Never 140/9.
- Title + thumb pairs considered:
  1. One Random Cell, How Many Squares? + "6 here, 28 there?" ← chosen
  2. The Corner Gets 6, the Middle 28: Average? + "Any cell, any size"
  3. 91 Squares Hide in This Grid. + "Pick one cell"
  4. Don't Count Cell by Cell! + "Ask the squares"
  5. A 6×6 Grid, 91 Squares, One Random Cell + "Not 91/9?"
  Pair 1 beats pair 2 because the title asks the whole puzzle by itself while the thumb adds the surprise.

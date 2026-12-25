# Builder brief: 2026-12-25-peaks-in-a-number-grid

- **Question id:** `amc_practice_amc10_counting_template:c5-109` (AMC 10-style, level 4)
- **Prompt:** The numbers \(1\) to \(16\) are placed at random in a \(4\times4\) grid, one in each square. A square is a peak if its number is larger than the number in every square that shares a side with it. What is the expected number of peaks?
- **Choices:** A 25/9 · B 16/5 · C 56/15 · **D 62/15 (correct)** · E 17/3
- **Core trick:** a square with m neighbors is a peak with chance 1/(m+1); add over 4 corners, 8 edge squares and 4 middle squares.
- **Variant:** 3 × 3 grid, 1 to 9, valleys (smaller than every neighbor) → 4/3 + 1 + 1/5 = **38/15**.
- **Hook pattern:** trap-first (as assigned): choice B, 16/5, paid off in `traps` L1–L2. **Sign-off:** `<SignOff text="You have got this!">`.
- APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
- Contract: `narration.json` (`caption_digits: true` + `captions` map: if TTS forces a reword, update its `captions` key too) and `verify.py` (asserts every number below).

## Global rules
- Never show 62/15 or 62 before sol1-answer L5, except in the choice row (all five alike, no highlight). Never show 1/3, 1/4 or 1/5 as a chance before the line that says it.
- Never show 248 before sol2-answer L1, and never 38/15 before variant-sol L5.
- "Edge square" always means an edge square that is not a corner. Colors stay fixed all video: corner purple `#7b61ff`, edge amber, middle green `#0cc281`; traps red `#ef4343`. Peak mark = a small mountain or crown icon in the cell's top corner, NOT one of these kind colors alone.
- Only squares sharing a side are ever joined to a neighbor by a link or arrow (the one exception is the red, crossed-out diagonal in traps).
- The example board is never re-shuffled into another complete board with numbers: outside the example, cells show "?" or no number, so no unchecked board appears.
- All maths ≥ 48 px, `\dfrac` for fractions, stage above y = 860.

## Figure coordinates (screen px, y down)
- 4 × 4 grid: cell 150, left x = 140, top y = 180, ends (740, 780). Cell (row r, column c), both from 1, has its top-left at (140 + 150(c−1), 180 + 150(r−1)). Right panel: x 840 to 1840.
- Example board (rows from the top):

| | c1 | c2 | c3 | c4 |
|---|---|---|---|---|
| r1 | **6** | 3 | **14** | 11 |
| r2 | 4 | 7 | 8 | 9 |
| r3 | 1 | 10 | **13** | 5 |
| r4 | 15 | **16** | 12 | 2 |

  Its peaks are exactly 6 (r1c1), 14 (r1c3), 13 (r3c3) and 16 (r4c2). 15 (r4c1) is not a peak: its neighbors are 1 and 16.
- Variant 3 × 3 grid: cell 180, left x = 150, top y = 200, ends (690, 740). Corners purple, the 4 side-middle squares amber, the center green.

## Scenes
- **intro**: example board on screen from frame 0, no peak marks yet. L1: "16/5" large on the right, red strike on "wrong". L2: the 12 outer cells glow once.
- **question**: the full prompt text (as in the bank) on the right from the first frame, choice row A to E under it, board on the left. L2: the numbers settle into the cells (or a light ripple over them). L3: outline r3c3 (13) and link it to its four side neighbors 8, 10, 5, 12, with no verdict yet; highlight "shares a side" in the prompt. L4: highlight "expected number of peaks". Choices are not read aloud.
- **asked**: L1: four arrows from r2c2 (7) to its side neighbors 3, 4, 8, 10. L2: ring 6; comparisons "6 > 3" and "6 > 4" on the panel; peak mark on 6. L3: ring 15; "15 < 16" in red, no mark. L4: peak marks land on 14, 13 and 16 too, counter "4 peaks"; card "expected number = average over all shuffles".
- **try1**: countdown 5 s, prompt still visible.
- **sol1-corner**: board numbers fade out, blank grid.
  - L1: dim all but r1c1. L2: r1c1 purple, r1c2 and r2c1 outlined; panel "3 squares compete".
  - L3: number cards 5, 9, 12 hover beside the three cells, unplaced; panel "corner is a peak only with 12".
  - L4: panel shows all 6 ways to place them as small L-shapes (corner, right neighbor, lower neighbor): (12,5,9), (12,9,5), (5,12,9), (9,12,5), (5,9,12), (9,5,12). The 12 is bold in each.
  - L5: the two L-shapes with 12 in the corner light up: "2 of 6 = 1 of 3". L6: "corner: 1/3" row in purple; write 1/3 in r1c1.
- **sol1-others**: L1: r1c3 amber; its neighbors r1c2, r1c4, r2c3 outlined; "3 neighbors + itself = 4 squares". L2: "edge: 1/4"; write 1/4 in r1c3. L3: r3c3 green; neighbors r2c3, r4c3, r3c2, r3c4; "4 neighbors + itself = 5 squares"; "middle: 1/5"; write 1/5 in r3c3. L4: table "neighbors 2, 3, 4 → squares competing 3, 4, 5 → chance 1/3, 1/4, 1/5".
- **sol1-count**: L1: color the 4 corners purple, then the 4 middle squares green (r2c2, r2c3, r3c2, r3c3), "×4" each. L2: color the edge pairs side by side: top r1c2, r1c3; right r2c4, r3c4; bottom r4c2, r4c3; left r2c1, r3c1; counter 2, 4, 6, 8; small check "4 + 8 + 4 = 16".
- **sol1-add**: L1: example board returns with its peak marks; each cell shows a score chip: 1 on the four peaks, 0 elsewhere. L2: r1c1 with three small tally boxes 1, 0, 0 → "average 1/3". L3: panel "number of peaks = total points" (on this board 1 + 1 + 1 + 1 = 4), then "average number of peaks = sum of the 16 averages". L4: 15 and 16 linked, "never both peaks", then "every peak = 1 point ✓".
- **sol1-answer**: colored grid with the chance in every cell. Rows, one per line: "4 × 1/3 = 4/3", "8 × 1/4 = 2", "4 × 1/5 = 4/5"; L4: "20/15 + 30/15 + 12/15"; L5: "= 62/15", choice D goes green, chime at the END of the line.
- **sol2-sixty**: L1: a stack of small blank boards labelled "60 boards". L2: "60 ÷ 3 = 20, 60 ÷ 4 = 15, 60 ÷ 5 = 12". L3 to L5: table, one row per line: "corner: 20 on average, × 4 = 80"; "edge: 15, × 8 = 120"; "middle: 12, × 4 = 48". Keep "on average, in 60 boards" as the table header.
- **sol2-answer**: L1: "80 + 120 + 48 = 248", then "248/60". L2: "÷ 4" on top and bottom → 62/15, check, chime at the end. L3: two cards: "1/3, 1/4, 1/5" and "20, 15, 12".
- **traps**: a red card per choice, the right idea in green.
  - L1: B "16 × 1/5 = 16/5 ✗", every cell showing 1/5. L2: the wrong 1/5 flips to 1/3 in corners and 1/4 in edge squares.
  - L3: C "4 × 1/3 + 8 × 1/5 + 4 × 1/5 = 56/15 ✗"; r1c3 with its 3 neighbors.
  - L4: E "4 × 1/2 + 8 × 1/3 + 4 × 1/4 = 17/3 ✗"; next to it "2 neighbors + itself = 3".
  - L5: A "4 × 1/4 + 8 × 1/6 + 4 × 1/9 = 25/9 ✗"; r1c1's diagonal cell r2c2 flashes red.
  - L6: example board: ring 13, its side neighbors 8, 10, 5, 12 checked; dashed red line to 16 (down one, left one) crossed out; peak mark stays on 13.
- **variant**: 3 × 3 grid, blank, and the full text: "The numbers 1 to 9 are placed at random in a 3 × 3 grid, one in each square. A square is a valley if its number is smaller than the number in every square that shares a side with it. What is the expected number of valleys?" Do not color the cells by kind yet.
- **try2**: countdown 5 s, the variant text stays visible.
- **variant-sol**: L1: the L-shape again with cards 5, 9, 12, now the 5 bold; "chance = 1/(squares competing)". L2: corners purple, "4 × 1/3 = 4/3". L3: edge squares amber, "4 × 1/4 = 1". L4: center green, "1 × 1/5 = 1/5". L5: "20/15 + 15/15 + 3/15 = 38/15", chime at the end.
- **recap**: L1: one cell with its chance, then all cells with a plus sign, "expected count = sum of the chances". L2: "neighbors + 1". L3: SignOff on "You have got this!".

## Thumb
- Hook: **"Think it's 16/5?"** (16/5 in red), chip "AMC 10 Practice".
- Figure: the example board, big, with 6, 14, 13 and 16 as filled mountain-marked cells. Never 62/15, never a count of 4.
- Title + thumb pairs considered:
  1. How Many Peaks in a Random Grid? + "Think it's 16/5?" ← chosen
  2. This 6 Is a Peak. How Many More? + "Beats 3 and 4!"
  3. Shuffle 1 to 16: How Many Peaks? + "Not 16/5!"
  4. The Biggest Number on the Block + "Is 15 a peak?"
  5. 16 Numbers, One Grid, How Many Peaks? + "Watch the edges"
  Pair 1 beats pair 3, whose title repeats the pattern of an earlier video ("Shuffle 1 to 6: How Many Cycles?"); its thumb names the trap the title leaves open.

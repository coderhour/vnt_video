# Build brief: 2026-12-24-towers-front-and-right
AMC 8-style, `amc_practice_amc8_mixed_template:c1-908` (Level 4). Answer **14** (choice D, index 3). Variant (front 2, 3, 1; right 3, 3, 2): **17**.
NEAR: closest video `2026-11-18-cube-pile-grid` (most minus fewest). Reuse its views panel and grid map with the numbers below; there is no "fewest" part here. Lines are 0-based per scene.

Prompt (verbatim): "Towers of unit cubes stand on a \(3\) by \(3\) grid of squares; some squares may be empty. The front view and the right view are shown. What is the largest number of cubes there can be?"
Choices, in order: A 6, B 9, C 12, D 14, E 18.

## The figure
- **Views panel** = the bank SVG at about 2.5×: front view, columns left to right **3, 1, 2** cubes; right view, left to right **2, 3, 1**. Labels "Front view", "Right view". Cube counts are the data, so draw them exactly.
- **Grid map** from above, 3×3: FRONT row at the BOTTOM. Violet column chips 3, 1, 2 under the columns, green row chips 2 (front, bottom), 3 (middle), 1 (back, top) on the right. The right view is read front to back; the answer is the same the other way round.
- Fullest pile (rows front, middle, back): 2 1 2 / 3 1 2 / 1 1 1 = 5 + 6 + 3 = 14. By layers: 9 + 4 + 1.
- Variant: columns 2, 3, 1; rows front to back 3, 3, 2: 2 3 1 / 2 3 1 / 2 2 1 = 6 + 6 + 5 = 17.
- Optional: a small isometric pile beside the map that grows with the cell numbers, whole towers at a time.

## Scenes
- **intro**: the views panel, big, from frame 0; an empty grid map with "?".
- **question**: L0 name clip. L1 prompt card, "3 by 3", empty grid. L2 the two views, one after the other. L3 highlight "largest number of cubes". L4 choice chips.
- **asked**: L0 front view columns light up, violet chips fly under the grid. L1 an eye on the right side of the grid, a hand arrow to the front row. L2 right view columns light up left to right, green chips fly to the front, middle, back rows. L3 a low tower slides behind a tall one and disappears from the front view.
- **try1**: pause, `<Countdown seconds={5}>`, views panel, prompt, empty grid.
- **sol1**: L0 the grid with its chips. L1 the front-left cell: chips 3 and 2 pulse, "smaller: 2". L2 front row 2, 1, 2, row total 5. L3 middle row 3, 1, 2, total 6. L4 back row 1, 1, 1, total 3.
  L5 the views redraw from the pile: a ✓ under each column and row. L6 `5 + 6 + 3 =`, result box EMPTY. L7 `14`, Answer "D 14", chime.
- **sol2**: L0 "Layer by layer". L1 one cell with its column band and row band. L2 all nine cells, `9`. L3 left and right columns × front and middle rows, `2 × 2 = 4`. L4 left column × middle row, `1`. L5 `9 + 4 + 1 = 14`. L6 nothing new.
- **traps**: cards in line order A, B, C, E (below). L3 stays on C, L5 on E (back row chip 1 flashes red against 3, 1, 2).
- **variant** / **try2**: new views panel (front 2, 3, 1; right 3, 3, 2) and an empty grid with the new chips.
- **variant-answer**: L0 front and middle rows 2, 3, 1, `6` and `6`. L1 back row 2, 2, 1, `5`. L2 `6 + 6 + 5 =`, empty box. L3 `17`, chime.
- **recap**: L0 one cell with two chips, "the smaller one". L1 both views. L2 `<SignOff text="Keep building!" />`.

## Traps
- A 6: the front view's heights added once, 3 + 1 + 2 (bank note). B 9: one cube on every square.
- C 12: both views added, 6 + 6. E 18: the front heights used in every row, 3 × 6, right view forgotten (bank note).

## Not on screen before
- Any number inside a grid cell: sol1 L1. 14: sol1 L7 (its chip is fine). The isometric pile of the main question: sol1.
- Any number in a variant cell: variant-answer L0. 17: variant-answer L3.

## Thumb
Chip "AMC 8 Practice", hook **"What's Hiding Back There?"**. Figure: the two views side by side, as in the bank. No grid map, no pile, no number.

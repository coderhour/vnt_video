# Brief: 2026-12-24-diagonal-12-by-9
Question `amc_practice_amc8_geometry_template:c1-866`. Answer **B = 18** (index 1). Variant (25 by 10) **30**.
Prompt (verbatim): "A rectangle has corners (0, 0), (12, 0), (12, 9) and (0, 9), and it is split into 1 by 1 grid squares.
A diagonal is drawn from (0, 0) to (12, 9). How many grid squares does the diagonal pass through the inside of?"
Choices: A 12, B 18, C 19, D 20, E 21. No bank figure.
TWIN of `2026-11-19-diagonal-30-by-18`: reuse its Composition scene by scene with the numbers below. Lines are 0-indexed.
`narration.json` + `verify.py` are the contract. The question scene has four lines here (parent: two).

## Global
- Grid 12 by 9 at 68 px per cell (816 x 612). (0,0) at screen (160, 830); screen x = 160 + 68x, y = 830 - 68y. Rows panel from x = 1080 on.
- Interior grid points on the diagonal: (4,3), (8,6). Cell (i,j) is crossed when 3i < 4(j+1) and 4j < 3(i+1): 18 cells.
- One 4 by 3 block crosses (0,0) (1,0) (1,1) (2,1) (2,2) (3,2): 6 cells. The others are the same, shifted by (4,3) and (8,6).
- Never show 18 (outside the choice row) before sol1-points L7; never 30 before variant-answer L3. No running counter of squares.
- Before the pause: plain grid and a thin diagonal; no shaded squares, no dots, no blocks.

## Scenes
- intro: grid + thin diagonal, no labels.
- question: card + choices. L0 the four corner labels appear one by one, in the order read. L1 grid squares pulse, diagonal draws. L2 "inside of" underlined.
- asked: as in the parent. L1 "12 wide", "9 tall". L2 its generic corner-touch inset.
- try1: Countdown 5, grid and choices stay.
- sol1-walk: parent scene. L3 11 vertical lines, "+ 11". L4 8 horizontal lines, "+ 8". L5 "1 + 11 + 8 = 20", then "?".
- sol1-points: L0, L1 zoom on (4,3). L2 "up 9, across 12". L3 "9 / 3 = 3, 12 / 3 = 4", step triangle 4 across, 3 up.
  L4 note. L5 dots at (4,3) and (8,6). L6 "20 - 2 = ?". L7 "18 squares", chime at line end, choice B green, the 18 cells shade.
- sol2: L0 three coloured pieces. L1 three 4 by 3 block outlines. L2 zoom on one block, "1 + 3 + 2 = 6", its cells shade.
  L3 the corners at (4,3) and (8,6) pulse. L4 "3 x 6 = 18". L5 shortcut card "width + height - biggest number that divides both". L6 "each block 4 + 3 - 1", then "3 blocks: 12 + 9 - 3 = 18". L7 tip card.
- traps (one card per value): E 21 = 12 + 9. D 20 = 1 + 11 + 8. C 19 = 21 - 2 (L2), then L3 "21 = 20 + 1, so 21 - 3 = 18".
  A 12 = one per column; highlight column 2 (x from 1 to 2), where cells (1,0) and (1,1) are both cut.
- variant / try2: 25 by 10 grid at 40 px per cell, thin diagonal, labels "25", "10".
- variant-answer: L0 five 5 by 2 blocks. L1 one block: "1 + 4 + 1 = 6", cells (0,0) (1,0) (2,0) (2,1) (3,1) (4,1). L2 "5 x 6 = ?".
  L3 "30 squares", chime. L4 "25 + 10 = 35, 35 - 5 = 30".
- recap: L0 card "1 + lines crossed - grid points passed inside". L1 SignOff "Happy counting!".

## Off-scale
Grid paper must be true to scale: counting cells is a fair way to solve it, and no labelled length can be used as a ruler for the answer.
Keep the diagonal thin and nothing shaded before the pause.

## Thumb
Chip "AMC 8 Practice". Hook "Slice the Grid!" Figure: the grid with a bright green diagonal and a "?" on it.
No shaded squares, no dots, no 18, 20 or 21, no choices.

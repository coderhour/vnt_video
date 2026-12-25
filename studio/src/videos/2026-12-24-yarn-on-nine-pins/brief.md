# Build brief: 2026-12-24-yarn-on-nine-pins
AMC 8-style, `amc_practice_amc8_geometry_template:c1-892` (Level 4). Answer **76** (choice B, index 1). Variant answer **100**.
Parent (TWIN): `2026-12-14-garden-stake-triangles` (3 rows of 4 dots). Same method and layout, 3 columns instead of 4, no garden, stakes or "Hal".
Sibling: `2026-12-24-three-by-three-any-triangle` (same grid, other hook, trap D and variant): share the solution scenes, publish far apart. Lines are 0-based per scene.

Prompt (verbatim): "A grid has 3 rows of 3 dots, equally spaced. How many triangles have all three corners at these dots?"
Choices, in order: A 72, B 76, C 78, D 82, E 84.

## Figure
3 by 3 dots, equal spacing both ways, dots as (col, row), row 0 on top. Same as the bank SVG.

## Scenes
- **intro**: nine round pins on a board; one loop of orange yarn stretches around (0,0), (2,1), (0,2). The board and the yarn appear only here and in the last recap line.
- **question**: L0 name clip. L1 the pins turn into plain dots, "3 rows of 3". L2 prompt card, "all three corners". L3 choice chips.
- **asked**: L0 dots (0,0), (2,1), (1,2) join into a green triangle. L1 the top row joined flat, red strike (the only flat group before the pause).
- **try1**: pause, Countdown 5 s, grid and prompt.
- **sol1-all**: parent's sol1-all. L1 slots 9, 8, 7. L2 `9 × 8 × 7 = 504`. L3 "6 orders" of one triangle's dots, `504 ÷ 6 = 84`.
- **sol1-rows**: L0 the three rows get a red line in turn, "3". L1 the three columns, "3".
- **sol1-slant**: L0 a slanted line crosses the rows, one dot each. L1 the middle dot halfway, equal ticks. L2 diagonals (0,0)-(1,1)-(2,2) and (2,0)-(1,1)-(0,2), "2". L3 a step of two from (0,0) goes to (2,1), then off the grid at column 4 (ghost columns 3 and 4).
- **sol1-total**: L0 `3 + 3 + 2 = 8`. L1 `84 − 8`, no result. L2 `= 76`, "76 B", chime.
- **sol2**: parent's sol2 with new numbers. L1 "3" flat, "2 + 1" always a triangle. L2 the row line and the third dot off it. L3 `3`, `3`, `6` under "row", "two of its dots", "lone dot". L4 `3 × 3 × 6 = 54`. L5 `3 × 3 × 3 = 27`. L6 `27 − 3 − 2 = 22`, `22 + 54 = 76`. L7 no new number.
- **traps** (this order): E 84 (L0), C 78 (L1, `84 − 6`, both diagonals still lit), D (L2, 82 = `84 − 2`, only the two diagonals removed), A 72 (L3 `84 − 8 − 4`, the four short slants (1,0)-(0,1), (1,0)-(2,1), (0,1)-(1,2), (2,1)-(1,2); L4 ring the two dots of one of them).
- **variant**, **try2**: 2 rows of 5 dots, same spacing. Tag "2 rows of 5".
- **variant-answer**: L0 `10 × 9 × 8 ÷ 6 = 120`. L1 one row, two dots grey out, `5 × 4 ÷ 2 = 10`. L2 `2 × 10 = 20`. L3 an upright and a slanted line, two dots on each. L4 `120 − 20`. L5 `= 100`, chime.
- **recap**: L0 `all − flat`. L1 a row, a column and a slant flash. L2 yarn loop again, `<SignOff text="Happy looping!" />`.

## Traps
E: no flat group removed. C: diagonals forgotten. D: 82 = `84 − 2`, only the two diagonals removed. A: the four short slants, which hold only two dots, removed as well.

## Not on screen before
- 84 as a count: sol1-all L3 (as a chip it is fine). Diagonals: sol1-slant L2. 8: sol1-total L0. 76 as the answer: sol1-total L2. 100 and any flat line on the variant's dots: variant-answer.
- No length on the figure measures the answer (it is a count).

## Thumb
Chip "AMC 8 Practice", hook **"Loop Any Three?"** (last word red). Figure: the nine pins, big, with two overlapping yarn loops, orange (0,0)-(2,1)-(0,2) and violet (1,0)-(2,2)-(0,1). No line through three dots, no numbers.

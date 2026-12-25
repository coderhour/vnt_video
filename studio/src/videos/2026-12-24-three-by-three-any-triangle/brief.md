# Build brief: 2026-12-24-three-by-three-any-triangle
AMC 8-style, `amc_practice_amc8_counting_template:c1-389` (Level 4). Answer **76** (choice B, index 1). Variant answer **52**.
Parent (TWIN): `2026-12-14-garden-stake-triangles` (3 rows of 4 dots). Same method and layout, 3 columns instead of 4, no garden, stakes or "Hal".
Sibling: `2026-12-24-yarn-on-nine-pins` (same grid, other hook, trap D and variant): share the solution scenes, publish far apart. Lines are 0-based per scene.

Prompt (verbatim): "Nine points form a 3 × 3 square grid, with neighboring points 1 unit apart. How many triangles have all three corners among these points?"
Choices, in order: A 72, B 76, C 78, D 80, E 84.

## Figure
3 by 3 dots, equal spacing both ways, dots as (col, row), row 0 on top. The bank has no figure; label the gap "1" only until try1.

## Scenes
- **intro**: the nine dots pop in from frame 0; one green triangle flashes: (0,0), (1,0), (2,2).
- **question**: L0 name clip. L1 the grid with "1" between two neighbors across and two down. L2 prompt card, "all three corners". L3 choice chips.
- **asked**: L0 dots (0,0), (2,1), (1,2) join into a green triangle. L1 the top row joined flat, red strike (the only flat group before the pause).
- **try1**: pause, Countdown 5 s, grid and prompt.
- **sol1-all**: parent's sol1-all. L1 slots 9, 8, 7. L2 `9 × 8 × 7 = 504`. L3 "6 orders" of one triangle's dots, `504 ÷ 6 = 84`.
- **sol1-rows**: L0 the three rows get a red line in turn, "3". L1 the three columns, "3".
- **sol1-slant**: L0 a slanted line crosses the rows, one dot each. L1 the middle dot halfway, equal ticks. L2 diagonals (0,0)-(1,1)-(2,2) and (2,0)-(1,1)-(0,2), "2". L3 a step of two from (0,0) goes to (2,1), then off the grid at column 4 (ghost columns 3 and 4).
- **sol1-total**: L0 `3 + 3 + 2 = 8`. L1 `84 − 8`, no result. L2 `= 76`, "76 B", chime.
- **sol2**: parent's sol2 with new numbers. L1 "3" flat, "2 + 1" always a triangle. L2 the row line and the third dot off it. L3 `3`, `3`, `6` under "row", "two of its dots", "lone dot". L4 `3 × 3 × 6 = 54`. L5 `3 × 3 × 3 = 27`. L6 `27 − 3 − 2 = 22`, `22 + 54 = 76`. L7 no new number.
- **traps** (this order): E 84 (L0), C 78 (L1, `84 − 6`, both diagonals still lit), D (L2, 80 = `84 − 4`, only the four flat lines through the middle dot), A 72 (L3 `84 − 8 − 4`, the four short slants (1,0)-(0,1), (1,0)-(2,1), (0,1)-(1,2), (2,1)-(1,2); L4 ring the two dots of one of them).
- **variant**, **try2**: the grid without (1,1): it pops out and leaves a faint empty ring. Tag "8 dots".
- **variant-answer**: L0 `8 × 7 × 6 ÷ 6 = 56`. L1 top row, bottom row, left column, right column in turn. L2 "4"; the middle row, middle column and both diagonals show just two dots each. L3 `56 − 4`. L4 `= 52`, chime.
- **recap**: L0 `all − flat`. L1 rows, columns, two diagonals flash. L2 `<SignOff text="See you next time!" />`.

## Traps
E: no flat group removed. C: diagonals forgotten. D: 80 = `84 − 4`, only the four flat lines through the middle dot. A: the four short slants, which hold only two dots, removed as well.

## Not on screen before
- 84 as a count: sol1-all L3 (as a chip it is fine). Diagonals: sol1-slant L2. 8: sol1-total L0. 76 as the answer: sol1-total L2. 52 and any flat line on the variant's dots: variant-answer.
- No length on the figure measures the answer (it is a count).

## Thumb
Chip "AMC 8 Practice", hook **"Guess How Many?"** (last word red). Figure: the plain nine dots, big, with two overlapping triangles, green (0,0)-(1,0)-(2,2) and violet (2,0)-(0,1)-(1,2). No line through three dots, no numbers.

# Build brief: 2026-12-24-tilted-square-copies
AMC 8-style, `amc_practice_amc8_geometry_template:c1-389` (Level 4). Answer **8** (choice D, index 3). Variant answer **12**.
No parent (NEAR; `2026-12-24-five-by-five-dot-squares` counts squares of every size on the same grid, so space them apart). Lines are 0-based per scene.

Prompt (verbatim): "The grid has 5 rows of 5 dots, 1 unit apart. One square with its corners on dots and area 5 is shown dashed. How many squares with all four corners on dots have area 5?"
Choices, in order: A 2, B 4, C 6, D 8, E 16.

## Figure
Bank SVG: dots (x, y), x and y from 0 to 4, (0, 0) at the BOTTOM left (flip y on screen). Dashed square S = (1,0), (3,1), (2,3), (0,2), light grey fill.
Mirror twin M = (2,0), (3,2), (1,3), (0,1). Both sit in the box with corners (0,0) and (3,3). Dot grid exact; no coordinates on screen.
Never tween a square between dots: step from place to place.

## Scenes
- **intro**: the grid and the dashed square from frame 0, a "?" beside it.
- **question**: L0 name clip. L1 "5 rows of 5", a bracket "1". L2 the dashed square pulses, "area 5". L3 prompt card. L4 choice chips.
- **asked**: L0 dashed square keeps a tag "counts". L1 its four corner dots ring.
- **try1**: pause, Countdown 5 s, grid with the dashed square.
- **sol1-side**: L0 side (1,0) to (3,1): arrows 2 across, 1 up. L1 the right triangle under it; "area = side × side". L2 `area = across² + up²`. L3 square numbers 0, 1, 4 as tiles, 9 struck. L4 `4 + 1 = 5`, "2 and 1".
- **sol1-box**: L0 violet box (0,0)-(3,3), bottom side split "1" and "2" at the corner (1,0). L1 "3 by 3". L2 brackets "4" along the grid. L3 the box steps to lower left corners (0,0), (1,0), (0,1), (1,1), ghosts stay; `2 × 2 = 4`.
- **sol1-tilt**: L0 S, then M in one box. L1 the lowest corner at 1 step, then at 2 steps. L2 four small grids, one per place, with both leans; `4 × 2`, no result. L3 `= 8`, "8 D", chime.
- **sol2**: L0 lowest corner (1,0) glows. L1 arrows left 1, right 2, up 3. L2 columns 0, 3, 4 grey out. L3 rows 2, 3, 4 grey out; four dots stay: (1,0), (2,0), (1,1), (2,1); `2 × 2 = 4`. L4 the twin: columns 2 and 3 stay, `4 + 4 = 8`. L5 no new number.
- **traps** (this order): B 4 (L0, four S only), A 2 (L1, one box), C 6 (L2, one of the four boxes struck), E 16 (L3 `4 × 4`; L4 a quarter turn lands S on S, then the flip gives M).
- **variant**, **try2**: 6 rows of 7 dots (x 0 to 6, y 0 to 5), tag "area 10". No example square.
- **variant-answer**: L0 tiles 0, 1, 4, 9; 16 struck. L1 `9 + 1 = 10`, square (1,0), (4,1), (3,4), (0,3). L2 its 4 by 4 box, brackets "6" and "5". L3 box steps 3 across, 2 up. L4 `3 × 2 = 6`, both leans, `6 × 2` with no result. L5 `= 12`, chime.
- **recap**: L0 the box with its places. L1 the two leans. L2 `<SignOff text="See you next time!" />`.

## Traps
A 2: both leans, box never moved. B 4: one lean only. C 6: one box place missed. E 16: four quarter turns per box, but a quarter turn gives the same square.

## Not on screen before
- Any second square, the snug box or the mirror twin: after the pause. 8 as the answer: sol1-tilt L3 (its chip is fine). 12: variant-answer L5.
- No length on the figure measures the answer (it is a count).

## Thumb
Chip "AMC 8 Practice", hook **"Spot Them All"** (red "All"). Figure: the 5 by 5 grid with ONLY the dashed square the prompt gives. No box, no twin, no number.

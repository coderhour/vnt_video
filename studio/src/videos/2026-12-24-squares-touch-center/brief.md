# Build brief: 2026-12-24-squares-touch-center
AMC 8-style, `amc_practice_amc8_geometry_template:c1-911` (Level 4). Answer **43** (choice D, index 3). Variant (8 by 8 grid) **84**.
No parent (NEAR). For grid drawing and sliding squares, look at `2026-12-14-squares-miss-gray` or `2026-11-29-cover-middle-squares`.
Lines are 0-based per scene, as in `at(scene, i)`.

Prompt (verbatim): "Point P is the center of a 6 by 6 grid, as shown. How many squares with sides along the grid lines have P inside them or on their edges?"
Choices, in order: A 19, B 35, C 39, D 43, E 91.

## Figure (bank SVG: 6 by 6 grid, dot P at the exact centre, label "P" up and right of it)
Grid lines 0-6 both ways, cell about 100 px, line 0 at the left / bottom, so P = (3, 3). `[a, b, k]` = the k by k square with lower-left
corner (a, b). P violet, big enough to stay visible over any square; squares green, translucent fill. All cells equal: nothing to draw off-scale.

## Counts
| size | start lines (each way) | reach P | in the whole grid |
|---|---|---|---|
| 1 | 2, 3 | 4 | 36 |
| 2 | 1, 2, 3 | 9 | 25 |
| 3 | 0, 1, 2, 3 | 16 | 16 |
| 4 | 0, 1, 2 | 9 | 9 |
| 5 | 0, 1 | 4 | 4 |
| 6 | 0 | 1 | 1 |

## Scenes
- **intro**: grid with P from frame 0, P pulses, a "?" beside the grid. No square drawn.
- **question**: L0 name clip. L1 prompt card; "6 by 6" and P light up. L2 highlight "inside them or on their edges". L3 choice chips.
- **asked**: L0 three examples one at a time, each with a ✓: [1, 2, 3] P inside, [3, 2, 2] P on its left side, [3, 3, 1] P at its corner. L1 [0, 0, 1], then the whole grid outline.
- **try1**: pause, Countdown 5 s, grid and prompt.
- **sol1**: L0 labels 0-6 under the upright lines. L1 bracket "3" on each side of P, line 3 highlighted. L2 a 2 by 2 steps through [1, 2, 2], [2, 2, 2], [3, 2, 2], its left line number lit.
  L3 [0, 2, 2] ends at 2, red "too short"; [4, 2, 2] red "past P". L4 "3 across × 3 up = 9" while the 2 by 2 steps through all 9 spots, ×n counter.
- **sol1-list**: table "size: spots → squares", the 2 by 2 row already there. L0 `1: 2 × 2 = 4`; L1 `3: 4 × 4 = 16`; L2 `4: 3 × 3 = 9` (a = 3 shown sticking out, red);
  L3 `5: 2 × 2 = 4`, `6: 1`; L4 `4 + 9 + 16 + 9 + 4 + 1` with no result; L5 `= 43`, Answer "43 D", chime. Squares step line to line, never a smooth slide.
- **sol2**: L0 title only. L1 highlight in turn the area left of, right of, above, below P. L2 bracket "3 units" from the left edge to line 3; a 3-wide square [0, 0, 3] ends on line 3 and touches P's corner (so it reaches), a 2-wide one ends at line 2 (misses).
  L3 `16 + 9 + 4 + 1 = 30`. L4 the four 1 by 1 squares around P one at a time, `4`. L5 one 2 by 2 with its 9 grid points; the ringed point jumps through them, `9`. L6 `30 + 4 + 9 = 43`. L7 "too big to miss".
- **traps** (cards in this order): A 19 (L0-L1: [3, 2, 2] greyed out, then the word "edges" in the prompt); C 39 (L2: `43 − 4`, the four 1 by 1 squares around P); B 35 (L3: "39 without any 1 by 1"); E 91 (L4: `36 + 25 + 16 + 9 + 4 + 1`, [0, 0, 1] far from P).
- **variant**, **try2**: 8 by 8 grid, P at (4, 4). Prompt "8 by 8". No counts.
- **variant-answer**: L0 bracket "4 units", "1, 2, 3 wide can miss"; L1 `4, 9, 16`; L2 4 by 4: `5 × 5 = 25`; L3 `16, 9, 4, 1`, then the full sum without a result; L4 `= 84`, badge "84", chime.
- **recap**: L0 "size by size", L1 "edges count!", L2 `<SignOff text="See you at the next one!" />`.

## Traps
A 19: P strictly inside only (0 + 1 + 4 + 9 + 4 + 1). C 39: the four 1 by 1 squares left out. B 35: no natural slip, just too low. E 91: every square in the grid.

## Not on screen before
- 43 as a count: sol1-list L5 (its chip is fine). The per-size counts: the line that says them. 84 or any square on the variant grid: variant-answer.

## Thumb
Chip "AMC 8 Practice", hook **"Which ones reach P?"**. Figure: the plain grid with P and one green square, [1, 2, 3], P inside. No number, no square with P on its edge.

# Build brief: 2026-12-24-four-by-four-dot-squares
AMC 8-style, `amc_practice_amc8_mixed_template:c1-573` (Level 4). Answer **20** (choice D, index 3). Variant (4 rows of 6 dots): **40**.
Real parent: `2026-12-24-sixteen-point-squares` (TWIN: same grid, other wording, choice E and variant), itself adapted from `2026-10-29-dot-grid-squares`; NOT the listed rectangles video.
Same scene ids and components (`Slide`, `boxSquare`, `BigBox`, `Row` from `lib/grid.tsx`). Lines are 0-based per scene, as in `at(scene, i)`.

Prompt (verbatim): "How many squares have all four corners among the \(16\) dots shown? Squares may be tilted."
Choices, in order: A 14, B 16, C 18, D 20, E 22. Bank figure: 16 equal dots, 4 rows of 4, equally spaced.

## The maths
Each square sits in one snug upright k×k box; a k×k box holds k squares: `boxSquare(bx, by, k, a)`, a = 0 (the box) to k−1.
- 4×4 dots: 1×1: 3 × 3 = 9 boxes × 1 = 9; 2×2: 2 × 2 = 4 × 2 = 8; 3×3: 1 × 3 = 3. Total 20: 14 upright, 6 tilted (4 small, 2 bigger).
- Variant 4×6 dots: 1×1: 5 × 3 = 15; 2×2: 4 × 2 = 8 boxes × 2 = 16; 3×3: 3 × 1 = 3 boxes × 3 = 9. Total 40.
Coordinates are (column, row), row 0 at the TOP.

## Scenes
- **intro** (new line): the 4×4 dots, big, from frame 0. Four dots pulse, then one upright 1×1 square joins them. No tilted square.
- **question**: L0 name clip. L1 prompt card, highlight "all four corners", "16 dots", "Squares may be tilted" (nothing drawn on the dots). L2 choice chips.
- **asked**: L0 rings on four dots, then a 1×1 square through them.
- **try1**: pause, `<Countdown seconds={5}>`, grid and prompt.
- **upright**: as the parent. L1 brackets "3 across", "3 down". L2 nine tiles, `3 × 3 = 9`. L3 the 2×2 in its 4 spots, `4`. L4 the 3×3 outline, `1`. L5 `9 + 4 + 1 = 14`.
- **tilted**: as the parent. L1 small tilted square, side (1,0)→(2,1), "1 across", "1 down". L2 the neighbouring side (0,1)→(1,0), "1 + 1 = 2", dashed 2×2 box.
  L3 the four boxes one at a time, "Small tilted 4". L4 the bigger one, side (1,0)→(3,1), "2 across", "1 down". L5 dashed 3×3 box, then the twin in a second colour. L6 "Big tilted 2".
  L7 chips "2 + 1 = 3", "1 + 2 = 3". L8 `14 + 4 + 2` with no result. L9 `= 20`, Answer "D 20", chime.
- **boxtrick**: L0 pill "The box trick". L1 a square in its box. L2 2×2 box: 2 squares. L3–L4 3×3 box, a = 0, 1, 2 from dot to dot, then 3 steps = the box again. L5 "boxes × squares in each box".
  L6 (merged line) `9 × 1 = 9`, then `4 × 2 = 8`. L7 `1 × 3 = 3`. L8 `9 + 8 + 3 = 20`.
- **traps**: cards in line order A, B, C, E (below). D 20 is the green card.
- **variant** / **try2**: 4 rows of 6 dots, "24 dots in 4 rows of 6".
- **variant-answer**: one table row per box size, the box steps through its spots. L3 `15 + 16 + 9` with no result. L4 `= 40`, chime.
- **recap**: L0 the three box types; L1 "Never forget the tilted ones!"; L2 `<SignOff text="See you at the next one!" />`.

## Traps
- A 14: upright squares only (bank note). B 16: the four small tilted squares missed, 20 − 4 (bank note). C 18: the two bigger tilted squares missed, 14 + 4 (bank note).
- E 22: four tilted squares in the 3×3 box, not two: 14 + 4 + 4. Show the 3×3 box with its two real ones and two "?" ghosts crossed out.

## Not on screen before
- 20 as a result or ✓: tilted L9 (its chip is fine). 14 as a total: upright L5. Any tilted square: tilted L1.
- 40 and any square on the variant grid: variant-answer.
- No smooth turning: corners jump from dot to dot, because an in-between square does not count.

## Thumb
Chip "AMC 8 Practice", hook **"Sure that's all?"**. Figure: the plain 4×4 dots with one green 1×1 square at (1,2). No tilted square, no number. (The sibling uses "Did You Miss One?" and a 2×2.)

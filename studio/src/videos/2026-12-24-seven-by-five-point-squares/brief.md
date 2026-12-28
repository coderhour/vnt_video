# Build brief: 2026-12-24-seven-by-five-point-squares
AMC 8-style, `amc_practice_amc8_mixed_template:c1-583` (level 5). Answer **90** (choice D, index 3). Variant (5 rows of 8 dots): **110**.
Assigned parent: `2026-12-21-parallelograms-on-16-dots` (different question, not used). Working parent for scenes and voice: `2026-10-29-dot-grid-squares` (4 rows of 5 dots, answer 30). Same scene ids and components (`Slide`, `boxSquare`, `BigBox`, `Row`);
change COLS / ROWS, the counts and the line numbers below. 50 lines. Lines are 0-based per scene, as in `at(scene, i)`.

Prompt (verbatim): "The points (x,y) with x a whole number from 0 to 6 and y a whole number from 0 to 4 form a 7 by 5 array of 35 points. How many squares, upright or tilted, have all four corners among these points?"
Choices, in order: A 50, B 70, C 80, D 90, E 100.

## The maths
Every square, upright or tilted, sits in one snug upright k×k box, and each box holds k of them: `boxSquare(bx, by, k, a)`, a = 0 (the box
itself) to k−1. A side of the tilted square with step a goes k−a across and a down, so the two steps add up to k.
- This grid (5 rows × 7 columns): 1×1: 6 across × 4 down = 24 boxes × 1 = 24; 2×2: 5 across × 3 down = 15 boxes × 2 = 30; 3×3: 4 across × 2 down = 8 boxes × 3 = 24; 4×4: 3 across × 1 down = 3 boxes × 4 = 12. Total 90: 50 upright, 40 tilted.
- Variant (5 × 8): 1×1: 7 across × 4 down = 28 boxes × 1 = 28; 2×2: 6 across × 3 down = 18 boxes × 2 = 36; 3×3: 5 across × 2 down = 10 boxes × 3 = 30; 4×4: 4 across × 1 down = 4 boxes × 4 = 16. Total 110.
Coordinates here are (column, row) with row 0 at the TOP, as in `lib/grid.tsx`; "at (c,r)" is the box's top-left dot.

## Scenes
- **intro** (new line): the 7-column, 5-row grid, dots there from frame 0. "More upright squares": a green 2×2 at (0,1); "or more tilted ones": a violet small tilted square, box 2, at (4,1). Between them "vs", then the pill "Place your bet!". No counts.
- **question**: L0 the shared name clip. Prompt card with THIS prompt. L1 axis labels 0–6 along the bottom and 0–4 up the left side; L2 brackets "7 columns", "5 rows", then "35 points"; L3 highlight "upright or tilted"; L4 the chips. Drop the axis labels after try1.
- **asked**: one line: rings on four dots, a 1×1 square through them, then checks "Upright" and "Tilted".
- **try1** (pause, `<Countdown seconds={5}>`): the grid and "How many squares?".
- **upright**: L0 pill "Upright squares". L1 one 1×1 square, then brackets "7 dots → 6 spaces" across and "5 dots → 4 spaces" down, 24 tiles, `6 × 4 = 24`. L2 slide 2×2 through 15 spots, `5 × 3 = 15`. L3 slide 3×3 through 8 spots, `4 × 2 = 8`. L4 slide 4×4 through 3 spots, `3`; then a dashed red 5×5 hanging below the grid, ✗. L5 `24 + 15 + 8 + 3 = 50`.
- **tilted**: L0 carries over "Upright 50". L1 the small tilted square, side bracket "1" across and "1" down (side (1,0)→(2,1)).
  L2 the neighbouring side (0,1)→(1,0) lights up with its own "1" across, then the dashed 2×2 box and the chip "1 + 1 = 2". L4 the bigger one (k = 3, a = 1), bracket "2" across, "1" down (side (1,0)→(3,1)).
  L5 its dashed 3×3 box, then the twin (a = 2) in the second colour. L3 slide the small one through 15 boxes, "2 by 2 boxes: 15". L4–L5 as the parent. L6 slide the twins through 8 boxes, `8 × 2 = 16`. L7 one 4×4 box: its tilted squares a = 1, 2, 3 one after another, chips "1 + 3", "2 + 2", "3 + 1". L8 that box in 3 spots, `3 × 3 = 9`. L9 `50 + 15 + 16 + 9`; L10 `= 90` + Answer "D 90", chime, confetti.
- **boxtrick**: parent BoxTrick. L0 pill "The box trick". L1 three small boxes, each with a square inside. L2 a 2×2 box = 2 squares.
  L3–L4 a 3×3 box with a = 0, 1, 2 stepping dot to dot, then 3 steps = the box again. L5 a 4×4 box with a = 0, 1, 2, 3 stepping, then "4 by 4 box → 4 squares". L6 `24 × 1 = 24`; L7 `15 × 2 = 30`; L8 `8 × 3 = 24` and `3 × 4 = 12`; L9 `24 + 30 + 24 + 12 = 90`.
- **traps**: parent Traps, D 90 is the green card. In line order (one card each):
  - L0, A 50: upright only (bank note). Show the bet result: upright 50, tilted 40.
  - L1, B 70: only six columns used (0 to 6 taken as six numbers): dim the last column, label 0–6 "7 numbers". A 6 × 5 grid does hold 70.
  - L2, C 80: no slip behind it, it is too small: `50 + 15 + 16 = 81`, already past 80.
  - L3, E 100: 50 + 50, a guess that tilted equals upright; there are only 15 + 16 + 9 = 40 tilted.
- **variant**: L0 the 5 × 8 grid, "40 dots in 5 rows of 8". L1 "Tilted ones count too." **try2**: pause, `seconds={5}`, that grid.
- **variant-answer**: parent VariantAnswer, one table row per box size (numbers in the variant list above), slides through its spots.
  L4 the sum without its result; L5 the result. Answer "110".
- **recap**: parent Recap. No separate "never forget the tilted ones" line. L1 `<SignOff text="Keep exploring!" />`.

## Not on screen before
- 90 as a result or a ✓: tilted L10 (its choice chip is fine). 50 as the upright total: the last line of upright.
- 110 and any square on the variant grid: variant-answer.
- The steps of a square: no smooth turning. Corners jump from dot to dot, because an in-between square does not count.
- Figures: dots equally spaced both ways, as the prompt says; no other length is labelled, so nothing drawn measures the answer.

## Thumb
Chip "AMC 8 Practice", hook **"Straight or Leaning?"**. Figure: the 7×5 grid with a green upright 2×2 at (0,1) and a violet small tilted square (box 2) at (4,1); the prompt itself names both kinds. No numbers.


## As built
Composition copied from the finished sister video `2026-12-24-five-by-five-dot-squares` (word-timed version of the working parent), not from the parent itself.
- question: "7 × 5 = 35 points" under the grid instead of "5 rows" text. The axis labels stay through **asked**; the pause card (try1) has a small plain grid above the ring.
- The ×n counters sit under the grid. Shapes hop from dot to dot.
- tilted: the 5×5 box with ✗ comes back on L8 "no bigger box fits". The answer is a "D 90" chip.
- traps: each card stays until the next choice's number is spoken, so B "7 numbers" and C "= 81" appear on their word and still stay 2 s.
- tilted: the three 4×4 tilted squares light up together on L8, then hop through the boxes from "in each".
- boxtrick: the 2×2 result stays until "three by three" in L3.
- upright: the 4 by 4 row is a plain 3.

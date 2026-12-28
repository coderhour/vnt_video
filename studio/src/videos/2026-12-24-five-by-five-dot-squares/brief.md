# Build brief: 2026-12-24-five-by-five-dot-squares
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-577` (level 5). Answer **50** (choice D, index 3). Variant (5 rows of 6 dots): **70**.
Parent: `2026-10-29-dot-grid-squares` (4 rows of 5 dots, answer 30). Same scene ids and components (`Slide`, `boxSquare`, `BigBox`, `Row`);
change COLS / ROWS, the counts and the line numbers below. 50 lines. Lines are 0-based per scene, as in `at(scene, i)`.

Prompt (verbatim): "The points (x,y) with x and y each in {0, 1, 2, 3, 4} form a 5 by 5 array of dots. How many squares, including tilted ones, have all four corners at these dots?"
Choices, in order: A 30, B 40, C 44, D 50, E 54.

## The maths
Every square, upright or tilted, sits in one snug upright k×k box, and each box holds k of them: `boxSquare(bx, by, k, a)`, a = 0 (the box
itself) to k−1. A side of the tilted square with step a goes k−a across and a down, so the two steps add up to k.
- This grid (5 rows × 5 columns): 1×1: 4 across × 4 down = 16 boxes × 1 = 16; 2×2: 3 across × 3 down = 9 boxes × 2 = 18; 3×3: 2 across × 2 down = 4 boxes × 3 = 12; 4×4: 1 across × 1 down = 1 box × 4 = 4. Total 50: 30 upright, 20 tilted.
- Variant (5 × 6): 1×1: 5 across × 4 down = 20 boxes × 1 = 20; 2×2: 4 across × 3 down = 12 boxes × 2 = 24; 3×3: 3 across × 2 down = 6 boxes × 3 = 18; 4×4: 2 across × 1 down = 2 boxes × 4 = 8. Total 70.
Coordinates here are (column, row) with row 0 at the TOP, as in `lib/grid.tsx`; "at (c,r)" is the box's top-left dot.

## Scenes
- **intro** (new line): the 5×5 dot grid, big and centred, dots there from frame 0, label "25 dots". On "how many squares" one 1×1 square draws at (0,3) and a "?" beside the grid. No other number.
- **question**: L0 the shared name clip. Prompt card with THIS prompt. L1 axis labels 0 1 2 3 4 along the bottom (x) and the left side (y, going UP), highlight "x and y each in {0, 1, 2, 3, 4}"; L2 highlight "including tilted ones" with one small tilted square; L3 the chips. Drop the axis labels after try1.
- **asked**: parent Asked, shorter: L0 rings on four dots, then a 1×1 square through them; L1 checks "Small", "Bigger", "Tilted", "Each one counted once" (figure: a 1×1 at (3,0), a 2×2 at (0,2)).
- **try1** (pause, `<Countdown seconds={5}>`): the grid and "How many squares?".
- **upright**: L0 pill "Upright squares". L1 brackets "4 across", "4 down". L2 sixteen tiles, `4 × 4 = 16`. L3 slide 2×2 through 9 spots, `3 × 3 = 9`. L4 slide 3×3 through 4 spots, `2 × 2 = 4`, then the outer 4×4 once, `1`. L5 `16 + 9 + 4 + 1 = 30`.
- **tilted**: L0 carries over "Upright 30". L1 the small tilted square, side bracket "1" across and "1" down (side (1,0)→(2,1)).
  L2 the neighbouring side (0,1)→(1,0) lights up with its own "1" across, then the dashed 2×2 box and the chip "1 + 1 = 2". L4 the bigger one (k = 3, a = 1), bracket "2" across, "1" down (side (1,0)→(3,1)).
  L5 its dashed 3×3 box, then the twin (a = 2) in the second colour. L3 slide the small one through 9 boxes, row "2 by 2 boxes: 9". L4–L5 as the parent. L6 slide the twins through 4 boxes, `4 × 2 = 8`. L7 the 4×4 box: its tilted squares a = 3, 2, 1 one after another (across + down, as spoken: "one and three" is a = 3) with chips "1 + 3", "2 + 2", "3 + 1", row `1 × 3 = 3`. L8 `30 + 9 + 8 + 3`; L9 `= 50` + Answer "D 50", chime, confetti.
- **boxtrick**: parent BoxTrick. L0 pill "The box trick". L1 three small boxes, each with a square inside. L2 a 2×2 box = 2 squares.
  L3–L4 a 3×3 box with a = 0, 1, 2 stepping dot to dot, then 3 steps = the box again. L5 a 4×4 box with a = 0, 1, 2, 3 stepping, then "4 by 4 box → 4 squares" under the 2 and 3 pattern lines. L6 `16 × 1 = 16`; L7 `9 × 2 = 18`; L8 `4 × 3 = 12` and `1 × 4 = 4`; L9 `16 + 18 + 12 + 4 = 50` (parent VariantAnswer has this very table on this very grid: reuse it).
- **traps**: parent Traps, D 50 is the green card. In line order (one card each):
  - A 30: upright only (bank note).
  - B 40: 30 + 10, only diamonds (sides at 45°) counted as tilted squares: a = 1 in each of nine 2×2 boxes, a = 2 in the 4×4 box. Show the big one.
  - C 44: 30 + 9 + 4 + 1, one tilted square per box of size 2, 3, 4; mirror twins and the rest of the 4×4 box missed.
  - E 54: 50 + 4, a fourth square given to each of the four 3×3 boxes (step 3 is step 0 again).
- **variant**: L0 the 5 × 6 grid, "30 dots in 5 rows of 6". L1 "Tilted ones count too." **try2**: pause, `seconds={5}`, that grid.
- **variant-answer**: parent VariantAnswer, one table row per box size (numbers in the variant list above), slides through its spots.
  L4 the sum without its result; L5 the result. Answer "70".
- **recap**: parent Recap. L1 "Never forget the tilted ones!". L2 `<SignOff text="See you at the next one!" />`.

## As built (differs from the plan above)
- Own 48 px+ `Tally`, `Pill`, `Arrow`; every reveal keyed to `words.json` by `wf` (throws on a missing phrase). `Hop` replaces `Slide`: shapes jump, never glide.
- asked and try1 keep the full prompt card, the choices and the grid. The asked checks sit in one row under them.
- traps: choice cards on top, one figure and 2-3 lines per trap below. variant-answer also draws the tilted squares in the last box of each size.
- tilted L5 has a chip "2 + 1 = 3"; boxtrick L3–L4 marks the stepping corners with red dots.

## Not on screen before
- 50 as a result or a ✓: tilted L9 (its choice chip is fine). 30 as the upright total: the last line of upright.
- 70 and any square on the variant grid: variant-answer.
- The steps of a square: no smooth turning. Corners jump from dot to dot, because an in-between square does not count.
- Figures: dots equally spaced both ways, as the prompt says; no other length is labelled, so nothing drawn measures the answer.

## Thumb
Chip "AMC 8 Practice", hook **"How Many Fit?"**. Figure: the plain 5×5 grid with one green 1×1 square and one green 3×3 square, not overlapping: (0,0) size 1 and (1,1) size 3. No tilted square, no number.

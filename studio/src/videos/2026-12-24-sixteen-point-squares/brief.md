# Build brief: 2026-12-24-sixteen-point-squares
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-450` (level 5). Answer **20** (choice D, index 3). Variant (4 rows of 7 dots): **50**.
Parent: `2026-10-29-dot-grid-squares` (4 rows of 5 dots, answer 30). Built from `2026-12-24-five-by-five-dot-squares` (same narration pattern, word cues
in `wf`, `Hop` / `Tally` / `BigBox`): shapes hop from dot to dot, numbers appear as they are spoken. 50 lines. Lines are 0-based per scene, as in `at(scene, i)`.

Prompt (verbatim): "The figure shows 16 points in a square array. How many squares have all four corners among these points? (Count tilted squares too.)"
Choices, in order: A 14, B 16, C 18, D 20, E 21.

## The maths
Every square, upright or tilted, sits in one snug upright k×k box, and each box holds k of them: `boxSquare(bx, by, k, a)`, a = 0 (the box
itself) to k−1. A side of the tilted square with step a goes k−a across and a down, so the two steps add up to k.
- This grid (4 rows × 4 columns): 1×1: 3 across × 3 down = 9 boxes × 1 = 9; 2×2: 2 across × 2 down = 4 boxes × 2 = 8; 3×3: 1 across × 1 down = 1 box × 3 = 3. Total 20: 14 upright, 6 tilted.
- Variant (4 × 7): 1×1: 6 across × 3 down = 18 boxes × 1 = 18; 2×2: 5 across × 2 down = 10 boxes × 2 = 20; 3×3: 4 across × 1 down = 4 boxes × 3 = 12. Total 50.
Coordinates here are (column, row) with row 0 at the TOP, as in `lib/grid.tsx`; "at (c,r)" is the box's top-left dot.

## Scenes
- **intro** (new line): the 4×4 grid, big and centred, all dots there from frame 0. On "How many can you catch?" ONE upright 1×1 square draws at (0,2). No number but "16 points".
- **question**: L0 the shared name clip. Prompt card with THIS prompt. L1 highlight "16 points in a square array"; L2 "all four corners"; L3 "Count tilted squares too", with one small tilted square as in the parent (a=1, box 2, at (1,0)); L4 the chips.
- **asked**: parent Asked, shorter: L0 rings on four dots, then a 1×1 square through them; L1 checks "Small", "Bigger", "Tilted", "Each one counted once" (figure: a 1×1 at (2,0), a 2×2 at (0,1)).
- **try1** (pause, `<Countdown seconds={5}>`): the grid and "How many squares?".
- **upright**: L0 pill "Upright squares". L1 brackets "3 across", "3 down". L2 nine tiles counted in, row `3 × 3 = 9`. L3 slide 2×2 through 4 spots, `2 × 2 = 4`. L4 the 3×3 outline once, `1`. L5 `9 + 4 + 1 = 14`. No dashed 4×4 square.
- **tilted**: L0 carries over "Upright 14". L1 the small tilted square, side bracket "1" across and "1" down (side (1,0)→(2,1)).
  L2 the neighbouring side (0,1)→(1,0) lights up with its own "1" across, then the dashed 2×2 box and the chip "1 + 1 = 2". L4 the bigger one (k = 3, a = 1), bracket "2" across, "1" down (side (1,0)→(3,1)).
  L5 its dashed 3×3 box, then the twin (a = 2) in the second colour. L3 slide the small one through 4 boxes, row "Small tilted 4". L4–L5 as the parent, at (0,0). L6 no slide: the one 3×3 box with both twins, row "Big tilted 2". L7 chips "2 + 1 = 3" and "1 + 2 = 3", each with its side lit on its own twin. L8 `14 + 4 + 2`; L9 `= 20` + Answer "D 20", chime, confetti.
- **boxtrick**: parent BoxTrick. L0 pill "The box trick". L1 three small boxes, each with a square inside. L2 a 2×2 box = 2 squares.
  L3–L4 a 3×3 box with a = 0, 1, 2 stepping dot to dot, then 3 steps = the box again. L5 "boxes × squares in each box". L6 nine 1×1 `9 × 1 = 9`; L7 `4 × 2 = 8`; L8 `1 × 3 = 3`; L9 `9 + 8 + 3 = 20`.
- **traps**: parent Traps, D 20 is the green card. In line order (one card each):
  - A 14: upright only, no tilted (bank note).
  - B 16: 20 − 4, the four small tilted squares missed: the sum 14 + 2 big tilted, then the missed diamond hops through its 4 boxes (red, dashed), leaving faint copies so all 4 stay visible.
  - C 18: 14 + 4, the two bigger tilted squares missed (bank note): the small diamond hops through its 4 boxes, then the two missed ones draw in red, dashed.
  - E 21: 20 + 1, the outer 3×3 square counted at 0 steps and again at 3 steps: flash the same outline twice. Lines top to bottom in spoken order: twice, 20 + 1 = 21, the steps.
- **variant**: L0 the 4 × 7 grid, "28 dots in 4 rows of 7". L1 "Tilted ones count too." **try2**: pause, `seconds={5}`, that grid.
- **variant-answer**: parent VariantAnswer, one table row per box size (numbers in the variant list above), slides through its spots.
  L3 the sum without its result; L4 the result. Answer "50".
- **recap**: parent Recap. L1 "Never forget the tilted ones!". L2 `<SignOff text="Keep counting!" />`.

## Not on screen before
- 20 as a result or a ✓: tilted L9 (its choice chip is fine). 14 as the upright total: the last line of upright.
- 50 and any square on the variant grid: variant-answer.
- The steps of a square: no smooth turning. Corners jump from dot to dot, because an in-between square does not count.
- Figures: dots equally spaced both ways, as the prompt says; no other length is labelled, so nothing drawn measures the answer.

## Thumb
Chip "AMC 8 Practice", hook **"Did You Miss One?"**. Figure: the plain 4×4 grid with one green 2×2 square at (0,1). No tilted square, no number.

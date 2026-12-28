# Build brief: 2026-12-24-twenty-dot-squares
AMC 8-style, `amc_practice_amc8_counting_template:c1-521` (level 5). Answer **30** (choice E, index 4). Variant (3 rows of 7 dots): **22**.
Parent: `2026-10-29-dot-grid-squares` (4 rows of 5 dots, answer 30). Same scene ids and components (`Slide`, `boxSquare`, `BigBox`, `Row`);
change COLS / ROWS, the counts and the line numbers below. 50 lines. Lines are 0-based per scene, as in `at(scene, i)`.

Prompt (verbatim): "The 20 dots shown are equally spaced in 4 rows and 5 columns. How many squares have all four corners at dots?"
Choices, in order: A 20, B 24, C 26, D 28, E 30.

## The maths
Every square, upright or tilted, sits in one snug upright k×k box, and each box holds k of them: `boxSquare(bx, by, k, a)`, a = 0 (the box
itself) to k−1. A side of the tilted square with step a goes k−a across and a down, so the two steps add up to k.
- This grid (4 rows × 5 columns): 1×1: 4 across × 3 down = 12 boxes × 1 = 12; 2×2: 3 across × 2 down = 6 boxes × 2 = 12; 3×3: 2 across × 1 down = 2 boxes × 3 = 6. Total 30: 20 upright, 10 tilted.
- Variant (3 × 7): 1×1: 6 across × 2 down = 12 boxes × 1 = 12; 2×2: 5 across × 1 down = 5 boxes × 2 = 10. Total 22.
Coordinates here are (column, row) with row 0 at the TOP, as in `lib/grid.tsx`; "at (c,r)" is the box's top-left dot.

## Scenes
- **intro** (new line): the 4×5 grid as pegs (dots with a soft shadow, on a light board), there from frame 0. An amber rubber band stretches from peg to peg into ONE upright 1×1 square at (1,1), snapping to dots (no in-between shape held). Later scenes use plain dots.
- **question**: L0 the shared name clip. Prompt card with THIS prompt. L1 highlight "20 dots … 4 rows and 5 columns"; L2 "all four corners at dots"; L3 the chips. This prompt does NOT mention tilted squares: draw none and drop the parent's "including tilted ones" text.
- **asked**: L0 rings on four dots, then a 1×1 square through them. L1 a rule card "Four corners on dots". No tilted square, no "Tilted" check, no hint chip.
- **try1** (pause, `<Countdown seconds={5}>`): the grid and "How many squares?".
- **upright**: L0 pill "Upright squares". the parent's scene with lines merged: L1 brackets "4 across", "3 down". L2 twelve tiles, `4 × 3 = 12`. L3 slide 2×2 through 6 spots, `3 × 2 = 6`. L4 3×3 in 2 spots, `2`. L5 dashed red 4×4 with ✗, `0`. L6 `12 + 6 + 2 = 20`.
- **tilted**: L0 carries over "Upright 20". L1 the small tilted square, side bracket "1" across and "1" down (side (1,0)→(2,1)).
  L2 the neighbouring side (0,1)→(1,0) lights up with its own "1" across, then the dashed 2×2 box and the chip "1 + 1 = 2". L4 the bigger one (k = 3, a = 1), bracket "2" across, "1" down (side (1,0)→(3,1)).
  L5 its dashed 3×3 box, then the twin (a = 2) in the second colour. L0 pill "Does it have to sit straight?". Then the parent's scene: L3 slide through 6 boxes, "Small tilted 6". L4–L5 as the parent. L6 twins through 2 boxes, `2 × 2 = 4`. L7 chips "1 + 1 = 2", "2 + 1 = 3", "1 + 2 = 3", then the dashed 4×4 ✗. L8 `20 + 6 + 4`; L9 `= 30` + Answer "E 30", chime, confetti.
- **boxtrick**: parent BoxTrick. L0 pill "The box trick". L1 three small boxes, each with a square inside. L2 a 2×2 box = 2 squares.
  L3–L4 a 3×3 box with a = 0, 1, 2 stepping dot to dot, then 3 steps = the box again. L5 "boxes × squares in each box". the parent's table: L6 `12 × 1 = 12`; L7 `6 × 2 = 12`; L8 `2 × 3 = 6`; L9 `12 + 12 + 6 = 30`.
- **traps**: parent Traps, E 30 is the green card. In line order (one card each):
  - A 20: upright only (bank note).
  - B 24: 20 + 4, the six small tilted squares missed (bank note).
  - C 26: 20 + 6, the four bigger tilted squares missed (bank note).
  - D 28: 30 − 2, the mirror twin missed in each of the two 3×3 boxes.
- **variant**: L0 the 3 × 7 grid, "21 dots in 3 rows of 7". L1 "Tilted ones count too." **try2**: pause, `seconds={5}`, that grid.
- **variant-answer**: parent VariantAnswer, one table row per box size (numbers in the variant list above), slides through its spots.
  L3 the sum without its result; L4 the result. L2 a dashed red 3×3 box hanging one unit below the bottom row, ✗. Answer "22".
- **recap**: parent Recap. L1 "Never forget the tilted ones!". L2 `<SignOff text="Have a great week!" />`.

## Not on screen before
- 30 as a result or a ✓: tilted L9 (its choice chip is fine). 20 as the upright total: the last line of upright.
- 22 and any square on the variant grid: variant-answer.
- The steps of a square: no smooth turning. Corners jump from dot to dot, because an in-between square does not count.
- Figures: dots equally spaced both ways, as the prompt says; no other length is labelled, so nothing drawn measures the answer.

## Thumb
Chip "AMC 8 Practice", hook **"Stretch the Band!"**. Figure: the 4×5 pegs with an amber rubber band around one upright 2×2 square at (0,1). No tilted square (it is the whole trap), no number.

## As built
Base = `2026-12-24-five-by-five-dot-squares` (same family, newer than the parent): `Hop` / `Tally` / `Side` / `BigBox`; every cue comes from `words.json`.
- intro: the band goes round 1 peg, then 2, 3 and the 1x1 square at (1,1). asked: the rule is text under the grid, not a card; prompt and choices stay.
- upright L5: "4 tall" / "3 tall" arrows; the X lands on "tall", the 0 on "so".
- tilted: the pill turns into "Tilted squares" at L1. L2 chip "1 + 1 = 2", L5 "2 + 1 = 3"; L7 shows only "2 + 1 = 3" and "1 + 2 = 3" (what is spoken).
- boxtrick L5: "2 by 2 box -> 2 squares", "3 by 3 box -> 3 squares", "boxes x box size"; the 3x3 box stays up.
- variant-answer L0-L1: "6 across x 2 down = 12 boxes" style line under the grid; L2 "2 tall" arrow.
- After the review: tilted L7 draws the 4x4 on "fits" and its X on "so"; the 2x2 box of boxtrick L2 stays until "box" in L3; a trap card stays until the next choice's number is spoken.

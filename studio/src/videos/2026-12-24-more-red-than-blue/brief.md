# Build brief: 2026-12-24-more-red-than-blue

AMC 8-style explainer, `amc_practice_amc8_counting_template:c1-999` (Level 4). Answer **1/6**, index 2 (choice C). Variant answer **2/7 (3 red, 5 blue, draw three)**.
NEAR (new script). For the bag and marble look: 2026-12-22-colors-in-four-marbles (a different question).

Prompt (verbatim): "A bag has \(4\) red and \(5\) blue marbles. Four marbles are drawn at random without replacement. What is the probability that more of them are red than blue?"
Choices, in order: \(\frac{1}{126}\), \(\frac{5}{42}\), \(\frac{1}{6}\), \(\frac{10}{21}\), \(\frac{1}{2}\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers below are 1-based inside each scene. `caption_digits` is on; overrides are in `captions`.
- No bank figure, nothing to scale. Say and show "AMC 8-style". Prompt card and choice row on screen from question L2; the last question line pulses each choice as it is read.
- Every number appears with the line that says it. Fractions are stacked KaTeX. Reveal lines: one strong beat, chime at the line's end, the correct choice turns green.
- try1 / try2: PauseCard with the question still visible, Countdown 5 = `hold`. Traps: red cards (#ef4343), the voiced one bright, the others dim.

## Never on screen early
- Before the pause: no group table, no counts of good groups, no tie chip and no trays with the good cases (that is the method and gives away traps A and D).
- Before sol1-cases L5: 21. Before sol1-cases L7: 1/6 outside the choice row. Before variant-answer L4: 2/7 as the variant's answer.

## Shared visual
Bag plus round marbles with a letter on each: red #ef4343 (R), blue #3b82f6 (B). A tray with four slots. Key picture in solution 1: a table "reds : blues → groups" with rows 4:0, 3:1, 2:2, 1:3, 0:4.

## Scenes
- **intro**: bag with 4 R and 5 B, four marbles leaving it as gray "?"; a red flag and a blue flag.
- **question** L2 bag. L3 tray with 4 gray slots, "stays out". L4 `red > blue ?`. L5 choices.
- **asked** L1 an arrow back into the bag, crossed out. L2 tray of four gray "?", chip "red > blue ?".
- **sol1-total** L1 marbles get small numbers 1 to 9. L2 `9 × 8 × 7 × 6 = 3024`. L3 four marbles shuffling, `4 × 3 × 2 × 1 = 24`. L4 `3024 ÷ 24 = 126`.
- **sol1-cases** L1 tray R R B B, chip "tie: no"; trays R R R R and R R R B, chip "yes". L2 row 4:0 → 1. L3 four reds, the one left behind dims in turn, `4`. L4 five blues light in turn, `4 × 5 = 20`. L5 `1 + 20 = 21`. L6 `21/126`. L7 `1/6`, choice C green.
- **sol2** L1 empty tray, one slot at a time. L2 `4/9 × 3/8 × 2/7 × 1/6`. L3 `24/3024 = 1/126`. L4 `5/9 × 4/8 × 3/7 × 2/6`, slots B R R R. L5 `120/3024 = 5/126`. L6 the blue slides through slots 1 to 4, `× 4`. L7 `20/126 + 1/126 = 21/126 = 1/6`. L8 chip "4 spots for the blue".
- **traps** L1 only row 4:0 lit. L2 row 2:2 lit, 60. L3 `4 × 3 = 12`, `12 ÷ 2 = 6`. L4 `5 × 4 ÷ 2 = 10`, `6 × 10 = 60`. L5-L6 the whole table: 1, 20, 60, 40, 5 (sum 126), red part 21. L7 15 against 20.
- **variant** L1 bag 3 R, 5 B, tray of 3. L2 `red > blue ?`. No choices.
- **variant-answer** L1 `8 × 7 × 6 ÷ 6 = 56`. L2 rows 3:0 → 1 and 2:1 → `3 × 5 = 15`. L3 `16/56`, ÷ 8 top and bottom. L4 `2/7`.
- **recap** L1 "case + case". L2 tie tray crossed out. L3 SignOff "Keep counting!".

## Traps
1/126 = all red only (bank note) · 10/21 = 60/126, the tie (bank) · 1/2 = "fifty fifty" (ours, worded as "what you'd get if") · 5/42 = 15/126, no natural slip: shown too small, since 3 red + 1 blue alone gives 20.

## Thumb
Hook "Who's Ahead?". Bag, and a tray of four gray "?" marbles between a red flag and a blue flag. Do not draw a tray of R R R R or R R B B (two of the traps).

Title: `5 Blue, 4 Red: Can Red Win? | AMC 8 Probability`

## As built
Own files: `parts.tsx`, `scenes1-3.tsx`, `Composition.tsx`. Differences from the plan: sol1-cases shows only rows 4:0 and 3:1 of the table (all five rows come in traps); traps = a 2×2 grid of red cards (A, D / E, B; the voiced one bright) beside the table, pairs math under it, then 15 against 20 as two bars; sol2 L6 shows `4 × 5/126 = 20/126` then `20/126 + 1/126 = 21/126 = 1/6`; the blue arcs over the reds from slot to slot with an amber ring; the variant answer uses a small table (3:0 → 1, 2:1 → 15) with `3 × 5 = 15`.

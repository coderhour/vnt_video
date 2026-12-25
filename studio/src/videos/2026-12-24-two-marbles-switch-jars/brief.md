# Build brief: 2026-12-24-two-marbles-switch-jars

AMC 8-style explainer, `amc_practice_amc8_counting_template:c1-995` (Level 4). Answer **16/35**, index 2 (choice C). Variant answer **13/30 (jars 4 R 1 B and 1 R 3 B)**.
NEAR (new script). For marble looks: 2026-12-21-blue-before-second-red (a different question).

Prompt (verbatim): "Jar 1 has \(3\) red and \(2\) blue marbles. Jar 2 has \(2\) red and \(3\) blue marbles. Two marbles are picked at random from jar 1 and put into jar 2. Then one marble is drawn at random from jar 2. What is the probability that it is red?"
Choices, in order: \(\frac{2}{5}\), \(\frac{3}{7}\), \(\frac{16}{35}\), \(\frac{1}{2}\), \(\frac{4}{7}\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers below are 1-based inside each scene. `caption_digits` is on; overrides are in `captions`.
- No bank figure, nothing to scale. Say and show "AMC 8-style". Prompt card and choice row on screen from question L2; the last question line pulses each choice as it is read.
- Every number appears with the line that says it. Fractions are stacked KaTeX. Reveal lines: one strong beat, chime at the line's end, the correct choice turns green.
- try1 / try2: PauseCard with the question still visible, Countdown 5 = `hold`. Traps: red cards (#ef4343), the voiced one bright, the others dim.

## Never on screen early
- Before the pause: the two movers are gray "?" marbles. No colors for them, no 3/5 or 2/5 split of the seven.
- Before sol1-draw L5: 32. Before sol1-draw L6: 16/35 outside the choice row. Before variant-answer L5: 13/30.

## Shared visual
Bag plus round marbles with a letter on each: red #ef4343 (R), blue #3b82f6 (B). Two glass jars labelled 1 and 2. Movers keep a purple #7b61ff ring all the time, so "where it started" can be seen in jar 2.

## Scenes
- **intro**: two jars, two gray ringed marbles arc from jar 1 to jar 2.
- **question** L2 jar 1 R R R B B, jar 2 R R B B B. L3 two gray "?" movers go across. L4 one marble leaves jar 2, `P(red) = ?`. L5 choices.
- **asked** L1 jar 2: `5 + 2 = 7`, jar 1 keeps 3. L2 the two ringed "?" pulse.
- **sol1-moves** L1 jar 1 with five marbles. L2 `5 × 4 = 20`, `20 ÷ 2 = 10 pairs`. L3 RR → 3 (each red left out in turn). L4 RB → `3 × 2 = 6`. L5 BB → 1, `3 + 6 + 1 = 10`.
- **sol1-draw** three rows, movers | jar 2 reds of 7 | pairs. L1 RR: 4 of 7. L2 RB: 3 of 7, BB: 2 of 7. L3 `10 × 7 = 70`. L4 `3 × 4 + 6 × 3 + 1 × 2`. L5 `12 + 18 + 2 = 32`, `32/70`. L6 `16/35`, choice C green.
- **sol2** L1 the drawn marble with a "from?" tag. L2 five plain marbles, two ringed; `5/7`, `2/5`. L3 `5/7 × 2/5 = 10/35`. L4 ringed pair, `2/7`, `3/5`. L5 `2/7 × 3/5 = 6/35`. L6 `16/35`. L7 chip "no list needed".
- **traps** L1 movers R R, 4 of 7. L2-L3 movers R B, 3 of 7, "6 of 10 pairs". L4 jar 2 with no movers, 2 of 5. L5 one big jar, 5 of 10. L6 three marbles still in jar 1.
- **variant** L1 jar 1 R R R R B, jar 2 R B B B. L2 two "?" movers, then one draw. L3 `P(red) = ?`. No choices.
- **variant-answer** L1 `4 + 2 = 6`. L2 `4/6 × 1/4 = 1/6 = 5/30`. L3 `2/6 × 4/5 = 8/30`. L4 `5/30 + 8/30`. L5 `13/30`.
- **recap** L1 two paths into one marble, "path + path". L2 SignOff "Don't lose your marbles!".

## Traps
4/7 = both movers red (bank note) · 3/7 = one of each always moves · 2/5 = jar 2 before the move · 1/2 = both jars poured together, 5 of 10 (the last three are ours, worded as "what you'd get if").

## Thumb
Hook "What Moved?". Two jars and two gray "?" marbles in the air between them. No fraction; do not color the movers.

Title: `Two Marbles Switch Jars: Red Next? | AMC 8 Probability`

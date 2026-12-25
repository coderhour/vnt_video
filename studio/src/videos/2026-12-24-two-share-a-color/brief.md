# Build brief: 2026-12-24-two-share-a-color

AMC 8-style explainer, `amc_practice_amc8_counting_template:c1-990` (Level 4). Answer **5/7**, index 2 (choice C). Variant answer **19/28 (3 red, 3 blue, 2 green)**.
NEAR (new script). For the bag and marble look: 2026-12-22-colors-in-four-marbles (a different question).

Prompt (verbatim): "A bag has \(4\) red, \(3\) blue and \(2\) green marbles. Three marbles are drawn at random without replacement. What is the probability that at least two of them are the same color?"
Choices, in order: \(\frac{2}{7}\), \(\frac{1}{2}\), \(\frac{5}{7}\), \(\frac{65}{81}\), \(\frac{6}{7}\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers below are 1-based inside each scene. `caption_digits` is on; overrides are in `captions`.
- No bank figure, nothing to scale. Say and show "AMC 8-style". Prompt card and choice row on screen from question L2; the last question line pulses each choice as it is read.
- Every number appears with the line that says it. Fractions are stacked KaTeX. Reveal lines: one strong beat, chime at the line's end, the correct choice turns green.
- try1 / try2: PauseCard with the question still visible, Countdown 5 = `hold`. Traps: red cards (#ef4343), the voiced one bright, the others dim.

## Never on screen early
- Before the pause: do not show the tray R B G as "the only miss", and no 1 − … (that is the method).
- Before sol1-flip L2: 2/7 outside the choice row. Before sol1-flip L4: 5/7. Before variant-answer L5: 19/28.

## Shared visual
Bag plus round marbles with a letter on each: red #ef4343 (R), blue #3b82f6 (B), green #0cc281 (G). A tray with three slots. A strip of 84 small cells for the groups: 24 gray "miss", 60 "match".

## Scenes
- **intro**: a hand and a bag, three gray "?" marbles.
- **question** L2 bag with 4 R, 3 B, 2 G. L3 tray with 3 gray slots, "stays out". L4 "at least 2 the same color". L5 choices.
- **asked** L1 trays R R B and R R R as examples, both with a check. L2 `4 + 3 + 2 = 9`.
- **sol1-total** L1 tray R B G, "no match". L2 chip "misses first". L3 `9 × 8 × 7 = 504`. L4 the 6 orders of one group, `504 ÷ 6 = 84`.
- **sol1-flip** L1 `4 × 3 × 2 = 24`, 24 cells turn gray. L2 `24/84 = 2/7`. L3 `1 − 2/7`. L4 `5/7`, choice C green, the other 60 cells light up.
- **sol2** table of cases. L1 title. L2 `4 × 3 = 12`, `12 ÷ 2 = 6` red pairs. L3 `6 × 5 = 30`. L4 `3 × 6 = 18`. L5 `1 × 7 = 7`. L6 RRR 4 (each red left out in turn), BBB 1, GGG 0, sum 5. L7 `30 + 18 + 7 + 5 = 60`. L8 `60/84 = 5/7`. L9 chip "short case? count the misses".
- **traps** L1 the 24 gray cells lit. L2 marble going back. L3 `6 × 24/729 = 16/81`, crossed out. L4 `4 × 3 = 12`, `1 − 12/84 = 6/7`. L5 each red-blue pair joins two greens, 24. L6-L7 60 cells against 24.
- **variant** L1 bag 3 R, 3 B, 2 G, L2 tray of 3. L3 "at least 2 match in color". No choices.
- **variant-answer** L1 `8 × 7 × 6 ÷ 6 = 56`. L2 `3 × 3 × 2 = 18`. L3 `56 − 18 = 38`. L4 `38/56`, ÷ 2. L5 `19/28`.
- **recap** L1 "at least → look at the opposite". L2 `1 − P(opposite)`. L3 SignOff "Enjoy the treats!".

## Traps
2/7 = all different, the opposite (bank note) · 65/81 = with putting back (bank) · 6/7 = 12 misses, greens forgotten (ours, shown as arithmetic) · 1/2 = "fifty fifty" (ours, worded as "what you'd get if").

## Thumb
Hook "Same Color?". Bag, and a tray with three gray "?" marbles. No tray of R B G (that is the miss) and no numbers.

Title: `Grab 3 Marbles: Do Two Match? | AMC 8 Probability`

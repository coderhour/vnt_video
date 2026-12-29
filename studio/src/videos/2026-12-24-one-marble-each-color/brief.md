# Build brief: 2026-12-24-one-marble-each-color

AMC 8-style explainer, `amc_practice_amc8_counting_template:c1-977` (Level 4). Answer **3/11**, index 3 (choice D). Variant answer **1/4 (2 red, 3 blue, 5 green)**.
NEAR (new script). For the bag and marble look: 2026-12-22-colors-in-four-marbles (a different question).

Prompt (verbatim): "A bag has \(3\) red, \(4\) blue and \(5\) green marbles. Three marbles are drawn at random without replacement. What is the probability that one marble of each color is drawn?"
Choices, in order: \(\frac{1}{22}\), \(\frac{1}{11}\), \(\frac{5}{24}\), \(\frac{3}{11}\), \(\frac{1}{3}\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers below are 1-based inside each scene. `caption_digits` is on; overrides are in `captions`.
- No bank figure, nothing to scale. Say and show "AMC 8-style". Prompt card and choice row on screen from question L2; the last question line pulses each choice as it is read.
- Every number appears with the line that says it. Fractions are stacked KaTeX. Reveal lines: one strong beat, chime at the line's end, the correct choice turns green.
- try1 / try2: PauseCard with the question still visible, Countdown 5 = `hold`. Traps: red cards (#ef4343), the voiced one bright, the others dim.

## Never on screen early
- Before sol1-total L4: 220. Before sol1-good L3: 60. Before sol1-good L5: 3/11 outside the choice row. Before variant-answer L4: 1/4.
- A tray R B G may be shown as the goal in asked L2, but nothing about its order before the pause (trap A).

## Shared visual
Bag plus round marbles with a letter on each: red #ef4343 (R), blue #3b82f6 (B), green #0cc281 (G). A tray with three slots. Solution 1 uses three columns (3 R, 4 B, 5 G) with a line joining one marble from each.

## Scenes
- **intro**: bag, three marbles come out as gray "?"; three empty color rings.
- **question** L2 bag with 3 R, 4 B, 5 G. L3 tray with 3 gray slots, "stays out". L4 three color rings, `P = ?`. L5 choices.
- **asked** L1 `3 + 4 + 5 = 12`. L2 tray R B G with "goal"; the marbles do not swap places.
- **sol1-total** L1 marbles get small numbers 1 to 12. L2 `12 × 11 × 10 = 1320`. L3 three marbles in their 6 orders. L4 `1320 ÷ 6 = 220`.
- **sol1-good** L1 red column, `3`. L2 blue `4`, green `5`. L3 joining lines sweep, `3 × 4 × 5 = 60`. L4 `60/220`, ÷ 20. L5 `3/11`, choice D green.
- **sol2** L1 empty tray. L2 R, `3/12`. L3 B `4/11`, G `5/10`. L4 `60/1320 = 1/22`. L5 list RBG RGB BRG BGR GRB GBR, 6. L6 GBR: `5/12 × 4/11 × 3/10`. L7 the tops 3, 4, 5 trade places over 12, 11, 10. L8 `6 × 1/22 = 6/22 = 3/11`. L9 chip "6 orders".
- **traps** L1 one order of the six lit. L2 marble going back, `6 × 60/1728 = 5/24`. L3 `12 × 12 × 12`, crossed out. L4 chip "1/3 each?". L5 `1 + 4 + 10 = 15` (RRR, BBB, GGG). L6 bars 15, 145, 60 for one, two, three colors (145 = 220 − 15 − 60). L7 one red joined to 4 × 5 = 20 pairs. L8 three such reds, 60.
- **variant** L1 bag 2 R, 3 B, 5 G, L2 tray of 3. L3 three rings, `P = ?`. No choices.
- **variant-answer** L1 `10 × 9 × 8 ÷ 6 = 120`. L2 `2 × 3 × 5 = 30`. L3 `30/120`. L4 `1/4`.
- **recap** L1 "groups you want / all groups". L2 "every order counts". L3 SignOff "Happy drawing!".

## Traps
1/22 = one order only (bank note) · 5/24 = with putting back · 1/3 = one, two, three colors taken as equally likely (both ours, worded as "what you'd get if") · 1/11 = 20/220, no natural slip: one red alone already makes 20 groups.

## Thumb
Hook "One of Each?". Bag, and three empty rings in red, blue and green with a "?" in the middle one. No numbers.

Title: `Red, Blue and Green in 3 Draws? | AMC 8 Probability`

## As built (Composition.tsx, after review)
- Every marble carries its letter (R/B/G) at >= 48 px, in the bags (scale 0.93-1), order lists, columns and rings. The 12 numbered marbles have "red / blue / green" under them. Bag on the left, card and choices to its right (question, asked, both pause cards).
- Sol 2 L7: the tops swap neighbour by neighbour, the one moving right hops over the other; ends on 3 · 4 · 5.
- Traps: C = `5/24 = (6×3×4×5)/(12×12×12)`, "6 orders, 3 × 4 × 5 ways each", 11 marbles in the bag and one red outside, the arrow back struck; E = pills, `1+4+10=15` with "all 3 reds / leave out 1 of 4 / 5×4×3÷6", bars 15 / 145 / 60 with `220 − 15 − 60 = 145`; B = `1/11 = 20/220`, 4 × 5 tick grid for one red, then three reds `20×3=60`.
- Last recap line reworded to "pick one marble at a time" (the voice said "drawer by drawer").

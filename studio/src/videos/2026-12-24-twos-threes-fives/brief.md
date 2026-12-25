# Build brief: 2026-12-24-twos-threes-fives
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-197` (level 4). Answer **c < a < b** (choice D, index 3). Variant: **3¹⁵ < 2²⁴ < 7⁹**.
Nearest: `2026-11-29-doubling-past-3-20` (NEAR: equation cards, 5³ = 125 against 2⁷ = 128 is its variant). Sibling with the same layout: `2026-12-24-hundred-twos-thirty-tens`.
Prompt (verbatim): "Let \(a = 2^{21}\), \(b = 3^{14}\) and \(c = 5^{9}\). Which is true?"
Choices A-E: a < b < c, a < c < b, b < c < a, c < a < b, c < b < a.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y = 860. All new drawing: equation cards and group tiles. Colours: a purple, b blue, c orange, everywhere. Choice letters only in round chips, never beside the names a, b, c.

## Group tiles (the key visual)
The counts are small enough to draw every factor: 21 twos, 14 threes, 9 fives. The tiles gather into equal groups and each group folds into one tile with its value.

## Not on screen before
- Before the pause: no bars, sizes or order of the cards that hints a ranking. Tiles all the same size; cards in the order a, b, c.
- `a < b`: `sol1-sevens` L4. 125: `sol1-threes` L2; 128: L3; `c < a`: L4. **The full chain and ✓ on D: `sol1-threes` L6.** The built values: `sol2`.
- Variant 256, 243, 343: `variant-answer` L2; **the order: L4**. Hide the choice row from `variant` on.

## Scenes
- **intro**: frame 0 the powers 2²¹, 3¹⁴, 5⁹ at equal size, "?" above.
- **question**: L1 card. L2 the three equations on their words. L3 "smallest → largest". L4 choices A, B, C. L5 choices D, E.
- **asked**: L1 rows of 21 twos, 14 threes, 9 fives (tiles wrapped, not lined up as bars). L2 bases, then exponents glow. **try1**: PauseCard, countdown 5.
- **sol1-sevens**: L1 21 and 14, `7 × 3`, `7 × 2`. L2 seven groups of `2 × 2 × 2 = 8`, `a = 8⁷`. L3 seven groups of `3 × 3 = 9`, `b = 9⁷`. L4 `8 < 9`, `a < b`.
- **sol1-threes**: L1 9 is not a multiple of 7; 9 and 21 are of 3. L2 `5³ = 125`, `c = 125³`. L3 `2⁷ = 128`, `a = 128³`. L4 `125 < 128`, `c < a`: strong beat. L5 `c < a` and `a < b` slide together, "?". L6 `c < a < b`, chip D green ✓, chime at line end.
- **sol2**: L2 `2¹⁰ = 1024`, `1024 × 1024 = 2²⁰ = 1,048,576`, one more `× 2`: `a = 2,097,152`. L3 `125 × 125 = 15,625`, `× 125`: `c = 1,953,125`. L4 `3⁷ = 2187`, `2187 × 2187 > 2000 × 2000 = 4,000,000`. L5 a number line in millions: just under 2, just over 2, over 4. L6 pill "Only a few steps each?".
- **traps** (red cards): L1 A, bases `2 < 3 < 5`. L2 E, exponents `9 < 14 < 21`. L3 base and exponent joined. L4 B, `125³ < 128³`. L5 C, b is the largest.
- **variant** / **try2**: cards 2²⁴, 3¹⁵, 7⁹ in that order. Countdown 5.
- **variant-answer**: L1 24, 15, 9, "3 groups each". L2 `2⁸ = 256`, `3⁵ = 243`, `7³ = 343`. L3 `243 < 256 < 343`. L4 `3¹⁵ < 2²⁴ < 7⁹` green, chime.
- **recap**: L1 match exponents, compare bases. L2 two at a time. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy regrouping!" />`.

## Traps, one line each
A = bases only. E = exponents only. B = the close pair swapped (5⁹ above 2²¹). C = b at the bottom; b is the largest.

## Thumb
Chip "AMC 8 Practice", hook **"Too Close to Call?"** (last word red). The powers 2²¹, 3¹⁴, 5⁹ at EQUAL size in one row. No order signs, no 125 or 128, no choice row.

# Build brief: 2026-12-24-hundred-twos-thirty-tens
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-173` (level 4). Answer **c < b < a** (choice E, index 4). Variant: **7²⁰ < 2⁶⁰ < 3⁴⁰**.
Nearest: `2026-11-29-doubling-past-3-20` (NEAR: equation cards and copies-of-a-factor groups). Sibling with the same layout: `2026-12-24-twos-threes-fives`.
Prompt (verbatim): "Let \(a = 2^{100}\), \(b = 10^{30}\) and \(c = 3^{60}\). Which is true?"
Choices A-E: a < c < b, b < a < c, b < c < a, c < a < b, c < b < a.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y = 860. All new drawing: equation cards and group tiles. Colours: a purple, b blue, c orange, everywhere. Choice letters only in round chips, never beside the names a, b, c.

## Group tiles (the key visual)
A power = a row of small factor tiles that gathers into equal groups; each group folds into one tile with its value, and a "×10 groups" or "30 of them" counter. Draw 3 groups, an ellipsis and the last one; never a wrong count without the ellipsis.

## Not on screen before
- Before the pause: no bars, sizes, digit counts or order of the cards that hints a ranking. Cards stay in the order a, b, c.
- 9³⁰: `sol1-pairs` L3. `c < b`: L5. 1024: `sol1-tens` L1. `b < a`: L4. **The full chain and ✓ on E: `sol1-tens` L6.** 729: `sol2` L4.
- Variant 8, 9, 7: `variant-answer` L2-L3; **the order: L5**. Hide the choice row from `variant` on.

## Scenes
- **intro**: frame 0 three cards: "100 twos", "30 tens", "60 threes" as factor tiles with ellipses, "?" above.
- **question**: L1 card. L2 the three equations appear on their words. L3 "smallest → largest". L4 choices A, B, C. L5 choices D, E.
- **asked**: L1 `2 × 2 × 2 × ⋯ × 2`, "100 twos". L2 bases, then exponents glow. **try1**: PauseCard, countdown 5.
- **sol1-pairs**: L1 b and c cards, exponents lit. L2 60 threes pair up, 30 pairs. L3 `3 × 3 = 9`, `c = 9³⁰`. L4 `9³⁰` over `10³⁰`, bases lit, `9 < 10`. L5 `c < b`.
- **sol1-tens**: L1 ten twos fold into `2¹⁰ = 1024`. L2 `a = 1024¹⁰`. L3 `10³ = 1000`, `b = 1000¹⁰`. L4 `1024 > 1000`, `b < a`. L5 `c < b` and `b < a` slide together, "?". L6 `c < b < a`, chip E green ✓, chime at line end.
- **sol2**: table, one row each for a, b, c. L2 100, 30, 60, "10 groups each". L3 a: 10 twos, 1024; b: 3 tens, 1000. L4 c: 6 threes, `3⁶ = 729`. L5 `729 < 1000 < 1024`, then `c < b < a`. L6 pill "A shared factor in the exponents?".
- **traps** (red cards): L1 A, bases `2 < 3 < 10`. L2 C, exponents `30 < 60 < 100`. L3 base and exponent joined. L4 D, `2¹⁰ = 1024`, not less than 1000. L5 B, `9³⁰ < 10³⁰`.
- **variant** / **try2**: cards 2⁶⁰, 3⁴⁰, 7²⁰ in that order. Countdown 5.
- **variant-answer**: L1 60, 40, 20, "20 groups each". L2 `2³ = 8`, `3² = 9`. L3 `7`. L4 `7 < 8 < 9`. L5 `7²⁰ < 2⁶⁰ < 3⁴⁰` green, chime.
- **recap**: L1 same exponent, compare bases. L2 `2¹⁰ = 1024`, a bit over 1000. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy grouping!" />`.

## Traps, one line each
A = bases only. C = exponents only. D = 2¹⁰ taken as less than 1000. B = c on top; fails because 9³⁰ < 10³⁰.

## Thumb
Chip "AMC 8 Practice", hook **"Which Is Biggest?"** (last word red). The three powers 2¹⁰⁰, 10³⁰, 3⁶⁰ at EQUAL size in one row. No order signs, no 1024, no choice row.

## As built
- question: card + choices up from its first frame (215); the three equations also appear under the factor tiles on their words. asked: bases / exponents light on cards, "a fair way to compare?".
- sol1-tens: ten-groups rows for a and b stay up together; the `a > b, so b < a` card holds until "from smallest" in L5, then `c < b` and `b < a` slide together over "? < ? < ?". Chip E goes green on "choice E".
- sol2 and variant-answer share one table (`Table`): power | "10 groups of" | one group's tiles | value with the new exponent.
- traps: two red panels per screen (A + C, then D + B) under the choice row, so each result stays up.
- Cue offset: sol2 L2 "one hundred, thirty and" is bunched in words.json; "thirty" starts at line frame 44 in the waveform, so `Sol2` uses fixed offsets 1 and 44 ("sixty" is right).
- Also from the waveform (words.json is late): "one thousand twenty-four" at sol1-tens L4+57 and sol2 L3+91, "one thousand" at sol2 L3+251, "one hundred" at traps L2+224.
- Table rows: the value comes on its word, "=" and the exponent together 24 frames later (no false "= 8"). `3⁶ = 729` stays until sol2 L6.
- Captions with 6 or 4 as a superscript are in words: the font has no glyph for them.
- recap L2 was reworded for the voice check: "keep this fact in mind" (was "remember this ruler").

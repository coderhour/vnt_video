# Build brief: 2026-12-24-five-roots-climbing
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-198` (level 4). Answer **c = ⁴√5** (choice C, index 2). Variant: **∛6**.
Nearest: `2026-12-24-five-giant-powers` (NEAR: five equal cards, two at a time; no voice yet). The bank's nearest by wording is unrelated.
Prompt (verbatim): "Let \(a = \sqrt{2}\), \(b = \sqrt[3]{3}\), \(c = \sqrt[4]{5}\), \(d = \sqrt[5]{6}\) and \(e = \sqrt[6]{7}\). Which is the largest?"
Choices A-E: a, b, c, d, e (choice letter = name, so one chip per number is enough).
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y = 860. All new drawing. Root index big enough to read (KaTeX `\sqrt[4]{5}`, index at least 48 px).

## Copy tiles (the key visual)
A power of a root = a row of copies of the card (6, 12 or 20 tiles, all drawn). The tiles gather into groups as long as the root index, and each group folds into the whole number under the root.

## Not on screen before
- Before the pause: no decimal values, no number line, no size hints. Never show decimals later either (the voice doesn't say them).
- 8, 9: `sol1-ab` L4, L5. 81: `sol1-bc` L2. 125: L3. 3125: `sol1-de` L2. 1296: L3. 49: L5. **✓ on C: `sol1-de` L7.**
- Variant 729: `variant-answer` L2; 1296 and 1000: L3; **∛6 green: L5**.

## Scenes
- **intro**: frame 0 the five root cards on a line, equal size (level, not a staircase).
- **question**: L1 card. L2 "5 numbers". L3 a, b, c on their words. L4 d, e. L5 all five pulse.
- **asked**: L1 `⁵√6 × ⁵√6 × ⁵√6 × ⁵√6 × ⁵√6 = 6` (never ⁴√5 here: it is the answer). L2 numbers under the roots 2, 3, 5, 6, 7 glow, then the indexes 2, 3, 4, 5, 6 (the square root's hidden 2 shown faint). **try1**: PauseCard, countdown 5.
- **sol1-ab**: L1 "larger number → larger power" (positive numbers). L2 a and b with an empty exponent box. L3 the indexes 2 and 3 light up, `2 | 6`, `3 | 6` drawn as `6 = 2 × 3 = 3 × 2`. L4 6 copies, 3 pairs, `a⁶ = 2³ = 8`. L5 2 groups of 3, `b⁶ = 3² = 9`. L6 `9 > 8`, b stays.
- **sol1-bc**: L1 `12 = 3 × 4`. L2 `b¹² = 3⁴ = 81`. L3 `c¹² = 5³ = 125`, c stays.
- **sol1-de**: L1 `20 = 4 × 5`. L2 `c²⁰ = 5⁵ = 3125`. L3 `d²⁰ = 6⁴ = 1296`, c stays. L4 `c¹² = 125`. L5 `e¹² = 7² = 49`. L6 "?". L7 `⁴√5`, chip C green ✓, chime at line end.
- **sol2**: table "12th power". L1 indexes 2, 3, 4, 6 lit. L2 a, b, c, e rows. L3 `2⁶ = 64`, 81, 125, 49 on their words; c glows. L4 d beside c: `1296 < 3125` (20th power). L5 pill "Roots share a small multiple?".
- **traps** (red cards): L1 E, 7 lit, `e¹² = 49`. L2 A, "gentlest root". L3 `64 < 125`. L4 B, `9 > 8` but `81 < 125`. L5 D, `1296 < 3125`.
- **variant** / **try2**: cards √3, ∛6, ⁴√10. Countdown 5.
- **variant-answer**: L1 "12th power". L2 `3⁶ = 729`. L3 `6⁴ = 1296`, `10³ = 1000`. L4 1296 glows. L5 `∛6` green, chime.
- **recap**: L1 a power that clears the roots. L2 whole numbers only. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy climbing!" />`.

## Traps, one line each
E = largest number under the root. A = the root that shrinks least. B = stopped after beating a. D = more under the root than c, but 1296 < 3125 at the 20th power.

## Thumb
Chip "AMC 8 Practice", hook **"Which Root Wins?"** (last word red). The five roots at EQUAL size in one row. No ✓, no powers, no choice row.

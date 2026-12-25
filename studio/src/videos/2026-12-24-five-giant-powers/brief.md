# Build brief: 2026-12-24-five-giant-powers
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-191` (level 4). Answer **d = 5¹⁵⁰** (choice D, index 3). Variant: **3⁵⁰**.
Nearest: `2026-11-29-doubling-past-3-20` (NEAR). Siblings with the same group tiles: `2026-12-24-hundred-twos-thirty-tens`, `2026-12-24-twos-threes-fives`.
Prompt (verbatim): "Let \(a = 2^{300}\), \(b = 3^{200}\), \(c = 10^{100}\), \(d = 5^{150}\) and \(e = 6^{120}\). Which is the largest?"
Choices A-E: a, b, c, d, e (choice letter = name, so one chip per number is enough).
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y = 860. All new drawing: five cards of EQUAL size, one colour each, and a ring (rounded frame) for two at a time.

## Group tiles (the key visual)
In a match, each power shows one group of factor tiles folding into its value, and the shared exponent as a "× 50 groups" tag. Draw one group and the tag, not all the groups.

## Not on screen before
- Before the pause: no bars, no size hints, no crown on a card.
- 8¹⁰⁰, 9¹⁰⁰: `sol1-first` L3, L4. 100 and 125: `sol1-second` L2. 3125 and 1296: `sol1-final` L2. **Crown and ✓ on D: `sol1-final` L4.**
- Variant 128, 243: `variant-answer` L2; 125, 100: L3; **3⁵⁰ crowned: L5**.

## Scenes
- **intro**: frame 0 the five powers around an empty ring.
- **question**: L1 card. L2 "5 numbers". L3 a, b, c equations on their words. L4 d, e. L5 all five pulse.
- **asked**: L1 exponent 300 glows, then base 10. L2 "largest = ?". **try1**: PauseCard, countdown 5.
- **sol1-first**: L1 the ring. L2 exponents 300, 200, 100, "100 groups". L3 `2³ = 8`, `a = 8¹⁰⁰`. L4 `3² = 9`, `b = 9¹⁰⁰`. L5 `10¹⁰⁰`, `8 < 9 < 10`; a and b step out.
- **sol1-second**: L1 100 and 150, "50 groups". L2 `10² = 100`, `5³ = 125`. L3 `125 > 100`, c steps out.
- **sol1-final**: L1 150 and 120, "30 groups". L2 `5⁵ = 3125`, `6⁴ = 1296`. L3 `3125 > 1296`, "?". L4 `5¹⁵⁰`, crown, chip D green ✓, chime at line end.
- **sol2**: table "one of 10 groups". L2 c `10¹⁰` = 10 billion. L3 a `2³⁰ = 8¹⁰`, b `3²⁰ = 9¹⁰`, both `< 10¹⁰`. L4 e `6¹² = 1296³ < 2000³` = 8 billion. L5 d `5¹⁵ = 3125³ > 3000³` = 27 billion. L6 d row green. L7 pill "All at once?".
- **traps** (red cards): L1 A 2³⁰⁰. L2 B `9 > 8`, `9 < 10`. L3 C, only a, b, c lit. L4 150 and 120 are not multiples of 100. L5 E `1296 < 3125`, "30 groups each".
- **variant** / **try2**: cards 2⁷⁰, 3⁵⁰, 5³⁰, 10²⁰ in that order. Countdown 5.
- **variant-answer**: L1 "10 groups each". L2 `2⁷ = 128`, `3⁵ = 243`. L3 `5³ = 125`, `10² = 100`. L4 243 glows. L5 `3⁵⁰` crown, green, chime.
- **recap**: L1 match exponents, compare bases. L2 ring, winner stays. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy comparing, champion!" />`.

## Traps, one line each
A = biggest exponent. B = beats a but loses to c. C = only the first three compared. E = bigger base than d, but 1296³⁰ < 3125³⁰.

## Thumb
Chip "AMC 8 Practice", hook **"Who Wins?"** (last word red). The five powers at EQUAL size around a ring. No crown, no 125 or 3125, no choice row.

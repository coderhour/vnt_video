# Build brief: 2026-12-24-divisor-360-by-six

AMC 8-style, question `amc_practice_amc8_mock_test_template:c2-878` (difficulty 4). Answer **1/2** (choice D, index 3). Variant answer **2/5 (240, multiple of 10)**.
Nearest video: `2026-12-14-pairs-product-six` (NEAR: it picks pairs of numbers; sibling `2026-12-24-tens-inside-3600` counts divisors that are multiples of ten, its prime-choice table can be reused).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. Text at least 48 px,
one equation per row, a number appears when it is said. Badge "AMC 8-style · Level 4". Main green `#0cc281`, second color purple `#7b61ff`,
traps `#ef4343`, right answers `#21c45d`. Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "A positive divisor of \(360\) is picked at random. What is the probability that it is a multiple of \(6\)?"
Choices: A \(\frac{1}{4}\), B \(\frac{1}{3}\), C \(\frac{3}{8}\), D \(\frac{1}{2}\), E \(\frac{2}{3}\).

## Not on screen before its line
- 24: sol1-all L3. 12 good ones: sol1-six L3 (the number 12 in `asked` is only an example divisor). 1/2 or a tick on D: sol1-six L5. Variant 2/5: variant-answer L5.
- Before the pause: no factorization, no full divisor list.

## Shared visual
Prime table: three columns "twos", "threes", "five" with tiles 0 1 2 3 / 0 1 2 / 0 1, x 160 to 1100. Equations x 1160 to 1860.

## Scenes
- intro: a big 360 and one face-down card with "?". question: prompt card, L4 choice row. asked: L1 `360 / 12 = 30`, `12 = 6 + 6`, check. L2 10, cross. L3 "multiples of 6 / all divisors".
- sol1-primes: L1 `360 = 36 x 10`. L2 `36 = 2 x 2 x 3 x 3`, `10 = 2 x 5`. L3 sorted `2 2 2 3 3 5`.
- sol1-all: L1 tiles for the twos, "4". L2 threes "3", five "2". L3 `4 x 3 x 2 = 24`.
- sol1-six: L1 `6 = 2 x 3`. L2 the 0 tiles for twos and threes are struck, "3" and "2". L3 five "2", `3 x 2 x 2 = 12`. L4 `12/24 = ?`. L5 `1/2`, chip D green.
- sol2: L1-L2 `6 x ? `, `360 = 6 x 60`. L3-L4 pairs 1-60, 2-30, 3-20, 4-15, 5-12, 6-10. L5 7, 8, 9 struck. L6 `6 x 2 = 12`, `12/24`. L7 compare chip.
- traps: below. variant: 240 with a face-down card. No factorization.
- variant-answer: L1 `240 = 24 x 10`, sorted 2 2 2 2 3 5. L2 `5 x 2 x 2 = 20`. L3 the 0 tiles for twos and five struck, 4, 2, 1. L4 `4 x 2 x 1 = 8`, `8/20 = ?`. L5 `2/5`.
- recap: L1 the table. L2 the 0 tiles struck, SignOff "Happy dividing!".

## Traps
- 2/3 E: 16 of 24, multiples of 3 only (bank note); 15 is the example. 1/3 B: 8 of 24, the divisors with no 3.
- 1/4 A: half of a half, as if each prime were a coin flip; really 3/4 have a 2. 3/8 C: half of 3/4; really 2/3 of 3/4 = 1/2.

## Thumb
Hook "Does 6 Fit?" (chip "AMC 8 Practice"). Figure: a big 360 and a fan of face-down cards, one turned with "?". No 24, 12 or fraction.

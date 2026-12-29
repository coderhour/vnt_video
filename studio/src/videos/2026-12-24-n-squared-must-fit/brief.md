# Build brief: 2026-12-24-n-squared-must-fit
AMC 8-style, question `amc_practice_amc8_number_theory_template:c1-144` (Level 4). Answer **24** (choice B, index 1). Variant answer **15**.
Nearest by wording `2026-12-21-two-power-plus-n` (NEAR, different maths). Same topic: `2026-12-24-square-divisors-12-factorial`.
Prompt (verbatim): "For how many positive whole numbers \(n\) is \(n^2\) a factor of \(2^6 \times 3^4 \times 5^3\)?"
Choices A-E: 18, 24, 36, 70, 140. The bank has no figure. Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before sol1: no halved exponents, no 4 / 3 / 2 choice counts, no 360, no pairing of the prime tiles.
- 24 appears only at sol1-answer L2 (L1 shows 4 x 3 x 2 with "?"). Variant: no 5 x 3 x 1 before variant-answer L4, no 15 before L5.

## Scenes
- intro: a tile "n" doubles into "n x n" and hovers over a box labelled 2^6 x 3^4 x 5^3.
- question: prompt card with the exponents big; L4 choice row.
- asked: L1 box of prime tiles: six 2s (green), four 3s (violet), three 5s (amber). L2 n = 10: 2, 5, 2, 5 light up, tick. L3 n = 7: two 7 tiles find no spot, cross.
- try1: countdown 5 s, question visible.
- sol1-double: n written twice as rows of tiles. L2 one 2 -> two, two 2s -> four. L3 other primes 7, 11, 13 bounce off.
- sol1-each: per prime the tiles split into two equal halves. L1 2s: 3 | 3. L2 chips 0, 1, 2, 3, "4". L3 3s: 2 | 2, chips 0, 1, 2, "3". L4 5s: 1 | 1 and one left; two 5s need four, red. L5 chips 0, 1, "2".
- sol1-answer: L1 4 x 3 x 2. L2 24, tick on B, chime.
- sol2: L1 tiles 2 2 2 3 3 5. L2 8 x 9 x 5 = 360. L4 the box 2^3 x 3^2 x 5 as the limit. L5-L7 pairs drop in: (1, 360), (2, 180), (3, 120), (4, 90), (5, 72), (6, 60), (8, 45), (9, 40), (10, 36), (12, 30), (15, 24), (18, 20).
  L8 18 and 20 meet in the middle. L9 12 x 2 = 24.
- traps: A (L1-L2) 3 x 3 x 2, the missing chip "3" comes back. C 4 x 3 x 3, 5^4 against 5^3. E (L4-L5) 7 x 5 x 4 = 140, chips 0-6, 0-4, 0-3. D (L6) 140 / 2 crossed.
- variant / try2: box 2^8 x 3^5 x 7.
- variant-answer: L1 chips 0-4, "5". L2 chips 0-2, "3". L3 chip 0, "1". L4 5 x 3 x 1. L5 15.
- recap: exponent halving 6 -> 3, 4 -> 2, 3 -> 1. Sign-off text "Dare to be square!".

## Thumb
Hook "Will it fit?" (last word red). Figure: a tile n x n over the box 2^6 x 3^4 x 5^3. No halved tiles, no 360.

## As built
- sol1-double L3 uses one blue "p" tile that bounces off the box for "any other prime" (7, 11, 13 are never spoken). sol2 L5-L7 pairs fill three columns of four; L8 boxes 18 x 20, L9 12 x 2 = 24, L10 text only.
- traps: one card per choice (A L1-L2, C L3, E L4-L5 with chips 0-6 / 0-4 / 0-3 turning red at L5, D L6 with "half the total: 140 / 2" struck).
- Reworded for TTS: sol2 L5 spells out "three hundred sixty / one hundred eighty / one hundred twenty"; traps L2 "But if n has three twos, its square has six."; traps L6 "cut each prime's count in half". verify.py `short` now = `say`.
- After review: rows with "=" show x between the tiles; sol1-answer has the 2 / 3 / 5 tiles above 4 x 3 x 2; sol2 L1-L2 put 8, 9, 5 under their tiles, L4 says "at most three 2s, two 3s and one 5".
  Results hold into the next line: asked L2, sol1-double L2, sol1-each L4, sol2 L9, traps L3, recap L1.

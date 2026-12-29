# 2026-12-24-multiple-of-seven-divisors (amc_practice_amc8_number_theory_template:c1-182)
**Answer:** 84, choice C (index 2); 84 = 2² × 3 × 7
**Variant:** 66 = 2 × 3 × 11 (smallest multiple of 11 with exactly 8 divisors)
**Parent:** 2026-11-19-sixteen-divisors (NEAR: same recipe and shapes, new "multiple of 7" condition). Siblings: 2026-12-24-eighteen-divisors, 2026-12-24-thirty-divisors.

**Prompt (verbatim):** What is the smallest multiple of \(7\) that has exactly \(12\) positive divisors?
**Choices:** A \(56\), B \(70\), C \(84\), D \(112\), E \(140\)

References are scene:line, lines counted from 0. Numbers on screen at 48 px or more; fractions with `\dfrac`.
The required prime (7, then 11) in violet #7b61ff, other primes green #0cc281. No measured figure.

## Scenes
- intro:0 tile 7 with divisor chips 1 and 7; a row of "?" tiles after it, tag "12 divisors: which one first?". No other multiple of 7 written.
- question (parent): :0 card, choices dimmed; :1 highlight "multiple of 7" and "exactly 12"; :2-:3 choices light up.
- asked: :0 parent (6 with 1, 2, 3, 6); :1 two chips "12 divisors" and "7 is one of them". try1:0 pause, countdown 5.
- sol1-recipe (parent, unchanged): :0 24; :1 its eight divisors; :2 2 × 2 × 2 × 3; :3 four options, two options; :4 (3 + 1) × (1 + 1) = 8.
- sol1-shapes (parent, four rows): :0 "multiply to 12"; :1 rows 12, 6 × 2, 4 × 3; :2 row 3 × 2 × 2.
- sol1-build (same rows fill in): :0 violet 7 tile "must be used", tag "bigger powers → smaller primes"; :1 row 1: 7^{11}, "giant"; :2 row 2: 2^5 × 7 = 32 × 7 = 224; :3 row 3: 2^3 × 7^2 = 8 × 49 = 392;
  :4 row 4: tiles 7, 2, 3; :5 2^2 × 3 × 7 = with empty slot.
- sol1-compare: :0 12 × 7 =, the other rows dim; :1 REVEAL 84, C chip, chime.
- sol2 (parent's divisor pair columns, choices in order): :0 56, 70, 84, 112, 140 each with "7 ×"; :1 56: 1·56, 2·28, 4·14, 7·8, count 8 ✗; :2 70: 1·70, 2·35, 5·14, 7·10, count 8 ✗;
  :3 84: 1·84, 2·42, 3·28; :4 4·21, 6·14, 7·12, count 12 ✓; :5 arrow "smallest first → stop".
- traps: :0 A and B: 8 divisors each; :1 D: 112 = 2^4 × 7, 5 × 2 = 10; :2 E: 140 = 2^2 × 5 × 7 (12 ✓), the 5 swaps for a 3; :3 60: 12 divisors ✓, multiple of 7 ✗.
- variant:0 card "multiple of 11, exactly 8 divisors, smallest?". try2:0 pause, countdown 5.
- variant-answer: :0 rows 8, 4 × 2, 2 × 2 × 2; :1 11^7 "giant"; :2 2^3 × 11 = 88; :3 2 × 3 × 11 = with empty slot; :4 rows compared; :5 REVEAL 66, chime.
- recap: :0 parent card; :1 "required prime → smallest primes → compare"; :2 "13, 8 divisors: ?", SignOff "Happy hunting!". Don't show that number (78).

## Traps
- A 56 and B 70: multiples of 7, but 8 divisors each.
- D 112: 10 divisors. E 140: has 12, but 5 was used in place of 3 (bank note), so it isn't the smallest.
- Unlisted slip: 60 has 12 divisors, but isn't a multiple of 7.

## Not on screen early
- Any shape before sol1-shapes; divisor counts of the choices before sol2 and traps; 84 (outside the choices) before sol1-compare:1; 88 before variant-answer:2; 66 before variant-answer:5.

## Thumb
Hook "Which One's First?"; chip "AMC 8 Practice"; big violet 7 tile with 12 empty divisor slots. No 84, none of the traps' numbers.

## As built
Code from sibling 2026-12-24-eighteen-divisors (words.json timing). intro: tile 7, chips 1 and 7, four "?" tiles. sol1-build L0 shows the 7 tile "must be used", L4 tiles 7, 2, 3.
sol1-compare: four values (7^11, 224, 392, 12 x 7) with the others dimmed, then 84 in a green ring (no sort). sol2: one pair list per choice (56, 70, 84), "56: 8 divisors" and "70: 8 divisors" stay top right, then right-hand tags "between 7 and 12: none", "6 pairs", "12 divisors".
traps: A and B chips together, then D, E, and 60 (chip without letter). variant-answer: three rows, the last "2 x 3 x 11 = ?" until 66. Thumb: violet 7 tile, ring of 12 dashed slots.

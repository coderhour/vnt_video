# Build brief: 2026-12-24-double-quadruple-plus-one

Question `amc_practice_amc8_number_theory_template:c1-970` (level 4). Answer **A = 3** (index 0). Variant (2p − 1 and 4p − 1 both prime) answer **5** (p = 2 and p = 3).
NEAR (topic only) `2026-11-30-square-plus-one-divides`: nothing to reuse but the stock lines.
`narration.json` and `verify.py` are the contract. L0 = first line. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime on both reveals.

Prompt (verbatim): "What is the sum of all primes \(p\) for which \(2p + 1\) and \(4p + 1\) are both prime?"
Choices: A 3, B 5, C 8, D 11, E 14.

## Look
A test table with columns p, 2p + 1, 4p + 1. Prime = green tile, multiple of 3 = red tile. Remainders: groups of three dots plus the loose dots.

## Not on screen too early
- No tested prime, table value, or mention of multiples of 3 before sol1-test.
- The final "sum = 3" and ✓ on A: not before sol1-why L8.
- Variant 5 as the sum: not before variant-answer L6 (5 appears at L4 only as 2 × 3 − 1).
- No figure to scale.

## Scenes
- **intro**: a "p" tile goes into a "× 2, + 1" machine and "?" comes out. No numbers.
- **question**: L1 prompt card; L2 choice row.
- **asked**: L0 three check boxes: p prime, 2p + 1 prime, 4p + 1 prime. L1 "find all, then add".
- **try1**: pause card, question and choices visible.
- **sol1-test**: L0 empty table. L1 row 2: 5, 9 red. L2 row 3: 7, 13 green, ✓. L3 row 5: 11, 21 = 3 × 7 red. L4 row 7: 15 red, last cell left as "–". L5 row 11: 23, 45 red. L6 the red 9, 21, 15, 45 lift out, "multiples of 3".
- **sol1-why**: L0 p as rows of 3 dots plus remainder 0, 1 or 2. L1 remainder 1: the picture doubles (the full rows stay full rows, 2 loose dots), then + 1 (3 loose). L2 the 3 loose dots make a new group; `2p + 1` = multiple of 3. L3 remainder 2: 4 × 2 + 1 = 9 loose dots, three groups. L4 `4p + 1` = multiple of 3. L5 "at least 5, multiple of 3 → not prime". L6 remainder 0: only p = 3. L7 the one green row. L8 "3", ✓ on A.
- **sol2**: L0 tiles p − 1, p, p + 1. L1 a bracket: one of them is a multiple of 3. L2 `2(p − 1) + 3 = 2p + 1`. L3 `4(p + 1) − 3 = 4p + 1`. L4 both side tiles crossed, p glows, p = 3.
- **traps** (red cards): L0 C 8 = 3 + 5, 21 red. L1 B 5. L2 E 14 = 3 + 11, 45 red. L3 D 11, 23 green but 45 red. L4 "check both".
- **variant**: L0 the plus signs flip to minus. L1 `2p − 1`, `4p − 1`. **try2**: pause.
- **variant-answer**: L0 `4 × 1 − 1 = 3`, 4p − 1 red. L1 smallest is p = 7, `4 × 7 − 1 = 27` red. L2 `2 × 2 − 1 = 3`, 2p − 1 red. L3 row 2: 3, 7 green. L4 remainder 0: only p = 3 is left, row 3: 5, 11 green. L5 `2 + 3`. L6 `= 5`.
- **recap**: L0 remainders 0, 1, 2. L1 "multiple of 3: prime only if it is 3". L2 `<SignOff start={at(scene, 2, 0.5)} text="See you at the next prime hunt!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Prime Every Time?"** (last word red). Figure: a "p" tile with arrows to big "2p + 1" and "4p + 1" tiles, each with "?". No tested values, no 3.

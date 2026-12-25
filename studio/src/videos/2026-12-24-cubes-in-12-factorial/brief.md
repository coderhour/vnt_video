# Build brief: 2026-12-24-cubes-in-12-factorial

Question `amc_practice_amc8_mock_test_template:c2-621` (level 4). Answer **C = 8** (index 2). Variant (cubes dividing 16!) answer **36**.
NEAR `2026-11-19-million-square-cube-factors`; siblings `2026-12-24-cubes-in-twelve-fourth` (12⁴) and `2026-12-24-square-divisors-12-factorial` (squares in 12!): space them apart when publishing.
`narration.json` and `verify.py` are the contract. L0 = first line. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals.

Prompt (verbatim): "How many positive perfect cubes divide \(12!\)?"
Choices: A 4, B 6, C 8, D 9, E 12.

## Look
Twelve number cards 1 to 12 that drop prime tiles (2 green, 3 violet, 5 amber, 7 and 11 grey) into bins. Tiles bundle in threes with a band.

## Not on screen too early
- 8 as a count, ✓ on C: not before sol1-count L6 (L5 shows `4 × 2`, no result). The 8 of "2 × 2 × 2 = 8" and the card 8 are plain, never green.
- No prime tiles before the pause. Roots only in sol2 L5.
- Variant count 36 not before variant-answer L6. Nothing to scale (no figure).

## Scenes
- **intro**: `12! = 479,001,600` small, blank block cubes with "?" around it.
- **question**: prompt card at L0; L1 marks `12!`; L2 `1 × 2 × 3 × ⋯ × 12`; L3 marks "perfect cubes" and "divide"; L4 pulses the choices.
- **asked**: L0 a 2×2×2 block, `2 × 2 × 2 = 8`. L1 one block, `1 × 1 × 1 = 1` ✓.
- **try1**: pause card, question and choices visible.
- **sol1-primes**: L0 cards 1 to 12. L1 cards 2, 4, 6, 8, 10, 12 drop 1, 2, 1, 3, 1, 2 tiles. L2 `1 + 2 + 1 + 3 + 1 + 2 = 10`. L3 cards 3, 6, 9, 12 drop 1, 1, 2, 1 tiles, "5". L4 two 5 tiles, one 7, one 11.
- **sol1-count**: L0 rule card with three equal groups. L1 multiples of three: 0, 3, 6, 9. L2 2s banded in threes: 0, 3, 6, 9 lit, one tile spare, "4 choices". L3 3s: 0, 3 lit, 6 struck, "2 choices". L4 bins 5, 7, 11 go grey. L5 `4 × 2`. L6 `= 8` big green. L7 ✓ on C.
- **sol2**: L0 `cube = root × root × root`. L1 root with three 2s → 9 ≤ 10 ✓; four → 12 ✗. L2 one 3 → 3 ≤ 5 ✓; two → 6 ✗. L3 one 5 → 3 > 2 ✗; 7 and 11 → 3 > 1 ✗. L4 `2 · 2 · 2 · 3 = 24`. L5 roots 1, 2, 3, 4, 6, 8, 12, 24, `8 roots → 8 cubes`. L6 "small biggest root → list".
- **traps** (red cards): L0 A 4: 3s bin covered, 27 marked "missed". L1 E 12: 0, 3, 6 on the 3s, 6 struck, `4 × 3`. L2 B 6: one tile per even card. L3 `6 twos → 0, 3, 6`, `3 × 2 = 6`; card 8 shows three tiles. L4 D 9: 125 = 5 × 5 × 5 added to the list, one 5 missing.
- **variant**: `16! = 1 × 2 × ⋯ × 16`. **try2**: pause.
- **variant-answer**: L0 `10 + 1 + 4 = 15` twos. L1 six 3s, three 5s. L2 0, 3, 6, 9, 12, 15, "6 choices". L3 "3 choices", "2 choices". L4 bins 7 (two tiles), 11, 13 grey. L5 `6 × 3 × 2`. L6 `= 36` green.
- **recap**: L0 banded tiles. L1 choices multiply, 0 chip glows. L2 `<SignOff start={at(scene, 2, 0.5)} text="Keep on counting!" />`.

## Traps in one line each
A 4 counts the 2s only · B 6 takes one 2 from each even number · D 9 adds 125 · E 12 allows six 3s.

## Thumb
Chip "AMC 8 Practice", hook **"Find Every Cube"**. Figure: big `12!` with outlined block cubes and "?". No count, no 24.

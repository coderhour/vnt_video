# Build brief: 2026-12-24-palindromes-abba-by-three
AMC 8-style · Level 4, `amc_practice_amc8_mock_test_template:c2-257`. Answer **30** (choice B, index 1). Variant (four-digit palindromes divisible by 9: **10**).
Nearest video: `2026-12-21-palindromes-by-nine` (NEAR, only the topic).
Prompt (verbatim): "A four-digit palindrome reads the same forwards and backwards, like \(3773\). How many four-digit palindromes are divisible by \(3\)?"
Choices A–E: 27, 30, 33, 36, 90.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860. No bank figure, nothing measured, so no off-scale concern.
NEAR: new scenes; digit tiles in the style of `2026-12-21-palindromes-by-nine` (its Composition has tiles and trap cards). Letters a, b, c, d are lower-case italic so they never look like choice letters.

## Not on screen before
- `sol1-rule` L4: "a + b is a multiple of 3". `sol1-rows` L6: the row totals added up; L7: 30 as a result, check on B.
- `sol2` L1: the first half boxed off as its own number. `variant-answer` L6: 10. Variant and try2 cards: question only.

## Scenes
- **intro**: tiles `3 7 7 3`; the row flips left to right and lands as `3773` again. No "÷ 3" yet, no split into 37 | 73 (that is solution 2).
- **question**: L3 tiles `3 7 7 3`; L4 question card; L5 choice row A–E, chips pulse in order.
- **asked**: L1 "÷ 3, nothing left over"; L2 a `0` tile bounces off the first slot.
- **try1**: PauseCard, countdown 5.
- **sol1-rule**: L1 tiles `a b b a`, outer pair green, inner pair purple. L2 rule card "3 divides the digit sum ⇔ 3 divides the number". L3 `a + b + b + a = 2 × (a + b)`. L4 "2 and 3: no shared factor", the 2 dims, `a + b` stays: "multiple of 3". L5 `3773`: `3 + 7 = 10`, red cross.
- **sol1-rows**: a table, one row per a, green chips for the b that work. L1 a = 1: 2 5 8. L2 a = 2: 1 4 7. L3 a = 3: 0 3 6 9 (the 0 pulses). L4 an arrow "+3" from row 1 to row 4. L5 rows 4–9 fill in: 4 → 2 5 8, 5 → 1 4 7, 6 → 0 3 6 9, 7 → 2 5 8, 8 → 1 4 7, 9 → 0 3 6 9, counts at the right. L6 brackets `3 + 3 + 4 = 10` on each group of three rows, then `3 × 10 =`. L7 `30`, B green, strong beat, chime at line end.
- **sol2**: L1 tiles `a b | b a`, first half boxed. L2 `a + b` under the box, the same test on both sides. L3 `12 → 1221`, both with a green check. L4 a number strip 12, 15, 18, …, 99. L5 `99 = 3 × 33`, small tiles 3, 6, 9 struck out. L6 `33 − 3 = 30`. L7 pill "when to use it".
- **traps**: L1 A `9 × 3 = 27`. L2 D `9 × 4 = 36`. L3 the real row counts 3 3 4 3 3 4 3 3 4. L4 C, strip 3, 6, 9, 12, …, 99, `99 ÷ 3 = 33`. L5 `3`, `6`, `9` struck red, with `0330`. L6 E `9 × 10 = 90`, "no test".
- **variant / try2**: tiles `a b b a` with "÷ 9 ?". Countdown 5.
- **variant-answer**: L1 rule card with 9. L2 `2 × (a + b)`, "a + b: multiple of 9". L3 `a + b = 9` or `18`. L4 pairs 1+8, 2+7, 3+6, 4+5, 5+4, 6+3, 7+2, 8+1, 9+0, counter to 9. L5 `9 + 9`, then `9 + 1 =`. L6 `10`, chime at line end.
- **recap**: L1 test card; L2 the row counts; L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps, one line each
A 27 = 9·3, three choices in every row (bank note) · C 33 = 99 ÷ 3, every multiple of 3 from 3 to 99, with the one-digit 3, 6, 9 kept (they would give 0330, 0660, 0990) · D 36 = 9·4, four choices in every row (bank note) · E 90 = every palindrome (bank note).

## Thumb
Chip "AMC 8 Practice", hook **"Three Goes In?"** (last word red). Figure: tiles `3 7 7 3` and a big "÷ 3" badge with "?". No table, no boxed first half, no count.

## As built
Composition.tsx follows the scenes above with these differences: question/asked/pause cards show the question card from frame 0 (choices too) with the 3773 tiles; sol1-rows has a +3 arrow at L4 and brackets with a `10` per group at L6 (`3 × 10 =` at the right), the 30 + chip B green + badge in a clean L7 view; sol2 labels the boxed half "first half →" (label at the left), puts `a + b` / `b + a` under the halves with a "same test on both" pill; traps L4-5 share one card: 3, 6, 9 are struck in the list, then `0330` only (0660/0990 are not spoken); variant-answer lays the nine pairs in a 3×3 grid and the 9 + 9 chip below it. Line sol2 L7 reworded for the voice check: "Use this way when the first half has to pass the very same test."

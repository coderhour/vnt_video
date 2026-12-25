# Build brief: 2026-12-24-add-all-abba-palindromes
AMC 8-style · Level 4, `amc_practice_amc8_number_theory_template:c1-783`. Answer **495000** (choice C, index 2). Variant (sum of all the even four-digit palindromes: **220000**).
Nearest video: `2026-12-01-mirror-decimal-sum` (NEAR, only the topic).
Prompt (verbatim): "A palindrome reads the same forward and backward, like \(3553\). What is the sum of all four-digit palindromes?"
Choices A–E: 449955, 450450, 495000, 499950, 544500.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860. No bank figure, nothing measured, so no off-scale concern.
NEAR: new scenes; digit tiles in the style of `2026-12-21-palindromes-by-nine` (its Composition has tiles and trap cards). Letters a, b, c, d are lower-case italic so they never look like choice letters.

Show numbers of five or more digits with a comma (495,000), as the captions do.

## Not on screen before
- `sol1-split`: 1001 × a, 110 × b. `sol1-inner` L5: 495,000 as a result, check on C. `sol2` L1: any pairing or 11,000.
- Before the pause never show how many palindromes there are (90). `variant-answer` L5: 220,000. Variant and try2 cards: question only.

## Scenes
- **intro**: a long receipt of tiles 1001, 1111, 1221, … scrolls up, "+" between them, a crossed-out calculator.
- **question**: L3 tiles `3 5 5 3`; L4 question card; L5 choice row A–E, all five values, chips pulse in order.
- **asked**: L1 list starts `1001, 1111, …`; L2 `…, 9999` at its end, "total = ?".
- **try1**: PauseCard, countdown 5.
- **sol1-split**: L1 tiles `a b b a` in place-value columns, outer green, inner purple. L2 `a × 1000 + a × 1 = 1001 × a`. L3 `b × 100 + b × 10 = 110 × b`. L4 `3553 = 3003 + 550`.
- **sol1-outer**: L1 the ten palindromes with a = 1 (1001 … 1991) in a row, "each a: 10 times". L2 `1 + 2 + … + 9 = 45`, `10 × 45 = 450`. L3 `450 × 1001 = 450,450`.
- **sol1-inner**: L1 the nine palindromes with b = 0 (1001 … 9009), "each b: 9 times". L2 `0 + 1 + … + 9 = 45`, `9 × 45 = 405`. L3 `405 × 110 = 44,550`. L4 `450,450 + 44,550 =`. L5 `495,000`, C green, strong beat, chime at line end.
- **sol2**: L1 `1001 + 9999 = 11,000`. L2 `1111 + 9889 = 11,000`. L3 swap card `a → 10 − a`, `b → 9 − b`. L4 `10 × 1001 = 10,010`, `9 × 110 = 990`. L5 `10,010 + 990 = 11,000`. L6 `9 × 10 = 90`, `90 ÷ 2 = 45 pairs`. L7 `45 × 11,000 = 495,000`. L8 pill "when to use it".
- **traps**: L1 B `450,450`, the `+ 44,550` missing. L2 D `90 × 5555 = 499,950`. L3 averages: a (1–9) is 5, b (0–9) is 4½. L4 A `45 × 9999 = 449,955`. L5 `1 + 9 = 10` on the first digits of 1001 and 9999. L6 E `99 × 5500 = 544,500`. L7 first halves 10 … 99: 90 of them.
- **variant / try2**: the list with only a "last digit even" badge and "sum = ?". Countdown 5.
- **variant-answer**: L1 a = 2, 4, 6, 8. L2 `4 × 10 = 40`. L3 `10 − 2 = 8`, `10 − 4 = 6`; pair 2002 + 8998. L4 `20 × 11,000 =`. L5 `220,000`, chime at line end.
- **recap**: L1 place-value columns with counts; L2 a pair card; L3 `<SignOff start={at(scene, 2, 0.1)} text="Talk soon!" />`.

## Traps, one line each
A 449955 = 45·9999, pairs thought to add to 9999 · B 450450 = the b parts left out (bank note) · D 499950 = 90·5555, average digit 5 for b too · E 544500 = 99·5500, 99 palindromes, not 90.

## Thumb
Chip "AMC 8 Practice", hook **"That's a Long Sum!"** (last word red). Figure: `1001 + 1111 + 1221 + … + 9999 = ?` in a tall stack. No pairs, no 11,000, no 90.

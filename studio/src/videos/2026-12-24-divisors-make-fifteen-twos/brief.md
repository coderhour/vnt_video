# Build brief: 2026-12-24-divisors-make-fifteen-twos

AMC 8-style explainer, `amc_practice_amc8_number_theory_template:c1-232` (Level 4). Answer **\(32\)** (choice C, index 2). Variant answer **81**.
Prompt (verbatim): "The product of all the positive divisors of a number \(n\) is \(2^{15}\). What is \(n\)?"
Choices A–E: \(8\), \(16\), \(32\), \(64\), \(128\). No bank figure.
Sources: NEAR: new script. asked L1 is word for word from `2026-12-01-divisor-product-fourth`; a divisor table look can come from `2026-12-14-multiply-factors-72`.
`narration.json` + `verify.py` are the contract. Line numbers are 1-based within each scene.

## Rules
Rows >= 56 px, `\dfrac`, one equation per row. Show only numbers the line says.
Question card and all five choice slots on screen by about 8 s. try1 / try2 = PauseCard with the question, countdown 5.
Must NOT be on screen early:
- 32 anywhere (chips excepted) before sol1-table L6; `2^5` before L5
- 27 before variant-answer L2, 81 before L4

## Scenes
- No scale figures in this video. Main visual: a tower of divisor cards, each card a number with its twos as green dots under it.
- intro: 15 green "2" tiles in one loose row with × between, a "?" card behind them.
- question: card on L2; `2^{15}` on L3; chips on L4.
- asked: L1 cards 1, 2, 3, 6; L2 `1 × 2 × 3 × 6 = 36`, then "n: 2^{15}".
- sol1-twos: L1 card "n = 3 × …" with "?"; L2 the 3 drops into the product; L3 the product `2^{15}` = only twos, 3, 5, 7 crossed out; L4 `n = 2 × 2 × … × 2`; L5 cards 1, 2, 4, … , n.
- sol1-table: L1 cards 1, 2, 4, 8; L2 dots 0, 1, 2, 3 under them, total 6 (goal 15 beside it); L3 "double → one new card"; L4 card 16 with 4 dots, `6 + 4 = 10`; L5 a new card with "?" and 5 dots, `10 + 5 = 15`, `n = 2^5`; L6 the card flips to 32, chip C green + tick, chime at line end; L7 totals 6, 10, 15 then a rising arrow (no 21 or 28 yet).
- sol2: L1 row `0, 1, 2, …, k`; L2 the row reversed underneath, each column sum k; L3 bracket "k + 1 columns"; L4 `15 + 15 = 30`, `k(k+1) = 30`; L5 `5 × 6 = 30`, `k = 5`, `2^5 = 32`; L6 pill.
- traps: B on L1–2 (cards 1, 2, 4, 8, 16: five cards, dots add to 10); D on L3–4 (six cards 1 to 32, dots 0 to 5, "power 5, not 6"); A on L5 (total 6); E on L6 (`0 + 1 + … + 7 = 28`).
- variant / try2: `3^{10}` as ten purple "3" tiles, card "?".
- variant-answer: L1 cards 1, 3, 9, …; L2 cards 1, 3, 9, 27 with dots 0, 1, 2, 3, total 6, then a "?" card with 4 dots, total 10; L3 `3^4`, `3 × 3 = 9`, `9 × 9`; L4 the card flips to 81, chime; L5 cards 1, 3, 9, 27, 81 with dots 0 to 4 = 10.
- recap: L1 one-colour tiles → "a power of that prime"; L2 dot staircase 0, 1, 2, …; L3 sign-off.

## Traps
- B 16: uses 5 as the number of divisors; total 10
- D 64: six divisors, so takes 6 as the power (the divisor 1 has zero twos)
- A 8: total only 6
- E 128: total 28, too far

## Thumb
Chip 'AMC 8 Practice'; hook **"Only Twos Inside!"**; figure: a "?" card with a pile of green 2-tiles and `2^{15}`. No divisor list, no 32. No answer, no choices.

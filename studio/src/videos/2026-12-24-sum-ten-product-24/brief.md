# Build brief: 2026-12-24-sum-ten-product-24

Question `amc_practice_amc8_number_theory_template:c1-685` (level 4). Answer **D = 24** (index 3: the orders of 1, 2, 3, 4). Variant answer **4** (2225, 2252, 2522, 5222).
Nearest by wording: `2026-12-14-flip-still-by-four` (different problem). Cousins with digit products: `2026-11-18-digit-product-24`, `2026-12-24-four-digit-product-twelve`,
`2026-12-24-digits-multiply-to-36`: publish far apart; the set cards of the last one can be reused.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}`, chime at the END of each reveal line. No bank figure; nothing to scale.

Prompt (verbatim): "A four-digit number has digits that add up to \(10\) and multiply to \(24\). How many such numbers are there?"
Choices: A 6, B 12, C 18, D 24, E 30.

**24 is both the product in the question and the answer.** The product 24 may show from the start, always as "product 24" / "multiply to 24" in violet.
The count 24 is green and lands only on sol1-orders L3.

## Not on screen too early
- Set 1, 2, 3, 4 not before sol1-sets L4 (shown), L5 (ticked). `4 x 3 x 2 x 1 = ?` at sol1-orders L2, `= 24` and the tick on D at L3.
- Variant: 2, 2, 2, 5 not before variant-answer L1, the count 4 not before L3.

## Scenes
- **intro**: a padlock with four blank wheels and two folded clue notes.
- **question**: L0 prompt card and choices come up. L1 note 1 "sum 10". L2 note 2 "product 24", "How many". L3 choices pulse as read.
- **asked**: L0 tiles 2 2 2 3. L1 `2 x 2 x 2 x 3 = 24` tick, `2 + 2 + 2 + 3 = 9` cross. L2 tile 0, `? x ? x ? x 0 = 0`.
- **try1**: prompt card, choices, countdown.
- **sol1-sets**: table "biggest digit / digits / sum". L0 empty table. L1 digits 1-9, with 9, 7, 5 grey. L2 row 8: 1 1 3, sum 13, cross. L3 row 6: 1 1 4, sum 12; 1 2 2, sum 11, crosses.
  L4 row 4: 1 2 3. L5 `1 + 2 + 3 + 4 = 10`, tick. L6 row 3: 2 2 2, sum 9, cross. L7 `2 x 2 x 2 x 2 = 16`, "stop"; the ticked row glows.
- **sol1-orders**: L0 tiles 1 2 3 4. L1 four slots with 4, 3, 2, 1 choices. L2 `4 x 3 x 2 x 1 = ?`. L3 `24`, D green, confetti.
- **sol2**: L0 `24 = 3 x 8`. L1 one digit box marked "multiple of 3": 3 or 6, 9 grey. L2 box 6, others 1 1 2. L3 `1 x 1 x 2 = 2`, "need 4", cross. L4 box 3, others "sum 7, product 8".
  L5 rows 1 1 8, 1 2 4, 2 2 2. L6 sums 10, 7, 6; tick on 1 2 4. L7 "a factor with one hiding place".
- **traps**: L0 A `3 x 2 x 1 = 6`, first slot locked. L1 B `24 / 2 = 12`, "no matching digits". L2 C `3 x 3 x 2 x 1 = 18`. L3 a 0 tile bounces off the first slot; "no zero here". L4 E "1 set, at most 24 orders".
- **variant**: notes "sum 11", "product 40". **try2**: same card.
- **variant-answer**: L0 `40 = 5 x 8`; box 5, others "sum 6, product 8". L1 2 2 2, tick. L2 the 5 steps through four slots. L3 `4`.
- **recap**: L0 "digits first, then orders". L1 two equal tiles swap, nothing changes. L2 `<SignOff start={at(scene, 2, 0.6)} text="Until next time!" />`.

## Traps in one line each
A 6: orders of the last three digits only (bank note). B 12: divides by 2 as if two digits matched (bank note). C 18: three choices for the first digit, as if one were zero. E 30: more than one set can give.

## Thumb
Chip "AMC 8 Practice", hook **"Crack Both Clues"** ("Both Clues" red); figure: a padlock with four "?" wheels and tags "sum 10", "product 24". No digits on the wheels, no choices.

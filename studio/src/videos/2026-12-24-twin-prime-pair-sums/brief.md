# Build brief: 2026-12-24-twin-prime-pair-sums
Question `amc_practice_amc8_number_theory_template:c1-946`. Answer **12 (D, index 3)**. Variant (primes that differ by 4) answer **6**.
Parent: none (NEAR 2026-12-22-power-plus-one-prime, other idea). No bank figure.
Prompt (verbatim): Twin primes are two primes that differ by \(2\). What is the largest whole number that divides the sum of every pair of twin primes where both primes are greater than \(3\)?
Choices: A \(4\) · B \(6\) · C \(8\) · D \(12\) · E \(24\)

## Global rules
- Line numbers are 1-based within a scene; `narration.json` + `verify.py` are the contract. Stage above y = 860, numbers >= 48 px, badge "AMC 8-style · Level 4".
- Purple #7b61ff = unknown / in focus, green #0cc281 = found, red #ef4343 = trap or fails, #21c45d = correct choice. One `=` per row, no decimals.
- Question card and A-E choice row together from the "five choices" line at the latest and through try1 (Countdown 5 s). try2 keeps the variant question, no choices.
- Reveal lines: value and choice chip appear on that line only (one strong beat + chime). recap last line = SignOff card.
- Main object: **twin tiles**, two rounded tiles (green outline) with an empty slot between them; the middle number drops into the slot in purple.

## Scenes
- **intro**: pair tiles 5, 7 then 17, 19, slots empty.
- **question**: L2 tiles 17, 19, "+2" arrow. L3 pairs 5 + 7, 17 + 19, 29 + 31 with plus signs, no sums worked out. L4 one "?" under all pairs. L5 choices.
- **asked**: L1 blocks shared into equal rows, none left. L2 "?" box linked to every pair, tag "LARGEST".
- **limit**: L1 5 + 7 (not worked out). L2 ceiling line labelled "5 + 7". L3 18 drops between 17 and 19, 30 between 29 and 31. L4 6 x 3 and 6 x 5 under them, then "always?".
- **why**: general tiles "prime, middle, prime". L1 tags odd, even, odd. L2 bracket over the three, "one is a multiple of 3". L3 the prime tiles get "not x3", the tag moves to the middle. L4 tag "multiple of 6".
- **reveal**: L1 one block moves from the bigger twin to the smaller one, two equal middle bars. L2 2 x 6 x (whole number). L3 5 + 7 = 2 x 6 against the ceiling line. L4 reveal 12, chip D. L5 two check rows.
- **sol2**: L1-3 remainder dots by 3: smaller 1 crossed out (1 + 2 = 3), then 2 and 1 join to a full group of 3. L4-5 same by 4: 1 and 3 in either order join to 4. L6 3 and 4 combine to 12, ceiling 5 + 7 again. L7 chip "one divisor at a time".
- **traps**: red cards A 4 ("works, not the largest"), B half of 5 + 7, C 12 = 8 + 4 left, E 11 + 13 = 24 beside 5 + 7.
- **variant / try2**: tiles 7 and 11 with three empty slots, "+4". **variant-answer**: L1-2 remainder dots by 3; middle slot tagged "x3". L3 2 x 3 x (whole number). L4 7 + 11 = 18, 13 + 17 = 30. L5 30 - 18 = 12; 18 and 12 lit. L6 reveal 6.
- **recap**: tiles with the purple middle; sign-off.

## Not on screen
12 (also as 5 + 7 = 12, or as the middle of 11, 13) before reveal L4: do not draw the pair 11, 13 before traps. Any middle number before limit L3. Sums 36, 60 before reveal L5. "2 x 3", 6 as the variant's answer, or 18, 30 as sums before variant-answer L3-L6.

## Traps
A 4 always works, not the largest. B 6 = half of 5 + 7 (divides the middle; the sum is twice it). C 8 fails on 5 + 7. E 24 = 11 + 13, fails on 5 + 7.

## Thumb
Chip "AMC 8 Practice", hook "One Fits All?" (last word red), tiles 5 + 7, 17 + 19, 29 + 31 under one "?" box. No sums, no middle numbers.

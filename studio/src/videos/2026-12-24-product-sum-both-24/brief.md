# Brief: 2026-12-24-product-sum-both-24
Question `amc_practice_amc8_number_theory_template:c1-693`. Answer **C = 15** (index 2; the number is thirteen 1s, 3, 8). Variant (36 and 36) **25**.
Prompt (verbatim): "The smallest positive whole number whose digits multiply to 24 and add up to 24 has how many digits?"
Choices: A 12, B 14, C 15, D 16, E 18. No bank figure.
NEAR. Listed parent `2026-12-01-zeros-ones-792` is a different problem (only take its digit-tile look). `2026-11-18-digit-product-24`
counts numbers with product 24: same digit sets, other question. Lines are 0-indexed. `narration.json` + `verify.py` are the contract.

## Global
- Digit tiles: rounded cards. 1s are small and grey, digits bigger than 1 are green #0cc281; sums violet #7b61ff.
- Rows of up to 24 tiles must fit one line: about 62 px wide each with 10 px gaps; group the 1s in fives with a wider gap.
- Never show 15 as a count of digits (outside the choice row) before sol1-fill L4; never show 25 before variant-answer L3.
- Before the pause: no digit sets other than 226, no "fill with 1s".

## Scenes
- intro: two chips "digits multiply: 24" and "digits add: 24", a mystery number of blurred tiles with a "?" (length not countable: fade both ends).
- question: prompt card + choices; L1 highlights the two conditions, L2 "smallest" and "how many digits".
- asked: tiles 2 2 6. L0 "2 x 2 x 6 = 24" with a check. L1 "2 + 2 + 6 = 10" with a red cross.
- try1: Countdown 5, card and choices stay.
- sol1-ones: L0 the 226 tiles, "sum too small". L1 a grey 1 tile flies in. L2 template: green tiles + grey 1s. L3 a 0 tile crossed out.
  L4 general idea "fewer digits = smaller number".
- sol1-list: a table with columns "digits > 1", "sum", "1s needed", "digits in all". L1 rows 3,8 and 4,6; 2 x 12 crossed out. L2 rows 2,2,6 and 2,3,4.
  L3 row 2,2,2,3. Only the first column is filled here.
- sol1-fill: L0 fill row 4,6: 10, 14, 16. L1 sums 10, 9, 9 for the longer sets, "14 or more", "17 or more".
  L2 row 3,8: 11, 13, "?". L3 "13 + 2 = ?". L4 "15 digits", chime at line end; choice C green. L5 the full number as tiles: 1 x13, 3, 8.
- sol2: L0 a row of 24 grey 1s. L1 three merge into a 3 ("-2"). L2 eight merge into an 8 ("-7"). L3 "24 - 2 - 7 = 15".
  L4 side table: 3,8 loses 9; 4,6 loses 8; 2,2,6 loses 7; 2,3,4 loses 6; 2,2,2,3 loses 5. L5 tip card.
- traps (one card per value): D 16 = 14 ones + 4, 6 (valid but longer). E 18 = 15 ones + 2, 3, 4 (valid but longer).
  B 14 = only the ones beside 4, 6 (L2); L3 "3 + 8 + 12 = 23, one short". A 12 = L4 "3 + 8 + 10 = 21, too small".
- variant / try2: card "digits multiply to 36 and add up to 36: how many digits in the smallest?" No choices.
- variant-answer: L0 rows 4,9 and 6,6. L1 "12, 24 ones, 26". L2 "13, 23 ones, ?". L3 "25 digits", chime. L4 row 2,2,9: "13, 23 ones, 26".
  L5 the rest greyed: 2,3,6 / 3,3,4 / 2,2,3,3 (28, 29, 30 digits, no need to print).
- recap: L0 card "1s: sum up, product same". L1 card "keep the shortest number". L2 SignOff "Have fun!".

## Off-scale
No drawing to measure. The blurred mystery number in the intro must not show a countable number of tiles.

## Thumb
Chip "AMC 8 Practice". Hook "24 Both Ways?" Figure: two big arrows into one blurred tile row, one marked with a times sign, one with a plus sign.
Never 15, 38, any 1s or the choices.

## As built (differences)
- Table scenes use one shared `Tbl` (digits > 1 | sum | 1s needed | digits in all); sol1-fill redraws it with all five rows, then shows the 15-digit number as tiles.
- sol2 merges the 13th-15th ones into a 3 and the next eight into an 8 (so the row reads 13 ones, 3, 8); L4 side table lists "loses 9/8/7/6/5".
- Traps: one card with header chips D, E, B, A; each value gets its own tile row and sum.
- Thumb: two arrows (x, +) into five blurred empty tiles, hook "24 Both Ways?".

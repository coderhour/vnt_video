# Build brief: 2026-12-24-prime-minus-prime
Question `amc_practice_amc8_number_theory_template:c1-964`. Answer **9 (C, index 2)**: 2, 3, 5, 11, 17, 29, 41, 59, 71. Variant answer **7**: 2, 3, 7, 13, 19, 37, 43.
Parent: 2026-12-14-prime-square-plus-prime (NEAR; borrow its prime grid and odd / even tiles).
Prompt (verbatim): How many prime numbers less than \(100\) can be written as the difference of two primes?
Choices: A \(7\) · B \(8\) · C \(9\) · D \(10\) · E \(25\)

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene. Stage above y = 860, numbers >= 48 px, badge "AMC 8-style".
- Purple #7b61ff = in focus / unknown, green #0cc281 = found, red #ef4343 = trap or fails, #21c45d = correct choice. One `=` per row, no decimals.
- Question card with the A-E choice row on screen from the question scene through try1 (Countdown 5 s). try2 keeps the variant question, no choices.
- Reveal lines: the value and the choice chip appear on that line only (one strong beat + chime). Last recap line = SignOff card.
- No figure in the bank; nothing is drawn to scale before the pause.

## Main visual
A "found" list strip across the top that fills one tile at a time, above a prime grid of the 25 primes below 100.

## Scenes
- **intro**: two blank prime tiles, "□ − □ = ?", no numbers. **question**: prompt card, choices light up one by one on L4.
- **asked**: L1 13 - 7 = 6, the 6 marked "not prime". L2 chips "prime", "< 100", "count once".
- **sol1-parity**: L1 prime row 2, 3, 5, 7, 11, …: 2 tagged even, the rest odd. L2 odd - odd = even, then "even prime: only 2". L3 5 - 3 = 2, tile 2 flies to the found list. L4 odd - even = odd. L5 "□ − 2". L6 "our prime = □ − 2". L7 "our prime + 2 = □, prime?" as the test card.
- **sol1-list**: L1 grid of 25 primes, 2 already green. L2-L4 each passing prime with an arrow +2 to its partner (3 to 5, 5 to 7, 11 to 13, 17 to 19, 29 to 31, 41 to 43, 59 to 61, 71 to 73), then into the found list. L5 13 to 15 and 19 to 21 red; the other failing primes grey out. L6 89 to 91 = 7 x 13, red. L7 the found list counts 8 odd, tile 2 glows. L8 reveal 9, chip C.
- **sol2**: a number line with twins around a middle. L2 odd, even, odd. L3 "one of three in a row is a multiple of 3". L4 multiples of 6 up to 96 as posts. L5 posts 6, 12, 18, 30, 42, 60, 72 go green, the others grey. L6 pair 3, 5 added: 8 pairs. L7 5 - 3 = 2: 9.
- **traps**: B found list with the 2 missing. A with 2 and 3 missing, 5 - 2 = 3. D 91 = 7 x 13 with 89 slipping in. E the whole grid lit, "no test".
- **variant / try2**: "prime − (prime)² = prime < 50".
- **variant-answer**: L1 11 - 9 = 2, 9 = 3². L2 odd = odd - even. L3 bigger prime tagged "odd". L4 2² = 4, test card "+ 4". L5 3 to 7, 7 to 11, 13 to 17, 19 to 23, 37 to 41, 43 to 47. L6 5 to 9, 11 to 15, 31 to 35 red; the rest (17, 23, 29, 41, 47) greyed with 21, 27, 33, 45, 51. L7 6 tiles + tile 2. L8 reveal 7.
- **recap**: "odd = odd − 2"; sign-off.

## Not on screen
The found list's length as a number before sol1-list L7; "- 2" or 5 - 3 before sol1-parity; 9 as the count before sol1-list L8; 7 as the variant count before variant-answer L8.

## Traps
A forgets 2 and 3. B forgets 2. D takes 91 for a prime. E all 25 primes.

## Thumb
Chip "AMC 8 Practice", hook "Still a Prime?" (last word red). Big "□ − □ = ?" with prime tiles left blank. No 2, no twins, no count.

## As built
- Parent only lent its helpers/blocks; no machine. sol1-parity: prime row with even/odd tags, found strip (y=150) from L3, "odd − even", "□ − 2", test card. sol1-list: 25-prime grid (9 per row) with a `p + 2 = q` row per pair, p tile flies into the found strip; 13/19/89 red, others grey.
- sol2: tiles p, m, p+2 (m between them, tagged even + multiple of 3), "every 3 in a row" labels, 16 multiples of 6 as tiles, 7 green; small twins 3,5, found strip, 9 badge. Traps: 4 cards (a ✗ beside the choice, no strike lines).
- variant-answer: 14 odd primes under 50 with "→ p + 4", 6 pass (green), 5/11/31 red, rest grey; found strip, 7 badge. Thumb: two tiles labelled "prime", hook "Which Ones Work?" (the old "Still a Prime?" shared a title word).

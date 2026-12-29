# Build brief: 2026-12-24-no-two-prime-split
Question `amc_practice_amc8_number_theory_template:c1-966`. Answer **8 (D, index 3)**: 1, 2, 3, 11, 17, 23, 27, 29. Variant (31 to 50) answer **4**: 35, 37, 41, 47.
Parent: 2026-10-30-consecutive-sums (NEAR; its number board can be reused, 1-30 instead of 1-50).
Prompt (verbatim): How many whole numbers from \(1\) to \(30\) cannot be written as the sum of two primes? The two primes may be the same.
Choices: A \(5\) · B \(6\) · C \(7\) · D \(8\) · E \(9\)

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene. Stage above y = 860, numbers >= 48 px, badge "AMC 8-style".
- Purple #7b61ff = in focus / unknown, green #0cc281 = found, red #ef4343 = trap or fails, #21c45d = correct choice. One `=` per row, no decimals.
- Question card with the A-E choice row on screen from the question scene through try1 (Countdown 5 s). try2 keeps the variant question, no choices.
- Reveal lines: the value and the choice chip appear on that line only (one strong beat + chime). Last recap line = SignOff card.
- No figure in the bank; nothing is drawn to scale before the pause.

## Main visual
A board of 1-30 (three rows of ten). Works = green cell, can't be made = red cell. No running count of red cells on screen before the reveal line.

## Scenes
- **intro**: 10 = 3 + 7, both tagged "prime"; then a "?" cell with "□ + □" crossed. **question**: prompt card; choices light up on L4.
- **asked**: L1 prime tiles 2, 3, 5, 7, 11, …; the 1 crossed. L2 5 + 5. L3 chip "count the CAN'Ts".
- **sol1-even**: board appears. L1 2 + 2 = 4. L2 cells 1, 2, 3 red. L3 4 = 2 + 2, 6 = 3 + 3 green. L4 "3 +" with tiles 5, 7, 11, 13, 17, 19, 23. L5 cells 8, 10, 14, 16, 20, 22, 26 green in the same order. L6 5 + 7 = 12, 5 + 13 = 18, 5 + 19 = 24. L7 5 + 23 = 28, 7 + 23 = 30; the even cells sweep.
- **sol1-odd**: L1 odd = odd + even. L2 "2 + □". L3 test card "− 2, prime?". L4 cells 5, 7, 9, 13, 15, 19, 21, 25 green, each with 3, 5, 7, 11, 13, 17, 19, 23 left. L5 11 to 9, 17 to 15, 23 to 21 red. L6 27 to 25, 29 to 27 red. L7 two groups: "11, 17, 23, 27, 29" and "1, 2, 3", "5 + 3 = ?". L8 reveal 8, chip D.
- **sol2**: L1 "30 − works". L2 even row, 14. L3 odd primes each + 2: 5, 7, 9, 13, 15, 19, 21, 25. L4 29 + 2 = 31, off the board. L5 14 + 8 = 22, then 30 - 22 = 8 as two rows.
- **traps**: the red list with the missing cells ghosted: A no 1, 2, 3; B no 1, 2; C no 1. E 25 wrongly red, then 25 = 2 + 23 in green.
- **variant / try2**: board 31-50, blank.
- **variant-answer**: L1 all even cells green with small labels (32 = 3 + 29, 34 = 3 + 31, 36 = 5 + 31, 38 = 7 + 31, 40 = 3 + 37, 42 = 5 + 37, 44 = 3 + 41, 46 = 3 + 43, 48 = 5 + 43, 50 = 3 + 47). L2 test card. L3 31, 33, 39, 43, 45, 49 green. L4 35 to 33, 37 to 35 red. L5 41 to 39, 47 to 45 red. L6 reveal 4.
- **recap**: test card "− 2, prime?"; cells 1, 2, 3 glow; sign-off.

## Not on screen
The board's red cells before sol1-even L2; "2 + □" for odd numbers before sol1-odd L2; the count 8 before sol1-odd L8; the variant's red cells before variant-answer L4 and its count 4 before L6.

## Traps
A forgets 1, 2, 3. B forgets 1, 2. C forgets 1. E takes 25 as a failure.

## Thumb
Chip "AMC 8 Practice", hook "Split Into Primes?" (last word red). A tile breaking into two blank tiles "□ + □". No board, no red cells, no 2.


## As built
Board 1-30 reused in every scene (compact under the question in question/asked/pause, large in solutions). Asked highlights primes on the board (1 struck). sol2 keeps the final board and pulses cells; sol1-even keeps every split on screen. variant-answer shows one split for each of the ten even numbers (32 = 3 + 29 in purple, the spoken one), then all ten odd subtractions. Traps show the choice cards plus the red list with the forgotten numbers ghosted; the 25 tile appears red, then turns green with 25 = 2 + 23. Answer badge 8 + "Choice D" on the last sol1-odd line. Thumb: purple ? tile = two blank tiles.

# Brief: 2026-12-24-climbing-digits-sum-ten
Question `amc_practice_amc8_number_theory_template:c1-787`. Answer **C = 9** (index 2). Variant (digits add to 11) **10**.
Prompt (verbatim): "How many positive whole numbers have digits that strictly increase from left to right and add up to 10?"
Choices: A 4, B 8, C 9, D 10, E 12. No bank figure.
The nine: 19, 28, 37, 46 / 127, 136, 145, 235 / 1234.
NEAR. Listed parent `2026-12-14-digits-add-ten` counts ALL digit orders up to 999 (staircase, jars): only its number cards are useful.
`2026-12-21-climbing-locker-code` has climbing digits too. Lines are 0-indexed. `narration.json` + `verify.py` are the contract.

## Global
- Number cards: each digit is a bar as tall as the digit, standing side by side like a staircase, with the digit printed on it.
- Never show 9 as the total (outside the choice row) before sol1-four L3; never show 10 as a count before variant-answer L6.
- Before the pause only 127 and 118 appear. No "2 digits / 3 digits" columns.

## Scenes
- intro: bars 1, 2, 7 rise one by one, "1 + 2 + 7 = 10".
- question: prompt card + choices by L1. L2 highlights "strictly increase" and "add up to 10".
- asked: L0 arrow over 127, each step up. L1 127 check; 118 with "1 + 1 + 8 = 10", its two equal bars red, cross. L2 blank cards of different lengths.
- try1: Countdown 5, card and choices stay.
- sol1-short: columns "1 digit", "2 digits". L1 a 0 bar at the front crossed out. L2 9 with "9 < 10", column empty. L3 cards 19, 28, 37, 46.
  L4 55 greyed with "=", column total 4.
- sol1-three: column "3 digits". L0 "1 + _ + _ : 9 left". L1 127, 136, 145. L2 "2 + _ + _ : 8 left", 235. L3 "3 + 4 + 5 = 12" red, column total 4.
- sol1-four: L0 column "4 digits", card 1234, total 1. L1 "1 + 2 + 3 + 4 + 5 = 15" red. L2 "4 + 4 + 1 = ?". L3 "9 numbers", chime at line end, choice C green.
- sol2: the same nine cards regroup into rows by first digit. L1 row 1: 19, 127, 136, 145, 1234. L2 row 2: 28, 235. L3 rows 3 and 4: 37, 46.
  L4 "5 + 6 = 11" red. L5 "5 + 2 + 1 + 1 = 9". L6 tip card.
- traps (one card per value): A 4 = two-digit column only. B 8 = 1234 left out. D 10 = 55 let in. E 12 = no slip behind it, the list is complete.
- variant / try2: new card "strictly increasing digits that add up to 11", no choices.
- variant-answer: L0 29, 38, 47, 56. L1 128, 137, 146. L2 236, 245. L3 1234 grows its last bar to 1235. L4 "5 digits: 15 or more" red. L5 "4 + 5 + 1 = ?". L6 "10 numbers", chime.
- recap: L0 card "sort by length; smallest digits show where to stop". L1 SignOff "See you soon!".

## Off-scale
Bars are true to their digits; there is nothing to measure before the pause.

## Thumb
Chip "AMC 8 Practice". Hook "Going Up!" Figure: the bar staircase 1, 2, 7 with an upward arrow and a "?" card beside it.
Never 9 as a count, never 55 or 1234, no choices.

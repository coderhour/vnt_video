# Brief: 2026-12-24-ten-in-a-row-primes

AMC 8-style, question `amc_practice_amc8_number_theory_template:c1-967` (difficulty 4). Answer **4** (choice B, index 1). Variant answer **5**.
Prompt (verbatim): "Ten whole numbers in a row are all greater than \(3\). What is the largest number of them that can be prime?"
Choices: 3, 4, 5, 6, 7.
Parent: none (NEAR). Hints `2026-11-30-angles-under-170` and `2026-11-30-divisor-ladders-360` are different problems.

## Global rules
- `narration.json` and `verify.py` are the contract. "L2" = 1-based line in the scene (`at()` is 0-indexed). Stage above y = 860 of 1920x1080.
- Everything here is a fresh drawing: no scene is reused from another video, except the standard pause card, choice row and sign-off card.
- Before the pause (intro, question, asked, try1): no method, no count, no tick on a choice. Pause cards: `Countdown seconds={5}`.
- Choice row in bank order. The tick and the highlight come only on the reveal line. Traps red #ef4343, correct green #21c45d.
- Numbers at least 48 px. A number appears on the line that says it, never earlier. Badge text: "AMC 8-style".

## Scenes
A strip of number tiles in a row. Even tiles grey, odd tiles white, odd multiples of three red, primes green.
- intro: ten blank tiles in a row, spotlight sweeps. question: L2 ten blank tiles, "all greater than 3"; L4 choice row.
- asked: L1 7 = 1 x 7 "prime", 9 = 3 x 3 "not prime". L2 a ten-wide frame slides over blank tiles (no colours, no real run shown).
- sol1-even: L1 ten blank tiles alternate even / odd, 5 and 5. L2 "2 is the only even prime". L3 the evens drop out.
- sol1-three: L2 odd strip 3 5 7 9 11 13 15 17 19 21 with 3, 9, 15, 21 marked, "every third odd". L3 a three-wide frame slides on that strip: always one red. L4 "at least 1 of the 5 odds is out".
- sol1-run: L1 tiles 11 to 20. L2 odds 11, 13, 15, 17, 19; 15 = 3 x 5 turns red. L3 11, 13, 17, 19 turn green. L5 reveal 4.
- sol2: number strip 5 to 19 with 6, 12, 18 as posts. L2 between 6 and 12, cross out 8, 9, 10 (multiples of 2 or 3): only 7 and 11, beside the posts, stay. L3 pairs 5 7, 11 13, 17 19. L4 jump arcs 2, 4, 2, 4. L5 four arcs, 2 + 2 + 4 + 4 = 12. L6 ten tiles, 9 steps. L7 three arcs from 11 to 19: 2 + 4 + 2 = 8, inside the ten-wide frame.
- variant: fourteen blank tiles. variant-answer: L1 seven odds. L2 the first six odds in two groups of three, one red in each. L3 "at least 2 out". L4 tiles 4 to 17, 9 and 15 red. L5 reveal 5. L6 5, 7, 11, 13, 17 green.
- recap: cross out evens, cross out threes, find a run.

## Traps
- C 5 (L1): all five odds counted as prime; at least one is a multiple of 3.
- A 3 (L2-L3): one odd lost for 3 and another for 5; 15 does both jobs in 11 to 20.
- D 6 (L4): more than the five odds; needs the prime 2, which is too small.
- E 7 (L5-L6): only the multiples of 3 crossed out; every ten in a row has 3 or 4 of them, so at most 7 stay.

## Must not be on screen early
Any real run, 15 in red or a prime count before the pause. The number 4 as a count of primes before sol1-run L5 (show no counter at L3). On variant-answer L4 do not colour the primes green or count them; the 5 comes at L5.

## Thumb
Hook: "How Many Can Fit?" Figure: a row of ten blank tiles, one single "P?" stamp above the row. No real numbers, no colours that mark odds.

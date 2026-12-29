# Build brief: 2026-12-24-prime-sum-and-difference
Question `amc_practice_amc8_number_theory_template:c1-969`. Answer **1 (B, index 1)**: only 5 = 2 + 3 = 7 - 2. Variant (three primes, ten apart) answer **39**: 3 + 13 + 23.
Parent: 2026-12-14-prime-square-plus-prime (NEAR; borrow its odd / even tiles).
Prompt (verbatim): How many prime numbers can be written both as the sum of two primes and as the difference of two primes?
Choices: A \(0\) · B \(1\) · C \(2\) · D \(3\) · E \(4\)

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene. Stage above y = 860, numbers >= 48 px, badge "AMC 8-style".
- Purple #7b61ff = in focus / unknown, green #0cc281 = found, red #ef4343 = trap or fails, #21c45d = correct choice. One `=` per row, no decimals.
- Question card with the A-E choice row on screen from the question scene through try1 (Countdown 5 s). try2 keeps the variant question, no choices.
- Reveal lines: the value and the choice chip appear on that line only (one strong beat + chime). Last recap line = SignOff card.
- No figure in the bank; nothing is drawn to scale before the pause.

## Main visual
Three tiles in a vertical ladder: "2 below", "our prime", "2 above", with +2 arrows. Later a leftover badge (÷ 3) on each tile.

## Scenes
- **intro**: one "?" tile with "□ + □" on its left and "□ − □" on its right. No numbers. **question**: prompt card; choices light up on L4.
- **asked**: L1 two test cards "prime + prime" and "prime − prime". L2 a number line fading off to the right, no end.
- **sol1-parity**: L1 prime row, 2 tagged even. L2 2 + 2 = 4, tile 2 crossed out. L3 odd = odd + even. L4 "our prime = 2 + □". L5 lower ladder tile lights "prime". L6 "our prime = □ − 2". L7 upper ladder tile lights "prime".
- **sol1-three**: L1 the full ladder, blank. L2 ladder 5, 7, 9 (9 red), then 9, 11, 13 (9 red). L3 ladder 11, 13, 15 (15 red). L4 ladder 7, 9, 11. L5 leftover badges 1, 0, 2. L6 badges cycle on a blank ladder, all different, the 0 glows. L7 "leftover 0 = multiple of 3", then tile 3. L8 3 in the middle gives 1, 3 on top gives a number below 0: both red. L9 ladder 3, 5, 7, the 5 glows. L10 reveal 1, chip B. L11 2 + 3 = 5 and 7 - 2 = 5, two rows.
- **sol2**: number line with posts at 6, 12, 18, 24. L1 primes 5, 7, 11, 13, 17, 19, 23 beside the posts. L2 the numbers in between tagged "even" or "×3". L3 a post between "2 below" and "our prime". L4 a second post needed between "our prime" and "2 above". L5 two posts 2 apart, red; posts are 6 apart. L6 2 to 4 crossed, then 3, 5, 7.
- **traps**: A "2 is prime" card. C 5 - 3 = 2 ticked, "□ + □ = 2" crossed. D 1 + 1 = 2 and 1 + 2 = 3, the 1 red (L3), "1 isn't prime" (L4). E a "4" card with three empty slots beside 5.
- **variant / try2**: three blank tiles with +10 arrows, "sum = ?".
- **variant-answer**: L1 +10 and +20 arrows from the first tile, "not multiples of 3", three different badges. L2 tile 3. L3 3 - 10 below 0, red. L4 3, 13, 23, "3 + 13 + 23 = ?". L5 reveal 39.
- **recap**: the ladder 3, 5, 7 with badges 0, 2, 1; sign-off.

## Not on screen
The ladder, "+2" or "−2" before sol1-parity L4; 3, 5, 7 together or 5 as our prime before sol1-three L9; the count 1 before L10; 3, 13, 23 before variant-answer L4.

## Traps
A no 2 allowed. C counts 2. D calls 1 a prime (then 2, 3, 5 pass). E no mistake behind it: only 5 works.

## Thumb
Chip "AMC 8 Practice", hook "Plus AND Minus?" (last word red). A "?" tile between "□ + □" and "□ − □". No 5, no 2, no ladder.

## As built
- Ladder = three tiles at x 300-580 (top "2 above", middle "our prime", bottom "2 below"); in sol1-parity only the middle tile shows from L4, the lower tile on L5, the upper on L7.
- sol1-three: leftover badges (1, 0, 2) sit left of the ladder; L6 shows each of the three real cases once (1,0,2 / 2,1,0 / 0,2,1, about 2 s each) on a blank ladder, then the 0 glows. L2-L3 failed tries stay as rows on the right (5, 7, 9 / 9, 11, 13 / 11, 13, 15, the non-prime red); no "our prime" label beside 9. L8 rows: "3 in the middle: 3 - 2 = 1" and "3 on top: 3 - 4 < 0".
- sol2: numbers 5-24 with posts at 6/12/18/24, "even" / "x3" tag rows; a strip of three tiles (2 below / our prime / 2 above) with a post between each from L3; L5 red "only 2 apart" and green "6 apart"; L6 strip 2, 4 red, then 3, 5, 7, without posts.
- variant-answer: three tiles with +10 / +10 and a +20 arc, three differently coloured "?" leftover badges (all different), then 3, 13, 23 with leftovers 0, 1, 2, and the sum.
- Thumb hook is "Both Ways?" (not "Plus AND Minus?": "AND" repeated the title).

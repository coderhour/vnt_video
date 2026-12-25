# 2026-12-24-flip-times-double-zero (scene brief)

Question `amc_practice_amc8_number_theory_template:c1-740` (AMC 8-style, level 4). Relation: NEAR. Parent: 2026-12-21-plus-reverse-99 (look only); also 2026-11-18-reversed-product (one stock line).
Answer: **2** (index 2, choice C). Variant answer: **9**.
Prompt (verbatim): How many two-digit numbers with no zero digits have the property that the number times the number formed by reversing its digits ends in \(00\)?
Choices, in order (chips A to E): 0, 1, 2, 3, 4.
No figure in the bank, nothing drawn to scale. Numbers appear with the line that says them; reveal lines get the chime at the line's end.

## Scenes (L = line in the scene, from 1)
Shared visual: two digit tiles (first violet, second green), a curved swap arrow to the flipped pair, a "x" between, product box right. Tiles keep their colour when swapped.
- intro: `? ? x ? ?` tiles, product box ending in `0 0` with a "?" badge.
- question: tiles left, prompt card, chips from L1. L2 the two tiles, "no 0". L3 swap arrow. L4 the 00 ending. L5 chips pulse in order.
- asked: L1 `34 x 43 = 1462`, its ending 62 grey. L2 bracket on the starting number, tag "count these".
- try1: PauseCard, Countdown 5, prompt and chips stay.
- sol1-last: L1 last 0 of the product box lights. L2 the two last tiles light. L3 swap: those tiles are the two digits. L4 10, 20, 30, 40 as chips, then "a 5" and "an even digit".
- sol1-test: four rows, 5 paired with 2, 4, 6, 8. L2 `25 x 52 = 1300`. L3 `45 x 54 = 2430`. L4 `65 x 56 = 3640`, `85 x 58 = 4930`. L5 only row 1 stays. L6 25 and 52 each get a "start" flag. L7 count 2, chip C green.
- sol2: L1 `100` under the 00. L2 `100 = 4 x 25`. L3 `25 = 5 x 5`, one 5 to each number, both ending in 5. L4 `55 x 55`, "odd". L5 25 and 75 (50 crossed: has a 0). L6 `75 x 57`, "odd". L7 `52 = 4 x 13`, 25 and 52 tick. L8 pill.
- traps: one card per choice (below).
- variant: tiles again, product box ending in 5. try2: Countdown 5, variant text only.
- variant-answer: L2 "a 5" + "an odd digit". L3 pairs 15/51, 35/53, 75/57, 95/59, `4 x 2 = 8`. L4 55 alone, `8 + 1 =`. L5 9.
- recap: L1 `4 x 25`. L2 last digits light. L3 `1300`, then SignOff "Bye for now!".

## Traps
- B 1: only 25 counted, its flip 52 missed (bank note).
- E 4: 75 and 57 kept for the factor 25; 75 x 57 = 4275.
- A 0: zeros can come from 5 x 2, not only from zero digits.
- D 3: no natural slip. Winners come in flip pairs; an odd count needs 11, 22, … 99, and none has a 5 with an even digit.

## Not on screen too early
5, "even digit", 4 x 25, 25, 52, 1300: nothing of these before the pause. 2 as the count only as a chip before sol1-test L7. 15, 51, 9 as a count: not before variant-answer.

## Thumb
Hook "Double Zero?", chip "AMC 8 Practice". Two "?" tiles, swap arrow, product box `… 0 0`. No 5, no 25, no answer.
Title: "A Number Times Its Flip: Ends in 00? | AMC 8 Number Theory".

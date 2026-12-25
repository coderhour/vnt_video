# 2026-12-24-flip-and-add-888 (scene brief)

Question `amc_practice_amc8_number_theory_template:c1-712` (AMC 8-style, level 4). Relation: TWIN. Parent: 2026-11-30-carry-or-no-carry (assigned); same problem type as 2026-11-29-reverse-sum-8778 and the variant of 2026-12-21-same-digit-sums. New script, only stock lines reused.
Answer: **7** (index 1, choice B). Variant answer: **4**.
Prompt (verbatim): A three-digit number with no zero digits is added to the number formed by reversing its digits. The sum is \(888\). How many such three-digit numbers are there?
Choices, in order (chips A to E): 6, 7, 8, 9, 10.
No figure in the bank, nothing drawn to scale. Numbers appear with the line that says them; reveal lines get the chime at the line's end.

## Scenes (L = line in the scene, from 1)
Shared visual: column addition, 3 tiles over 3 tiles over a sum row. End digits green and blue (they swap sides in row 2), middle digit violet in both rows.
- intro: `? ? ?` over its flip, sum `8 8 8`.
- question: stack left, prompt card, chips from L1. L2 "no 0" tag. L3 swap arrow, 888. L5 chips pulse in order.
- asked: L1 `123 + 321 = 444`. L2 target 888.
- try1: PauseCard, Countdown 5, prompt and chips stay.
- sol1-columns: L1 stack grows. L2 green and blue swap, ones and hundreds columns outlined together. L3 tens column outlined.
- sol1-ends: L1 ones column, "8 or 18". L2 `900 + 900`, red cross on 18. L3 ends add to 8, no carry.
- sol1-middle: L1 "4 or 9". L2 `9 + 9 = 18`, a 1 hops to the hundreds, `988`, red. L3 the violet tiles become 4.
- sol1-count: L1 rows (1,7) (2,6) (3,5) (4,4) as 147, 246, 345, 444. L2 (5,3) (6,2) (7,1) as 543, 642, 741. L3 `8 4 0` greyed. L4 the rows glow one by one, counter hidden. L5 counter 7, chip B green.
- sol2: L1 `100 + 1 = 101`. L2 `10 + 10 = 20`. L3 `888 = 101 x (ends) + 20 x (middle)`. L4 last digit 8 lights on 101 x (ends). L5 `101 x 8 = 808`; `101 x 18 = 1818` red. L6 `888 - 808 = 80 = 20 x 4`. L7 pill.
- traps: one card per choice (below).
- variant: stack with sum `6 4 5`. try2: Countdown 5, variant text only.
- variant-answer: L1 ones column 5. L2 hundreds 6 = 5 + 1, carry dot. L3 "2 or 7", 7 stays. L4 174, 273, 372, 471, counter hidden. L5 counter 4. L6 `174 + 471 = 645`.
- recap: L1 the stack. L2 carry dot. L3 SignOff "See you soon!".

## Traps
- C 8: last digit 0 allowed, 840 + 048 = 888 (bank note).
- D 9: a zero in front as well, 048.
- A 6: 444 thrown out because it is its own flip.
- E 10: no natural slip; all ten front digits would have to work, and 9 is more than 8.

## Not on screen too early
"ends add to 8", middle 4, 101, 20: not before the pause. The winners (147 …) not before sol1-count. 7 only as a chip before sol1-count L5, never as a running counter. 645 not before variant; 174 … 471 not before variant-answer L4.

## Thumb
Hook "Which Numbers Fit?". Chip "AMC 8 Practice". The stack with "?" tiles over the sum 8 8 8. No middle 4, no pair, no answer.
Title: "Flip It, Add It, Get 888: How Many? | AMC 8 Number Theory".

# 2026-12-24-gap-misses-three (amc_practice_amc8_counting_template:c1-394, level 4)
**Answer:** 300, choice C (index 2). **Variant** (1 to 20, not a multiple of 4): 150.

**Prompt (verbatim):** Two different whole numbers are chosen from \(1\) to \(30\). For how many of these pairs is the difference not a multiple of \(3\)?
**Choices:** A 135, B 290, C 300, D 390, E 435

**Nearest:** 2026-12-21-two-power-plus-n (unrelated). Borrow the remainder group boxes and trap cards of 2026-11-16-three-numbers-sum-mult-3.
Remainder 0 green #0cc281, 1 violet #7b61ff, 2 amber #f59e0b (colours only from the groups scene on); traps red #ef4343. Line numbers are 1-based. Numbers >= 48 px. Nothing to scale.

## Not on screen before
- 300, or choice C lit: count L4 (L3 "435 − 135 = ?"). 435 as a result: all L3. 135 as a result: count L2.
- Variant 150: variant-answer L5 (L4 "190 − 40 = ?").

## Scenes
- intro L1: two "?" tiles with a minus sign, a "÷ 3" pill. question L1 name line, prompt card from L2; L3 underline "not"; L4 choices pulse as read.
- asked: L1 9 − 2 = 7, tick; L2 8 − 2 = 6, cross; L3 chips 2, 9 and 9, 2, "same pair". try1: pause card, 5 s.
- all: L1 grid of tiles 1 to 30 (10 columns × 3 rows would hide the pattern: use rows of three, 1 2 3 / 4 5 6 / ...); L2 30 × 29 = 870; L3 870 / 2 = 435.
- groups: L1 "÷ 3, remainder?"; L2 column 1, 4, 7, ..., 28 violet with +3 hops; L3 columns 2, 5, 8, ..., 29 and 3, 6, 9, ..., 30; L4 one row of three glows, then "10, 10, 10";
  L5 two tiles in one column, hops +3; L6 two tiles in different columns, +3 hops stay in their own column, cross over "multiple of 3".
- count: L1 one column, 10 × 9 / 2 = 45; L2 3 × 45 = 135; L3 435 − 135 = ?; L4 reveal 300, badge C (strong beat).
- sol2: L1 one tile from each of two columns, joined; L2 the three column pairs, one column greyed each time; L3 10 × 10 = 100; L4 3 × 100 = 300, tick; L5 tip card.
- traps (below): L1 A; L2 E; L3 and L4 D, 435 − 45, one of three columns crossed out; L5 and L6 B, 435 / 3 = 145, 435 − 145 = 290; L7 one tile, its 9 column mates of 29 others lit.
- variant L1: tiles 1 to 20; L2 "not a multiple of 4". No choices, no columns. try2: pause card, 5 s.
- variant-answer: L1 20 × 19 / 2 = 190; L2 rows of four, 4 columns of 5; L3 5 × 4 / 2 = 10, 4 × 10 = 40; L4 190 − 40 = ?; L5 reveal 150.
- recap: L1 "same remainder = multiple of 3 apart"; L2 bar "all − matching"; L3 `<SignOff start={at(scene, 2, 0.1)} text="Go sort some numbers!" />`.

## Traps
- A 135: the pairs whose difference IS a multiple of 3 (bank note). E 435: every pair (bank note).
- B 290: exactly one third of the pairs (145) taken away; really 9 of 29 partners share the group. D 390: pairs dropped from only one group (435 − 45).

**Thumb:** chip "AMC 8 Practice", hook "Three Says No" (last word red), two "?" tiles with a minus sign and a "÷ 3" pill crossed out. No columns, no 300.

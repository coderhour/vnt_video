# 2026-12-24-four-odds-make-ten (amc_practice_amc8_number_theory_template:c1-688)
**Answer:** 20, choice C (index 2). **Variant answer:** 56.

**Prompt (verbatim):** How many four-digit numbers have only odd digits that add up to \(10\)?
**Choices:** A 10, B 15, C 20, D 24, E 35

**Parent:** 2026-12-24-odd-digits-sum-12 (TWIN: a sibling, same method with sum 12, no recorded voice yet; closer than the listed nearest 2026-11-29-even-digit-sum-nine). It inherits its look from 2026-11-17-odd-digit-multiples-9 (`parts.tsx`).

Conventions: line refs are scene:line, counted from 0. Digit tiles are rounded cards, one digit each.
Traps red (#ef4343), correct success green (#21c45d). Numbers at 48 px or more, stage above y = 860. No bank figure; nothing is drawn to scale.

## Scenes
Reuse the parent's scene of the same id; only the numbers below change.
- intro:0 four EMPTY tiles `? ? ? ?` with + signs and `= 10`; strip 1 3 5 7 9 above.
- question:0 card up; :1 marks on "only odd digits", "add up to 10"; :2 chips pulse.
- asked:0 strip 1 3 5 7 9, evens struck; :1 "sum 10", "repeats OK"; :2 tiles 7 1 1 1 and 1 7 1 1, "different".
- list:0 header "sum 10, biggest digit first"; :1 9 + three slots, 10 − 9 = 1, `1 + 1 + 1 = 3` too big, 9 struck out; :2 row 7 1 1 1; :3 row 5 3 1 1; :4 row 3 3 3 1; :5 ghost 1 1 1 1 = 4, bracket "3 groups".
- orders:0 7111, 4; :1 5311, 4 × 3 = 12; :2 3331, the 1 slides through four spots, 4; :3 4 + 12 + 4; :4 `= ?`; :5 reveal 20, C.
- shift:0 table 1 = 1+0, 3 = 1+2, 5 = 1+4, 7 = 1+6, 9 = 1+8; :1 four 1s slide off, 10 − 4 = 6; :2 0 2 4 6 8 become 0 1 2 3 4, 6 ÷ 2 = 3; :3 four kids, 3 candies; :4 one kid with all three, 1 + 2 × 3 = 7.
- dividers:0 candies ●, dividers |: `● | | ● ● |`, 3 + 3 = 6 spots; :1 groups 1, 0, 2, 0 become tiles 3 1 5 1; :2 (6 × 5 × 4)/(3 × 2 × 1); :3 the bars swap, picture unchanged, 6 ways; :4 120/6 = 20; :5 card "pick it when the list gets long".
- traps, one red card each: :0 E, 4 candies + 3 dividers, 7 spots, 35; :1 B, 2 of 6 spots = 15, only 3 groups; :2 A, 2 candies + 3 dividers, 5 spots, 10; :3 D, 4 × 3 × 2 × 1 = 24; :4 1 + 3 + 5 + 7 = 16 > 10.
- variant:0 six empty tiles, `= 12`. try2 pause.
- variant-answer:0 12 − 6 = 6, 6 ÷ 2 = 3; :1 3 candies, 6 kids, 1 + 2 × 3 = 7; :2 3 + 5 = 8 spots; :3 (8 × 7 × 6)/6, candy spots light up; :4 `= ?`; :5 reveal 56.
- recap:0 digit = 1 + 2 × (0 to 4); :1 candies between dividers; :2 `<SignOff text="Bye for now!" />`.

## Traps
- A 10: a candy lost, three of five spots.
- B 15: two of six spots instead of three (bank).
- D 24: orders of four different digits.
- E 35: three of seven spots (bank).

## Not on screen before
Any list row except 7111 / 1711: list. 3 candies: shift:2. 20 as the answer: orders:5. 3 candies in the variant: variant-answer:0. 56: variant-answer:5. The choice chips themselves are always fine.

## Thumb
Chip "AMC 8 Practice", hook **"Four Odds, One Total?"**, figure: four tiles `? ? ? ?` and the strip 1 3 5 7 9. No answer, no choices, no list, no count.

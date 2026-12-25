# 2026-12-24-eleven-power-ending (amc_practice_amc8_mixed_template:c1-345)
**Answer:** 61, choice D (index 3). **Variant** (31^2025 divided by 100): 51.

**Prompt (verbatim):** What is the remainder when \(11^{2026}\) is divided by \(100\)?
**Choices:** A 1, B 21, C 41, D 61, E 81

**Parent:** 2026-11-15-power-tower-mod-7 (NEAR). Reuse its helpers (CycleTable cells, Hop arrows, QCard, ChoiceRow, trap cards), not its maths:
no tower here, one plain exponent, divisor 100, cycle 10.
**Colours:** ones digit green #0cc281, tens digit violet #7b61ff, cycle length amber #f59f0a, traps red, correct answer success green.
In every two-digit remainder the tens digit is violet and the ones digit green.

## Scenes (scene:line, lines from 0)
- intro:0 frame 0: 11^2026 huge, below it a long strip of digit boxes ending in two `?` boxes; tag "over 2000 digits". The strip shows
  blank boxes, or the real FIRST digits of 11^2026; never its last digits.
- question:0 name line; :1 question card; :2 choice row A–E lights up one by one.
- asked:0 `11 × 11 × 11 × ⋯` with brace "2026 elevens"; :1 "÷ 100 → keep the last two digits", the two `?` boxes ringed.
- try1:0 pause card + Countdown 5, question and choices visible.
- pattern:0 empty table (row 1 "times 11", row 2 "last two digits"); :1 11 → 11, 11 × 11 = 121 → 21; :2 the hundreds digit 1 of 121 greys
  out and drops; :3 21 × 11 = 231 → 31; :4 31 × 11 = 341 → 41; :5 ones digits pulse green "always 1", arrows "+1" between the tens digits.
  Table stops at the 4th column.
- why:0 `× 11 = × 10 + itself`; :1 column sum 210 + 21 (= 231); :2 `…1 × 10 = …10`, "+1 ten each step" violet.
- count:0 table columns 1–4: number of elevens over the tens digit (1→1, 2→2, 3→3, 4→4), then `…`; :1 a ten-spot wheel, spots 1–9 and 0,
  a marker rolls 9 → 0, amber tag "cycle length 10"; :2 2026 = 202 × 10 + 6, marker stops on spot 6 of the wheel (spots carry the step
  number only, not a remainder; centre label "tens digit" becomes "steps"); :3 arrows only: last digit of 2026 → tens
  box, "always 1" → ones box, both boxes still `?`; :4 boxes fill with 6 and 1, reveal 61, D, chime.
- brackets (solution 2):0 11 = 10 + 1; :1 (10+1)(10+1)(10+1)⋯ brace "2026 brackets"; :2 one pick highlighted in each bracket;
  :3 2 brackets as a 2 × 2 grid: 100, 10, 10, 1, sum 121; :4 "2 or more tens → multiple of 100", greyed; :5 one bracket gives 10, the
  rest give 1, highlight moves along, "× 2026"; :6 2026 × 10 = 20260; :7 20260 + 1 = 20261, last two digits 61 ringed; :8 chip
  "base = multiple of 10, plus 1".
- traps:0 card B (2026 = 4 × 506 + 2, 11^2 = 121); :1 wheel of 4 (2, 4, 8, 6: last digits of powers of 2) beside the wheel of 10; :2 card A; :3 card C (11^4 = 14641);
  :4 card E (2 + 6 = 8, tens digit 8); :5 26 = 20 + 6, "20 steps = 2 full cycles", "so the 2 changes nothing" (text).
- variant:0 card 31^2025 ÷ 100. try2:0 pause card + Countdown 5.
- variant-answer:0 31 = 30 + 1, ones digit 1; :1 31, 61, 91, 21 with tens 3, 6, 9, 2 (12 → keep the 2); :2 10 steps = 30 tens = +300, last two digits
  unchanged, so only the 5 of 2025 is underlined; :3 3 × 5 = 15, the last digit of 15 underlined; :4 reveal 51, chime; :5 5 into the tens box, 1 in the ones box.
- recap:0 two boxes "last two digits"; :1 11, 21, 31, … with the wheel of 10; :2 SignOff "See you next time!"

## Traps
- A 1: kept only the last digit (the remainder for 10, not 100).
- B 21 (bank note): exponent divided by 4 leaves 2, so 11^2 → 21. The cycle is 10, not 4.
- C 41: as if the exponent ended in 4 (11^4 → 41).
- E 81: 2 + 6 = 8 as the tens digit; the 2 in 26 is 20 steps, two full cycles.

## Not on screen before
- 61 as a result, or the table's 6th column: before count:4 (as a choice chip it is fine). The boxes stay `?` through count:3.
- 20260 before brackets:6; 20261 before brackets:7. 51 before variant-answer:4.
No figure in the bank, nothing drawn to scale.

## Thumb
Chip "AMC 8 Practice", hook "Last two digits?" ("digits?" red). Figure: 11^2026 big, digit strip ending in two `?` boxes. No choices, no 61.

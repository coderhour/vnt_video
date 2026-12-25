# 2026-12-24-ten-towers-mod-7 (amc_practice_amc8_number_theory_template:c1-505)
**Answer:** 5, choice D (index 3). **Variant** (10^20 + 10^200 + 10^2000, divided by 7): 6.

**Prompt (verbatim):** What is the remainder when \(10^{10} + 10^{100} + 10^{1000}\) is divided by \(7\)?
**Choices:** A 1, B 3, C 4, D 5, E 6

**Parent:** 2026-11-15-power-tower-mod-7 (TWIN: remainder cycle, then shrink the exponent). Reuse CycleTable, Hop, Lookup, QCard, ChoiceRow, trap cards.
Changes: base 10 instead of 2, cycle 6 instead of 3, three plain powers added instead of one tower, new solution 2 (1001), new traps and variant.
**Colours (as parent):** base and "÷ 7" green #0cc281, exponents and "÷ 6" violet #7b61ff, cycle length 6 amber #f59f0a, traps red.

## Scenes (scene:line, lines from 0)
- intro:0 frame 0: three base 10s with exponents 10, 100, 1000 popping up as they are said, plus signs between them.
- question:0 name line; :1 question card with the sum; :2 "÷ 7" green; :3 choice row A–E.
- asked:0 "1 000…0", tag "1000 zeros"; :1 goal "÷ 7 leaves ?". try1:0 pause card + Countdown 5, question and choices visible.
- cycle7: parent cycle7 table, 6 columns, header "power of 10" / "÷ 7 leaves":0 `10^10 → ?  10^100 → ?  10^1000 → ?`; :1 10^1: 10 = 7 + 3 → 3;
  :2 "× 10" hop arrows between the remainder chips; :3 3 × 10 = 30 = 28 + 2 → 2; :4 2 × 10 = 20 = 14 + 6 → 6; :5 6 × 10 = 60 = 56 + 4 → 4;
  :6 40 = 35 + 5 and 50 = 49 + 1 small under columns 5 and 6, chips 5 and 1 (no highlight on column 5); :7 hop from column 6 back to
  column 1 (10 = 7 + 3), amber tag "cycle length 6".
- cycle6:0 "exponent ÷ 6 leaves ?"; :1 10 = 6 + 4, 100 = 96 + 4; :2 1000 = 996 + 4; :3 4 × 10 = 40 = 36 + 4; :4 three violet arrows from the
  three exponents to column 4 of the table, its chip 4 lights up.
- add:0 4 + 4 + 4 = 12 as 12 dots; :1 ring seven of the dots and slide them out (the rest stay uncounted); :2 reveal 5, D, chime.
- thousands (solution 2):0 1001 = 7 × 143; :1 number line: 1000 one step left of 1001, tag "acts like −1"; :2 ten 10s grouped in threes, 10 = 3 × 3 + 1: 1000 × 1000 × 1000 × 10;
  :3 (−1)(−1)(−1) × 10 = −10; :4 100 = 3 × 33 + 1, 1000^33 × 10, "33 odd", −10; :5 1000 = 3 × 333 + 1, 1000^333 × 10, "333 odd", −10;
  :6 −30 + 35 = 5, success green; :7 chip "huge power of 10, divided by 7".
- traps:0 card C, the last two powers greyed; :1 card A: 10 + 100 + 1000 = 1110 = 6 × 185, 10^1110 leaves 1, like 10^6; :2 "10^a × 10^b = 10^(a+b)"
  against "10^a + 10^b" (the exponents stay apart), red cross on the card; :3 card B "like 10^6, each leaves 1", 1 + 1 + 1; :4 card E 4 + 1 + 1; :5 10, 100, 1000 ÷ 6 all leave 4; :6 habit card.
- variant:0 new sum; :1 "÷ 7 leaves ?". try2:0 pause card + Countdown 5.
- variant-answer:0 20 = 18 + 2; :1 200 = 198 + 2, 2000 = 1998 + 2; :2 table column 2 lights up (chip 2); :3 2 + 2 + 2; :4 reveal 6, chime.
- recap:0 table with the cycle tag; :1 "shrink, add, take out sevens"; :2 SignOff "See you at the next one!"

## Traps
- A 1: exponents added (1110 = 6 × 185, so 10^1110 leaves 1); that rule is for multiplying powers.
- B 3: all three exponents taken as multiples of 6, so 1 + 1 + 1.
- C 4 (bank note): only the first power counted.
- E 6: first power right (4), the other two exponents taken as multiples of 6: 4 + 1 + 1.

## Not on screen before
- 5 as the answer (number, badge or the count of dots left): before add:2. The chip 5 in table column 5 is only a table entry: plain, never
  lit, and the voice does not say it. 4 + 4 + 4 = 12: before add:0.
- 2 + 2 + 2 before variant-answer:3; its total 6 before variant-answer:4.
No figure in the bank, nothing drawn to scale.

## Thumb
Chip "AMC 8 Practice", hook "1000 zeros? Relax!" ("Relax!" red). Figure: 10^10 + 10^100 + 10^1000 big. No table, no 5.

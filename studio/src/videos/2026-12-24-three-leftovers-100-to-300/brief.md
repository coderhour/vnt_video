# 2026-12-24-three-leftovers-100-to-300 (amc_practice_amc8_number_theory_template:c1-585, Level 4)
**Answer:** 645, choice C (index 2): 143 + 215 + 287. **Variant** (between 100 and 300, remainders 4, 5, 8 by 5, 6, 9): 448 = 179 + 269.
**Parent:** nearest by wording 2026-11-16-three-remainders (NEAR). Closest in idea: 2026-12-24-same-shortfall-3-4-5 ("what's missing"); here the divisors 6, 8, 9 share factors, so never write 6 x 8 x 9.

**Prompt (verbatim):** What is the sum of all whole numbers between \(100\) and \(300\) that leave a remainder of \(5\) when divided by \(6\), a remainder of \(7\) when divided by \(8\), and a remainder of \(8\) when divided by \(9\)?
**Choices:** A 430, B 573, C 645, D 717, E 860

Colours: by 6 blue #3c83f6, by 8 violet #7b61ff, by 9 amber #f59f0a, fits all / step green #0cc281, traps red #ef4343. No bank figure. Lines are scene:line, counted from 0. Pause scenes: PauseCard over the question card, countdown 5.

## Not on screen early
- Before sol1-missing: no muffin trays, no empty spot, no "+1", no 72. Use three test badges "by 6: 5", "by 8: 7", "by 9: 8".
- 143, 215, 287 first at sol1-list:3; 645 as the sum or a lit C at sol1-list:6 (on :5 "358 + 287 = ?").
- Variant: trays only from variant-answer:0; 448 only at :4 (on :3 "179 + 269 = ?").

## Scenes
- intro:0 three cards 6, 8, 9, each dropping a grey "left over" bag with "?".
- question: :0 name; :1 strip 100 to 300; :2 badges by 6 and by 8; :3 badge by 9; :4 "sum = ?"; :5 choices light in turn, none green.
- asked: :0 101 = 16 x 6 + 5, tick on the six badge only; :1 all three badges framed, "then add".
- sol1-missing: muffin trays, the last tray drawn big, "..." for the full ones. :0 trays; :1 tray of six, 5 in, 1 empty; :2 tray of eight, 7 in, 1 empty; :3 tray of nine, 8 in, 1 empty; :4 one muffin drops into each empty spot, "n + 1".
- sol1-list: :0 "8 x 9 = 72"; :1 "72 = 12 x 6"; :2 row 72, 144, 216, 288, 360; :3 row below, "-1": 71, 143, 215, 287, 359; :4 71 and 359 red, outside a band 100 to 300, the three inside green; :5 "143 + 215 = 358", "+ 287 = ?"; :6 REVEAL 645, badge C, chime.
- sol2: :0 list 8, 17, 26, 35, ...; :1 remainders by 8: 0, 1, 2, 3, "+1"; :2 "8 + 7 x 9 = 71"; :3 "71 = 11 x 6 + 5", three ticks; :4 "+72", 72 = 12 x 6 = 9 x 8 = 8 x 9; :5 hops to 143, 215, 287, all evenly spaced, "3 x 215 = 645"; :6 "When?" card.
- traps: number strip with 71, 143, 215, 287, 359 and the band. :0 A, 215 greyed; :1 E, 215 doubled; :2 D, 287 -> 359 past 300; :3 B, 143 -> 71; :4 71 below 100, both ends of the band marked.
- variant: :0 "100 to 300"; :1 badges by 5: 4, by 6: 5, by 9: 8; :2 "sum = ?". No choices.
- variant-answer: :0 trays of 5, 6, 9 with one empty spot each, filled; :1 45 red by 6, 90 = 15 x 6 green; :2 90, 180, 270, 360, "-1"; :3 89 and 359 red, "179 + 269 = ?"; :4 REVEAL 448, chime.
- recap: :0 tray with one empty spot; :1 "-1, in range, add"; :2 SignOff "See you at the next one!".

## Traps
- A 430 (bank): 215 left out. E 860 (bank): 215 twice. D 717 (bank): 359 instead of 287. B 573: 71 instead of 143.

**Thumb:** chip "AMC 8 Practice", hook "Always something left", figure: three badges by 6: 5, by 8: 7, by 9: 8 around a "?". No trays, no "+1", no 72.

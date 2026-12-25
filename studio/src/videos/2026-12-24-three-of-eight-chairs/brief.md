# 2026-12-24-three-of-eight-chairs (amc_practice_amc8_counting_template:c1-698)
**Answer:** 16, choice B (index 1). **Variant** (three of eleven chairs): 77.

**Prompt (verbatim):** Eight chairs stand around a round table. How many ways can you choose \(3\) of the chairs so that no two chosen chairs are next to each other?
**Choices:** A 10, B 16, C 20, D 24, E 56

**Parent:** 2026-12-01-round-table-committee (TWIN). Reuse its table, straight row, gap slots, case cards, trap cards.
**Differences:** 8 seats, not 10 (45° apart, seat 1 at the top, numbered clockwise); pick 3, not 4; chairs, not people: no names, no "committee", no "members".
The crown becomes a star on a picked seat. No Imani. Row version: 5 seats (3 to 7) and 7 seats (2 to 8).
Colours: right / picked green #0cc281, second colour violet #7b61ff, traps and rule breakers red #ef4343. Math at least 48 px, one equation per row, never a chain.
No lengths in this question. Line numbers start at 0 in each scene.

## Not on screen before
- 16, or B lit: sol1-total:1. On sol1-total:0 show "6 + 10 = ?". 10 as a result: sol1-case-out:2.
- 20, 24, 56 only in the choices row until their trap line. 48: sol2:4. 77: variant-answer:5; 21 at :1, 56 at :3.
- Before the pause: no gaps, no cases, no straight row.

## Scenes
- intro:0 the table with eight empty chairs, three floating "pick" rings; chairs 4 and 5 light up with a red bar between them. Never a full pick of three.
- question:0 full prompt card and choices row at once, name line; :1 mark "Eight chairs"; :2 mark "3" and "no two ... next to each other"; :3 pulse choices.
- asked:0 numbers 1 to 8 appear on the seats, "pick 3"; :1 arc between seats 8 and 1 lights up, "neighbors too!"; :2 two small tables side by side, seats 1, 3, 5 and seats 2, 4, 6, "two different picks".
- try1:0 pause card, 5 s, prompt and choices visible.
- sol1-split (parent):0 spotlight on seat 1; :1 cards "Case 1: seat 1 picked", "Case 2: seat 1 empty".
- sol1-case-in (parent):0 seat 1 green, seats 2 and 8 grey with ✕; :1 seats 3 to 7 slide into a straight row of 5, "pick 2 more".
- sol1-gaps (parent):0 three white empty seats, four violet gap slots (two ends, two in between); :1 two green discs drop into different gaps; :2 4 × 3 = 12, then 12 ÷ 2 = 6, badge "6" on Case 1.
- sol1-case-out (parent):0 seats 2 to 8 slide into a row of 7; :1 7 − 3 = 4 empty, five gap slots; :2 "pick 3 of 5 = leave 2 out", (5 × 4) / 2 = 10, badge "10" on Case 2.
- sol1-total:0 "6 + 10 = ?"; :1 reveal 16, B lit (strong beat).
- sol2 (parent, star for crown):0 a star on a picked seat, a ring sweeps all 8 seats; :1 clockwise arrow, 5 empty seats, 3 gap arcs, "at least 1 each"; :2 one empty seat in each gap, two extras: three small pictures "both in one gap", "3 ways";
  :3 three pictures "two different gaps", 3 + 3 = 6; :4 8 × 6 = 48, then one pick with the star jumping over its three seats; :5 "48 ÷ 3 = ?"; :6 16 with a tick; :7 tip card.
- traps:0 card A, Case 1 struck out, then its 6 returns; :1 card C, a straight row of 8, five empty seats, six gap slots, (6 × 5 × 4) / 6 = 20;
  :2 four small rows: 1, 3, 8 / 1, 4, 8 / 1, 5, 8 / 1, 6, 8, each bent into the circle so 8 and 1 touch (red); :3 card D, 20 + 4 = 24 struck, 20 − 4 = 16;
  :4 card E, seats 1, 2, 5 lit with a red bar between 1 and 2, "any 3 of 8".
- variant:0 table with eleven chairs (32.7° apart); :1 "pick 3, no two next to each other". No choices. try2:0 pause card, 5 s.
- variant-answer:0 seat 1 green, 2 and 11 greyed, row of 8 (seats 3 to 10); :1 six empty, seven gaps, (7 × 6) / 2 = 21; :2 row of 10 (seats 2 to 11), seven empty, eight gaps;
  :3 (8 × 7 × 6) / (3 × 2 × 1) = 56; :4 "21 + 56 = ?"; :5 reveal 77.
- recap:0 the circle opens at seat 1; :1 empty seats in a line, picks drop into gaps; :2 SignOff "See you soon!".

## Traps
- A 10: drops the case where seat 1 is picked.
- C 20: treats the table as a row, so the end chairs are not neighbors (bank note).
- D 24: adds the 4 picks that use both end chairs instead of taking them away (bank note).
- E 56: ignores the rule, any 3 of 8 (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Leave Some Space!" (last word red). Table with eight chairs, chairs 4 and 5 joined by a red bar, a "pick 3" badge. No legal pick, no gap picture, no 16.

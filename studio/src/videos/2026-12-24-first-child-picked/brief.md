# 2026-12-24-first-child-picked (amc_practice_amc8_counting_template:c1-691)
**Answer:** 21, choice B (index 1). **Variant** (nine children, the fifth must be picked): 11.

**Prompt (verbatim):** Ten children stand in a line. The teacher picks \(3\) of them, with no two picked children standing next to each other. The first child in line must be picked. How many ways can the teacher pick?
**Choices:** A 15, B 21, C 28, D 36, E 56

**Parent:** none reused (NEAR; the nearest by wording is a color-row problem). All figures are new.
**Main figure:** ten simple child figures in a line, numbers 1 to 10 under them, front of the line on the left. Picked = green #0cc281 ring;
blocked = grey with a small red cross; partner options = violet #7b61ff outline; neighbors / traps red #ef4343.

## Not on screen before
- 21, or choice B lit: sol1-list:5. On sol1-list:4 the sum stays "6 + 5 + 4 + 3 + 2 + 1 = ?". No running total.
- Child 2 greyed, or "3 to 10": sol1-setup:0 and :1. 28 and 56 only in the choices row before sol2:1.
- Variant: 11 not before variant-answer:4; 4 and 6 not greyed before variant-answer:0.

## Scenes (line numbers start at 0)
- intro:0 the line of ten; child 1 gets a green ring; two empty rings with "?" float above. Nothing greyed.
- question:0 name line; :1 prompt card, line of ten, "pick 3"; :2 mark "no two next to each other" and "first child"; :3 choices row.
- asked:0 the numbers 1 to 10 pop in; :1 chip 1, 4, 8 with a tick, then 1, 4, 5 with a red bar between 4 and 5; :2 chips {1, 4, 8} and {8, 1, 4}, "same pick".
- try1:0 pause card, 5 s, prompt + choices visible.
- sol1-setup:0 child 1 green, child 2 greyed; :1 bracket over 3 to 10, "pick 2, not neighbors"; :2 child 3 = lower number; :3 child 4 greyed,
  5 to 10 violet, table row "3 | 5 6 7 8 9 10 | 6 ways".
- sol1-list:0 row "4 | 6 7 8 9 10 | 5 ways"; :1 rows for 5, 6, 7 with 4, 3, 2 ways, arrow "-1" down the last column; :2 row "8 | 10 | 1 way";
  :3 child 9 with only 10 beside it, red bar; :4 6 + 5 + 4 + 3 + 2 + 1 = ?; :5 reveal 21, badge B (the one strong beat).
- sol2:0 the neighbor rule card slides away; :1 eight children 3 to 10, slots 8 × 7 = 56; :2 (3, 7) and (7, 3) = same pair, 56 ÷ 2 = 28;
  :3 red bars on the links 3-4, 4-5, ..., 9-10, one at a time; :4 the seven bars counted, "7"; :5 28 - 7 = 21, tick; :6 tip card.
- traps:0 card C, 28, pair 3-4 with a red bar; :1 card D, 36; :2 9 × 8 ÷ 2 = 36, child 2 red cross; :3 card E, 56; :4 trio 2, 4, 6 with child 1 not picked;
  :5 card A, 5 + 4 + 3 + 2 + 1 = 15; :6 children 1 and 3 with 2 between them, tick on 3.
- variant:0 nine children 1 to 9; :1 child 5 green. No choices, nothing greyed. try2:0 pause card, 5 s.
- variant-answer:0 4 and 6 greyed, groups 1-2-3 and 7-8-9 outlined; :1 lines from each of 1, 2, 3 to each of 7, 8, 9, 3 × 3 = 9;
  :2 pairs 1, 3 and 7, 9 light up; :3 9 + 1 + 1 = ?; :4 reveal 11.
- recap:0 child 1 in, child 2 crossed out; :1 two rings on 3 to 10 with a gap; :2 SignOff "See you soon!".

## Traps
- A 15: list starts at 4 (5 + 4 + 3 + 2 + 1), child 3 wrongly blocked.
- C 28: any two of children 3 to 10, neighbor rule ignored (bank note).
- D 36: any two of the other nine children (9 × 8 ÷ 2).
- E 56: any three of the ten with no two side by side, child 1 not required.

**Thumb:** chip "AMC 8 Practice", hook "Who Else Fits?" (last word red), the line of ten with child 1 ringed green and two "?" rings. No child greyed, no 21.

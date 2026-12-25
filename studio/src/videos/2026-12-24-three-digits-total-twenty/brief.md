# 2026-12-24-three-digits-total-twenty (amc_practice_amc8_mixed_template:c1-443)
**Answer:** 36, choice B (index 1). **Variant answer:** 21.

**Prompt (verbatim):** How many three-digit numbers have digits that add up to \(20\)?
**Choices:** A 28, B 36, C 44, D 45, E 55

**Parent:** 2026-11-29-even-digit-sum-nine (NEAR: also fixes one digit and counts pairs). From it: the digit strip, the staircase of dot rows and the dots-and-dividers row. New here: the staircase grows upward (1 to 8), and the dots are what 999 LOSES.
Second: 2026-12-14-digits-add-ten (jars of marbles); don't reuse the jars.

Conventions: line refs are scene:line, counted from 0. First digit violet #7b61ff, the other two green #0cc281. Traps red #ef4343, correct #21c45d. Numbers at 48 px or more, stage above y = 860.
No bank figure. Dot rows are true counts, shown only after the pause.

## Scenes
- intro:0 tiles 9 + 9 + 2 = 20, then three ? tiles with a "sum 20" badge.
- question:0 tiles shrink; :1 empty prompt card; :2 the prompt, underline "add up to 20"; :3 chips A to E.
- asked:0 cards 992 and 299 side by side, "2 numbers"; :1 tag "each digit at most 9".
- try1 pause card.
- first: a table starts, columns first digit / others add to / pairs / numbers. :0 empty table; :1 row 1: 19, `9 + 9 = 18`, struck out; :2 row 2: 18, 9 9, one, card 299; :3 row 3: 17, 8 9 and 9 8, two; :4 row 4: 16, 7 9, 8 8, 9 7, three.
- stairs:0 arrows on the table: first digit +1, others −1; :1 the smallest partner 9, 8, 7 highlighted, a new dot on each row; :2 row 9: 11, 2 9 to 9 2, eight; :3 rows 5 to 8 fill, the staircase of dots 1 to 8, `1 + 2 + 3 + … + 8`;
  :4 links 1 and 8, 2 and 7, 3 and 6, 4 and 5, `4 × 9 = ?`; :5 reveal 36, chip B green.
- sol2:0 tiles 9 9 9, sum 27; :1 `27 − 20 = 7`; :2 one tile drops from 9 to 2, tag "2 or more"; :3 seven dots, two dividers.
- sol2-count:0 dots split 1, 4, 2 under the tiles, 9 9 9 turns into 8 5 7, `8 + 5 + 7 = 20`; :1 nine spots; :2 `9 × 8 ÷ 2 = 36`; :3 card "sum close to 27".
- traps, one red card each: :0 A, row 9 missing, `36 − 8 = 28`; :1 C, `2 + 3 + … + 9 = 44`; :2 each row with one false red dot; :3 D, `1 + 2 + … + 9 = 45`, an extra ninth row; :4 E, `1 + 2 + … + 10 = 55`, two extra rows.
- variant:0 three ? tiles, badge "sum 22". try2 pause.
- variant-answer:0 `22 − 18 = 4`; :1 rows 4 to 9 with 1 to 6 dots, card 499; :2 `1 + 2 + 3 + 4 + 5 + 6 = ?`; :3 reveal 21.
- recap:0 table with the first digit lit; :1 the staircase, first and last rows flash; :2 `<SignOff text="Keep exploring!" />`.

## Traps
- A 28: the numbers that start with 9 left out (bank).
- C 44: first digit a given a ways, one too many in each of the 8 rows.
- D 45: a ninth row added.
- E 55: two extra rows, up to ten.

## Not on screen before
The table: first. The rule "one more each row": stairs. 36: stairs:5. 999 and the 7: sol2. 21: variant-answer:3. The choice chips are always fine.

## Thumb
Chip "AMC 8 Practice", hook **"Can You Make 20?"**, figure: three ? digit tiles joined by plus signs, "= 20". No answer, no choices, no staircase.

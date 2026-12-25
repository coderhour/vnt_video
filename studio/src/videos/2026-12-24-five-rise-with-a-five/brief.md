# 2026-12-24-five-rise-with-a-five (amc_practice_amc8_counting_template:c1-689)
**Answer:** 70, choice B (index 1). **Variant answer:** 35.

**Prompt (verbatim):** How many five-digit numbers have each digit larger than the digit to its left and contain the digit \(5\)?
**Choices:** A 56, B 70, C 84, D 126, E 210

**Parent:** 2026-11-29-one-step-digits (NEAR: format only). Very close sibling: 2026-12-24-growing-digits-need-five (four digits, club and ticket look, subtraction as its second way). Keep the looks apart.
This video's own look: a tug-of-war line. The 5 is a post in the middle, the low team 1 to 4 stands left of it, the high team 6 to 9 right of it.

Conventions: line refs are scene:line, counted from 0. The 5 = amber #f5a524, low team green #0cc281, high team violet #7b61ff (team colours only from sol2:0; neutral grey before). Traps red #ef4343, correct #21c45d.
Numbers at 48 px or more, stage above y = 860. No bank figure. Nothing is measured, so nothing on screen can give the answer away.

## Scenes
- intro:0 five empty tiles, each a step higher, a loose amber 5 floats above them (over no particular tile).
- question:0 tiles shrink; :1 empty prompt card; :2 first half of the prompt; :3 second half, underline "contain the digit 5"; :4 chips A to E.
- asked:0 tiles 1 3 5 6 8, tick; :1 tiles 1 3 4 6 8, cross; :2 a 0 tries the first tile, struck out.
- try1 pause card.
- seat:0 loose tiles 8 5 1 6 3 sort into 1 3 5 6 8; :1 "1 set = 1 number"; :2 five slots, one filled with 5, four empty; :3 strip 1 2 3 4 6 7 8 9, label 8 digits.
- count:0 the four slots fill 8, 7, 6, 5; :1 `8 × 7 × 6 × 5 = 1680`; :2 `4 × 3 × 2 × 1 = 24`; :3 `1680 ÷ 24 = ?`; :4 reveal 70, chip B green.
- sol2:0 the strip splits around the 5, teams coloured; :1 a table starts, columns from the left / from the right / numbers; :2 row 0 and 4: 1; :3 row 1 and 3: `4 × 4 = 16`; :4 row 2 and 2: pairs `3 + 2 + 1 = 6`, `6 × 6 = 36`.
- sol2-sum:0 rows 3 and 1: 16, 4 and 0: 1; :1 `1 + 16 + 36 + 16 + 1 = 70`; :2 card "a middle digit makes small teams".
- traps, one red card each: :0 A, `8 × 7 × 6 ÷ 6 = 56`, 5 plus three tiles; :1 D, strip with 0 added, 9 digits, 126; :2 C, `9 × 8 × 7 ÷ 6 = 84`; :3 E, strip 0 to 9, 210; :4 the 0 and a second 5 flash red.
- variant:0 five empty rising tiles; :1 loose tiles 2 and 8 above them. try2 pause.
- variant-answer:0 slots, two filled; :1 strip 1 3 4 5 6 7 9; :2 `7 × 6 × 5 = 210`, `210 ÷ 6 = ?`; :3 reveal 35.
- recap:0 the 5 drops in first, four others follow; :1 "1 set = 1 number"; :2 `<SignOff text="Bye for now!" />`.

## Traps
- A 56: only three other digits picked (bank).
- C 84: three other digits, with zero allowed.
- D 126: zero allowed among the other digits (bank).
- E 210: four digits picked from all ten, so zero and a second five get in.

## Not on screen before
The two teams and their colours: sol2:0. "1 set = 1 number": seat:1. 1680: count:1. 70 as the answer: count:4. 35: variant-answer:3. The choice chips are always fine.

## Thumb
Chip "AMC 8 Practice", hook **"The 5 Must Climb Too"**, figure: five rising ? tiles and a loose amber 5 above them. No answer, no choices, no teams.

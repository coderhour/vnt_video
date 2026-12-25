# Build brief: 2026-12-24-sticker-packs-six-ten

App-only AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-044` (Level 4). NEAR: new script and new scenes; nearest video `2026-10-30-multiples-of-4-6-9`. Nearest by wording only (counting multiples). New scenes; a number-grid helper can be reused.
Answer **34 (choice D, index 3)**. Variant answer **21**. `narration.json` + `verify.py` are the contract.
Lines per scene: intro 1 / question 4 / asked 3 / try1 1 / sol1-odd 2 / sol1-even 6 / sol1-reveal 3 / sol2 7 / traps 5 / variant 2 / try2 1 / variant-answer 5 / recap 3. L1 = first line of a scene.

Prompt (verbatim on the question card): "Stickers are sold only in packs of 6 and packs of 10. How many whole numbers from 1 to 60 are NOT an exact number of stickers you can buy?"
Choices: A 4, B 30, C 33, D 34, E 36.

## Global
- Question card and the 5 choices on screen from question L1. Shown == said. Maths at least 48 px, `\dfrac`, one equation per row, no chained false equations.
- The answer number appears only on its reveal line (chime at the line's end), except in the choice row; the line before it ends in an empty box. Same for the variant.
- No "Vantee" wordmark except `<SignOff>` on the last recap line. Traps red #ef4343, correct green #21c45d.
- try1 / try2: `<PauseCard>`, countdown 5, question (or variant card) still visible.

## Figure
Number grid 1-60, 10 per row. Pack icons: a "6" strip (green) and a "10" strip (violet). Buyable = green tile, impossible = red tile.

## Not on screen before
Coloured tiles other than 16 and 7 before sol1-odd L1; the list 2, 4, 8, 14 as a set before sol1-reveal L1; no counter of red tiles before sol1-reveal L3 ("30 + 4 = [ ]" on L2). Variant: 3 as the failing multiple before variant-answer L3, 21 before L5.

## Scenes
- intro: a 6 strip and a 10 strip, a blank "? stickers" box shakes its head.
- question: L2 the two packs; L3 grid 1-60, "NOT possible: how many?"; L4 choices pulse.
- asked: L1 16 = 6 + 10, tile green; L2 7: one 6 strip leaves 1 empty, tile red; L3 "count the red ones".
- sol1-odd: L1 even + even = even; L2 odd columns turn red, "30".
- sol1-even: L1 2, 4 red; L2 6 green, 8 red (8 - 6 = 2); L3 10, 12 green; L4 14 red: 14 - 10 = 4, 14 - 6 = 8, 14 - 12 = 2; L5 16, 18, 20 green; L6 +6 arrows to 22, 24, 26, then the green spreads to 60.
- sol1-reveal: L1 2, 4, 8, 14 pulse; L2 30 + 4 = [ ]; L3 fills 34, choice D ticks.
- sol2: L1 "60 - can buy"; L2 row 6, 12 ... 60 "10"; L3 row 10, 16 ... 58 "9"; L4 row 20, 26 ... 56 "7"; L5 three 10s = five 6s = 30; L6 remainders 0, 4, 2 beside the rows; L7 10 + 9 + 7 = 26, then 60 - 26 = 34.
- traps: L1 A: only 2, 4, 8, 14 red; L2 B: only odd columns red, the four pulse; L3 C: one of the four stays uncoloured (don't single out which); L4 E: 6, 10, 12 green; L5 16 to 60 even, all green.
- variant: a 6 strip and a 9 strip, grid 1-30. variant-answer: L1 6 = 3 x 2, 9 = 3 x 3; L2 the 10 multiples of 3 outlined, the other 20 red; L3 3 red, 6 and 9 green, +6 arrows to 12, 18, 24, 30 and 15, 21, 27; L4 20 + 1 = [ ]; L5 21.
- recap: L1 shared-factor pill; L2 grid with small ones circled; L3 SignOff "See you next time!".

## Traps (one line each)
A 4: only the even misses (ours). B 30: only the odd numbers (bank note). C 33: one even miss forgotten (bank note). E 36: no natural slip, shown to fail (no more even misses).

## Thumb
Hook "Can't Buy These". Figure: a 6 strip and a 10 strip beside a sticker box marked "?". No grid colours, no 7, 8 or 14.

# 2026-12-24-jugs-pour-three-times (amc_practice_amc8_mixed_template:c1-160)
**Answer:** 5/8, choice C (index 2). **Variant answer:** 3/8 (A 8 cups water, B 4 cups juice, pour 4 cups A to B, B to A, A to B)

**Prompt (verbatim):** Jug A has \(6\) cups of water and Jug B has \(6\) cups of juice. Pour \(2\) cups from Jug A into Jug B and stir. Then pour \(2\) cups from Jug B into Jug A and stir. Then pour \(2\) cups from Jug A into Jug B again. What fraction of the drink in Jug B is juice?
**Choices:** A \(\frac{1}{2}\), B \(\frac{9}{16}\), C \(\frac{5}{8}\), D \(\frac{2}{3}\), E \(\frac{3}{4}\)

**Parent:** none (NEAR; 2026-10-31-juice-jugs has two pours, first from B). Its jugs, unit blocks and tracking table can be reused. Lines are scene:line, counted from 0.

## Figure
Jug A left, jug B right. One block = one scoop = half a cup; juice orange, water light blue. Tracking table "juice | water" for A and B, one row per pour.
| scoops | A juice, water | B juice, water |
|---|---|---|
| start | 0, 12 | 12, 0 |
| pour 1 | 0, 8 | 12, 4 |
| pour 2 | 3, 9 | 9, 3 |
| pour 3 | 2, 6 | 10, 6 |

## Not on screen before
- Any jug after a pour: sol1-pour1:3. Before the pause only the start (6 cups water, 6 cups juice) and three numbered arrows; levels never change, no unit blocks.
- 10 of 16: sol1-pour3:2. 5/8 as the answer: sol1-pour3:4. Variant states: variant-answer:0. 3/8: variant-answer:5.

## Scenes
- intro:0 blue jug, orange jug, three arrows A to B, B to A, A to B.
- question:1 labels "6 cups water", "6 cups juice"; :2, :3, :4 arrows 1, 2, 3 with "2 cups"; :5 "juice in B / drink in B = ?"; :6 choice chips.
- asked:0 swirl, two equal scoops; :1 the fraction in words. try1 pause card.
- sol1-pour1:0 "1 scoop = 1/2 cup"; :1 12 blue and 12 orange blocks, table row start; :2 four blue blocks move; :3 table row pour 1.
- sol1-pour2:0 4 of 16 = 1/4, jug B cut into four equal strips; :1 a strip of 3 orange + 1 blue moves; :2 table row pour 2.
- sol1-pour3:0 4 of 12 = 1/3, jug A cut into three equal strips; :1 a strip of 1 orange + 3 blue; :2 it lands in B, 9 + 1 = 10, table row pour 3; :3 10/16 = ?; :4 reveal 5/8, badge C.
- sol2:0 brace "6 cups juice" over both jugs; :1 A: 3 of 12 = 1/4; :2 A pours out, tag "1/4" stays; :3 A: 6 - 2 = 4 cups, 1 cup juice; :4 6 - 1 = 5, 5 of 8; :5 tip card.
- traps (A, B, B, D, E): :0 one big jug 6 of 12; :1 9 of 16; :2 the missing orange block; :3 2/3 of 8 = 5 1/3 against 5; :4 B after pour 1, 6 of 8.
- variant:0 A 8 cups water, B 4 cups juice; :1, :2 arrows with "4 cups". No choices. try2 pause.
- variant-answer: blocks are whole cups here. :0 B 4 + 4, A 4 water; :1 B 2 + 2; :2 A 2 juice + 6 water; :3 1 juice + 3 water move; :4 B 3 of 8 cups juice; :5 reveal 3/8.
- recap:0 "part of the jug = same part of its juice"; :1 SignOff "See you soon!".

## Traps
- B 9/16 and E 3/4 are bank notes: B leaves out the juice of the third pour; E stops after the first pour. A 1/2: everything mixed together. D 2/3: no slip, needs 5 1/3 cups.

**Thumb:** chip "AMC 8 Practice", hook "Mixed up?" (last word red); the two starting jugs with three arrows. No mixed colors, no fraction.

## As built (where it differs from the plan above)
- Own drawing, nothing copied from 2026-10-31-juice-jugs. Blocks sit 4 per row, so every pour is exactly the top row (red ring); "strips" are rows. The six block states come from `model()` in Composition.tsx.
- Pause cards show the figure, the choices, "Stir after pours 1 and 2." and the question, not the whole prompt (it is on the question and asked scenes).
- Before the pause the jugs are plain liquid; the drawn level is 0.72 of the jug (variant 0.9 and 0.45), asserted in verify.py to be never nearest 5/8.
- Table row "Pour 3" is filled for jug B only; jug A says "not needed" (it is never spoken there). 10/16 = (10 ÷ 2)/(16 ÷ 2) = 5/8, badge C.
- sol2:0 replays pours 1 and 2 while the brace "6 cups of juice in all" stays; the tip card replaces the jug A rows at sol2:5.
- traps: A holds until "nine" of line 1 and D 12 frames into line 4, so their last rows stay 2 s; picture and chip switch together.
- recap:0 pours one row out of jug B; "part of the jug goes, so the same part of its juice goes too".
- Fractions are drawn in Nunito (`Fr`), not KaTeX.

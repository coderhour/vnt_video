# Build brief: 2026-12-24-zoe-books-on-sale

App-only AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-058` (Level 4). NEAR: new script and new scenes; nearest video `2026-11-15-workers-wall`. Nearest by wording only, an unrelated work-rate problem. New scenes.
Answer **48 (choice C, index 2)**. Variant answer **42**. `narration.json` + `verify.py` are the contract.
Lines per scene: intro 1 / question 5 / asked 2 / try1 1 / sol1-bars 5 / sol1-reveal 4 / sol1-check 2 / sol2 6 / traps 6 / variant 3 / try2 1 / variant-answer 4 / recap 3. L1 = first line of a scene.

Prompt (verbatim on the question card): "Zoe spends \(\frac{3}{4}\) of her money on books at a sale where every book is \(40\%\) off. Without the sale, the same books would cost \(12\) dollars more than all the money she had. How many dollars did she have?"
Choices: A 30, B 36, C 48, D 60, E 80.

## Global
- Question card and the 5 choices on screen from question L1. Shown == said. Maths at least 48 px, `\dfrac`, one equation per row, no chained false equations.
- The answer number appears only on its reveal line (chime at the line's end), except in the choice row; the line before it ends in an empty box. Same for the variant.
- No "Vantee" wordmark except `<SignOff>` on the last recap line. Traps red #ef4343, correct green #21c45d.
- try1 / try2: `<PauseCard>`, countdown 5, question (or variant card) still visible.

## Figure
Two horizontal bars, left-aligned: "her money" (green) and "regular price" (violet), the price bar sticking out by "$12".
Before the pause the bars are OFF-scale: money 900 px, price 1000 px, no part marks (asserted in verify.py). From sol1-bars on they are to scale: money 4 parts, price 5 parts, all parts 200 px (800 and 1000 px).

## Not on screen before
Part marks on the money bar before sol1-bars L1, on the price bar before sol1-bars L3; equal widths before sol1-bars L5 (morph there); $36 and $60 (outside the choice row) before sol1-check. Variant parts before variant-answer L1; 28 and 56 are never shown.

## Scenes
- intro: Zoe's name tag, a stack of books with a "40% off" sticker.
- question: L2 "3/4 of her money", "40% off"; L3 both bars, "$12 more"; L4 "her money = ?"; L5 choices pulse.
- asked: L1 three labels: all her money / paid / regular price; L2 the $12 bracket, "her money = ?" highlighted.
- sol1-bars: L1 money bar in 4, three shaded "paid"; L2 price: 40% off, 60% paid; L3 60% = 3/5, price bar in 5, three shaded; L4 the two shaded pieces pulse; L5 they line up, all parts equal (scale morph).
- sol1-reveal: L1 "4 parts", "5 parts"; L2 the fifth price part = $12; L3 4 x 12 = [ ]; L4 48, choice C ticks.
- sol1-check: L1 3/4 x 48 = 36; L2 48 + 12 = 60, then 60% of 60 = 36, both 36s tick.
- sol2: L1 money = m, price = m + 12; L2 (3/4)m = (3/5)(m + 12); L3 x 20, left 15m; L4 right 12(m + 12) = 12m + 144; L5 3m = 144, m = 48; L6 "When to use it" pill.
- traps: L1 B: three money parts = 36; L2 D: whole price bar = 60; L3 A: 40% of 30 = 12; L4 the 40% bracket moves onto the price bar; L5 E: 3/4 of 80 = 60; L6 paid = 36, not 60.
- variant: Leo, games, "half off", "$14 more"; bars off-scale again, no parts. variant-answer: L1 money in 3, two shaded = half the price; L2 price in 4 of the same parts, one sticks out; L3 one part = $14, 3 x 14 = [ ]; L4 42.
- recap: L1 40% off -> pay 60%; L2 the two bars with the paid parts lined up; L3 SignOff "Happy reading!".

## Traps (one line each)
A 30: $12 taken as 40% of her money (ours). B 36: what she paid (bank note). D 60: the regular price (bank note). E 80: $60 taken as 3/4 of her money (ours).

## Thumb
Hook "Zoe Saves Big". Figure: book stack with a "40% off" sticker and a purse marked "$ ?". No bars, no parts, no dollar totals.

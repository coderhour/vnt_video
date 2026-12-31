# Build brief: 2026-12-24-product-even-sum-too

Question `amc_practice_amc8_counting_template:c1-937` (difficulty 4). Answer **1/3**, choice B (index 1). Variant answer **1/5**.
Parent: NEAR; no parent scenes needed (nearest: 2026-11-18-dice-sum-divides-product, 6x6 grid cells can be borrowed).

Prompt (verbatim): Two fair six-sided dice are rolled, and the product of the numbers is even. What is the probability that the sum is also even?
Choices: A \(\frac{1}{4}\), B \(\frac{1}{3}\), C \(\frac{1}{2}\), D \(\frac{2}{3}\), E \(\frac{3}{4}\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based per scene (`at()` is 0-indexed). 1920x1080, stage above y = 860.
- Badge "AMC 8-style · Level 4". Numbers >= 48 px, `\dfrac` always, one equation per row, rows end before x = 1880.
- Question card + choice row (A-E) up from question L1 and still visible in try1. Pause cards: `<Countdown seconds={5}>`.
- Success #21c45d for the answer, #ef4343 for traps, primary #0cc281, secondary #7b61ff. Chime at the END of each reveal line.
- No lengths or areas are asked, so there is no off-scale figure: dice are plain pip faces. try2 shows only the variant question.
## Not on screen before
- Counts 27, 9, 1/3, any crossed-out or lit grid cell: not before sol1-grid L4 (9 out), L5 (27), sol1-target L3 (9 good), L5 (1/3, tick on B).
- 20, 4/20, 1/5: not before variant-answer L2, L5, L6.
## Main visual
6x6 grid, first die down the left (1-6), second die across the top (1-6), cells ~95 px, x 200-800, y 170-770. Cells hold dots, not products. Equation rows at x 940-1860.
## Scenes
- intro: a cup with two dice hidden under it (only "?" faces), a small blank clue card. No numbers.
- question: card + choices. L3 highlight "even" (product) and "also even" (sum).
- asked: L1 chip "product = multiply → even (the clue)". L2 chip "sum = add → even?".
- sol1-grid: L1 grid draws, "6 × 6 = 36". L3 mini rows "odd × odd = odd", "even × anything = even". L4 odd rows/columns 1, 3, 5 flash, their 9 crossing cells get a red cross and grey out, "3 × 3 = 9". L5 "36 − 9 = 27", remaining 27 cells outlined.
- sol1-target: L2 rows "even + even = even", "odd + odd = even" (second one struck). L3 rows/columns 2, 4, 6: 9 cells turn green, "3 × 3 = 9". L4 "9/27, ÷ 9". L5 reveal 1/3 on choice B.
- sol2: L2-L3 four equal cards odd·odd, odd·even, even·odd, even·even, each tagged "9 rolls". L4 first card crossed out. L5 middle two show "sum odd", last "sum even" in green. L6 "1 of 3". L7 tip card.
- traps: A L1 `9/36`, L2 "divided by all 36". C L3-L4 `18/36` = green 9 + the 9 odd·odd cells. D L5 `18/27` "odd sum". E L6 `27/36` "even product", L7 the 27 outlined again.
- variant: two dice, "product: multiple of 3 → sum: multiple of 3?".
- variant-answer: fresh grid. L1 rows/columns 3 and 6 tinted. L2 the 4 × 4 = 16 other cells crossed (rows/columns 1, 2, 4, 5), "36 − 16 = 20". L4 the four cells (3,3) (3,6) (6,3) (6,6) green, "2 × 2 = 4". L5 `4/20`, ÷ 4. L6 1/5.
- recap: L1 "clue → cross out", L2 "count only among what's left", L3 `<SignOff text="Give a clue!">`.
## Thumb
Hook "One Clue" (Clue in red). Cup with two "?" dice and a card "× = even". No grid, no fraction.

## As built
- Own grid (cells 100 px, x 220-820, y 220-820) with dots; sol1-target strikes nothing: "odd + odd = even" is shown plain and a red "already crossed out" chip marks it. Narration rewords: traps L2 "all thirty-six squares" and recap L1 "possible outcomes" (TTS misheard "roll(s)" as "role(s)").
- Thumb: amber cup lifted off two "?" dice, dashed card "× = even", hook "One Clue".

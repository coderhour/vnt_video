# Build brief: 2026-12-24-proper-divisors-n-squared

`amc_practice_amc8_number_theory_template:c1-216` (Level 4). Answer **12** = choice B (correct_index 1). Variant answer **9**.
NEAR of `2026-11-16-divisor-product-n6` (all divisors multiply to n⁶); the pairing arcs and a few lines are shared. Its answer 60 and "six pairs" are NOT ours. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "The proper divisors of a number are its positive divisors other than the number itself. What is the smallest number \(n > 1\) whose proper divisors multiply to \(n^2\)?"
Choices, in order: (A) \(8\) (B) \(12\) (C) \(16\) (D) \(18\) (E) \(24\)

## Global rules
- Badge "AMC 8-style · Level 4". Question card + the five choice chips on screen from the question scene. Numbers ≥ 48 px.
- Numbers appear when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- All drawings are new (no parent scene to copy). Line numbers are 1-based within a scene.
- Never before sol1-hunt L5: 12 as the answer or 144. The divisor list of "the next number" (L4) shows 1, 2, 3, 4, 6, "?" . Before the pause: no pairs, no "six divisors". Variant: no list but 10 before variant-answer.

## Objects
Divisor tiles in a row; pairing arcs join first-last, second-second last…; a tile "n itself" slides out (red outline) for "proper".

## Scenes
- intro: a number tile "n" leaves its row of divisor tiles (all "?"), the rest merge to "n²?".
- question: L2 divisors row, "n itself" crossed out. L3 "smallest n > 1", product = n². L4 choice chips.
- asked: L1 10: 1, 2, 5 (10 crossed out). L2 1 × 2 × 5 = 10, 10² = 100 with ≠ is NOT shown (100 is not spoken); show "10, not 10²".
- try1 / try2: pause card, 5 s countdown, question visible.
- sol1-pairs: L1 tiles 1, 2, 4, 5, 10, 20. L2 arcs 1 × 20, 2 × 10, 4 × 5. L3 20 × 20 × 20 = 20³. L4 tile 20 slides out, 20³ → 20².
- sol1-rule: L1 "all: n³", "without n: n²". L2 three arcs = six divisors. L3 a row with a lonely middle tile, half an arc.
- sol1-hunt: number line 2 … 20 (the spot after 11 is labelled "?" until L5). L2 2, 3, 5, 7, 11 greyed "2 divisors". L3 4, 9 "3"; 6, 8, 10 "4". L4 the next spot glows with "?" and its divisors 1, 2, 3, 4, 6, "?".
  L5 reveal 12, chip B green. L6 1 × 2 × 3 × 4 × 6 = 144 = 12².
- sol2: L2 rule chip "divisors: (times it appears + 1), multiplied". L3 choices 0, 1, 2 … times under a prime. L4 6 = 6 or 3 × 2. L5 2⁵ = 32. L6 2 × 2 × 3 = 12. L7 3 × 3 × 2 = 18, then 12 green. L8 text.
- traps: red cards in the order D (amber: works, but bigger), A, C, E (four arcs on 1, 2, 3, 4, 6, 8, 12, 24; 24 slides out, 24³).
- variant: "2 to 30, proper divisors multiply to n", example 1 × 2 × 5 = 10.
- variant-answer: L1 two arcs, four divisors. L2 4 = 2 × 2 or 4 → p × q or p³. L3 6, 10, 14, 22, 26. L4 15, 21; 33 greyed. L5 8, 27; 5 + 2 + 2. L6 reveal 9.
- recap: L1 pairing arcs. L2 n³ → n². L3 SignOff "See you next time!".

## Traps
A 8: 1 × 2 × 4 × 8 = 8² keeps the 8. C 16: product 64. D 18: works, but not the smallest. E 24: eight divisors, gives 24³. (No bank notes.)

## Thumb
Hook "Make its square". Divisor tiles "?" merging into n², tile n sliding out. No 12, no arcs.

## As built (Composition.tsx)
- sol1-pairs: three arcs with "a × b = 20" labels on pills at each apex; tile 20 slides out, then `20 × 20 × ~~20~~ = 20²`.
- sol1-rule L3: example 9 (1, 3, 9; middle 3 amber, half-arc) instead of a generic row.
- sol1-hunt: 2…20 strip with "?" at 12 until the reveal, divisor counts under each cell; 12 tile swaps from "?" at L5.
- sol2: L2 uses 4 = 2² (tiles 1, 2, 4); L1 example 20 = 2² × 5 → (2+1)(1+1) = 6 (not 12).
- traps: one card per choice (D amber); E has four arcs over 1…24 and 24 slides out.
- variant-answer: rows of dots for 2 × p, 3 × p, the cubes, `5 + 2 + 2 = 9`, then all nine numbers + badge 9.
- recap: the 20 pairing figure, `n³ ÷ n = n²`, SignOff "See you next time!".

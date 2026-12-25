# Build brief: 2026-12-24-area-equals-perimeter-pairs

`amc_practice_amc8_number_theory_template:c1-991` (Level 4). Answer **3** = choice C (correct_index 2). Variant answer **5**.
NEAR of `2026-12-22-negative-factor-pairs` (there negatives DO count, here they don't). `2026-12-24-unit-fractions-ordered` is the same idea with 6: different hook, title, variant. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "How many ordered pairs of positive whole numbers \((m, n)\) satisfy \(mn = 2m + 2n\)?"
Choices, in order: (A) \(1\) (B) \(2\) (C) \(3\) (D) \(4\) (E) \(6\)

## Global rules
- Badge "AMC 8-style · Level 4". Question card + five choice chips from the question scene on. Math ≥ 48 px.
- Numbers appear when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- All drawings are new (no parent scene to copy). L1, L2 … = line numbers, 1-based within a scene.
- try1 / try2: pause card, 5 s countdown, question (or variant) visible.
- Before sol1-pairs the rectangle is generic: sides m and n only, drawn 5 : 3.4 (not 1 : 2, not a square), no unit grid. Never before sol1-pairs L4: the pairs (3, 6), (4, 4), (6, 3).

## Scenes
- intro: generic rectangle, inside "area = ?", outline "perimeter = ?".
- question: L3 mn = 2m + 2n big. L4 chips.
- asked: L1 rectangle, sides m, n; area mn filled, perimeter 2m + 2n traced. L2 the equation links them. L3 (m, n) ⇄ (n, m).
- sol1-factor: L1 mn − 2m − 2n = 0. L2 (m − 2)(n − 2). L3 expands to mn − 2m − 2n + 4. L4 "+4" on both sides. L5 (m − 2)(n − 2) = 4 boxed.
- sol1-pairs: L1 signs: + × + or − × −. L2 m − 2 ≥ −1, n − 2 ≥ −1, so (−1)(−1) = 1 at most, not 4. L3 rows 1 × 4, 2 × 2, 4 × 1. L4 +2 each: (3, 6), (4, 4), (6, 3). L6 reveal 3, chip C green. L7 3 by 6 unit grid: area 18, perimeter 6 + 12 = 18.
- sol2-squeeze: L1 m ≤ n. L2 2m + 2n ≤ 4n. L3 mn ≤ 4n → m ≤ 4; slots m = 1, 2, 3, 4.
- sol2-test: table. L1 n = 2 + 2n ✗. L2 2n = 4 + 2n ✗. L3 3n = 6 + 2n → n = 6. L4 4n = 8 + 2n → n = 4. L5 (3, 6) flips to (6, 3); (4, 4) stays.
- traps: red cards A, B, D, E (L4 (−1) × (−4) = 4, L5 → (1, −2) ✗).
- variant: mn = 4m + 4n.
- variant-answer: L1 (m − 4)(n − 4) = 16. L2 (−3)(−3) = 9 < 16. L3 1 × 16, 2 × 8, 4 × 4, 8 × 2, 16 × 1. L4 reveal 5. L5 (5, 20), (6, 12), (8, 8), (12, 6), (20, 5).
- recap: L1 the "+4" move. L2 factor pairs both ways. L3 SignOff "Keep exploring!".

## Traps
A 1: only (4, 4). B 2: (3, 6) in one order. D 4: (4, 4) doubled too. E 6: negative factor pairs of 4.

## Thumb
Hook "Area = Perimeter?". Generic rectangle with sides m and n. No numbers on it.

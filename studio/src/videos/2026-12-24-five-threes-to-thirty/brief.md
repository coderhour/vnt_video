# Build brief: 2026-12-24-five-threes-to-thirty

`amc_practice_amc8_number_theory_template:c1-651` (Level 4). Answer **19** = choice C (correct_index 2). Variant answer **31**.
NEAR of `2026-12-14-sevens-in-factorial` (there EXACTLY three sevens; here AT LEAST five threes). `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Here \(n!\) means \(1 \times 2 \times \cdots \times n\). For how many positive integers \(n\) from \(1\) to \(30\) is \(n!\) divisible by \(3^5\)?"
Choices, in order: (A) \(15\) (B) \(18\) (C) \(19\) (D) \(20\) (E) \(26\)

## Global rules
- Badge "AMC 8-style · Level 4". Question card + five choice chips from the question scene on. Math ≥ 48 px.
- Numbers appear when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- All drawings are new (no parent scene to copy). L1, L2 … = line numbers, 1-based within a scene.
- try1 / try2: pause card, 5 s countdown, question (or variant) visible.
- Never before sol1-grow L5: 12 marked. Never before sol1-count L2: which tiles pass. "3 beads" (purple) = factors of 3, kept visually apart from the number tiles.

## Scenes
- intro: 30 plain tiles 1!, 2!, … 30! in a row walking to a gate "?".
- question: L2 n! = 1 × 2 × ⋯ × n. L3 n = 1 … 30. L4 3⁵ divides n!. L5 chips.
- asked: L1 3⁵ = 3 × 3 × 3 × 3 × 3 (243 small). L2 five empty bead slots, "at least 5".
- sol1-grow: tiles 1…12 appear in step, bead meter on the right. L2 3 → 1 bead, 6 = 2 × 3 → 2. L3 9 = 3 × 3 → 4. L4 10, 11 → still 4. L5 12 = 4 × 3 → 5, meter full.
- sol1-count: L1 one-way arrow, beads never leave. L2 tiles 12–30 green. L3 30 − 12 + 1. L4 reveal 19, chip C green.
- sol2: L2 ⌊n ÷ 3⌋ shown as "n ÷ 3, round down". L3 "+ n ÷ 9, round down". L4 small note "n < 27". L5 11: 3 + 1 = 4 ✗. L6 12: 4 + 1 = 5 ✓. L7 tiles 1–11 grey, "11 fail". L8 30 − 11 = 19.
- traps: red cards A (two lines: 9 with one bead, fifth at 15; 30 − 15 = 15 with "+ 1" missing; then 9 = 3 × 3), B (12…29), D (11…30, 11! has 4), E (two lines: 5…30; 5! = 120 = 3 × 40).
- variant: n = 1 … 40, 2⁸ divides n!.
- variant-answer: bead meter for 2s, 8 slots. L1 2 → 1, 4 → 3, 6 → 4. L2 8 = 2 × 2 × 2 → 7. L3 9 none, 10 → 8. L4 40 − 10 + 1. L5 reveal 31.
- recap: L1 first tile that fills the meter. L2 bracket to the end, both ends marked. L3 SignOff "See you next time!".

## Traps
A 15: nine given one three, then 30 − 15 without the + 1. B 18: stopped at 29. D 20: started at 11. E 26: started at 5.

## Thumb
Hook "Who Passes?". Tiles "1! 2! 3! … 30!" and a gate "÷ 3⁵". No tile highlighted.

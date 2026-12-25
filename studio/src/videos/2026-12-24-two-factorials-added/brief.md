# Build brief: 2026-12-24-two-factorials-added

`amc_practice_amc8_number_theory_template:c1-621` (Level 4). Answer **4** = choice B (correct_index 1). Variant answer **3**.
NEAR of `2026-11-29-skipped-zero-counts` (zeros = fives; two stock lines shared). `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Here \(n!\) means \(1 \cdot 2 \cdot 3 \cdots n\). How many zeros are at the end of \(24! + 25!\)?"
Choices, in order: (A) \(2\) (B) \(4\) (C) \(5\) (D) \(6\) (E) \(10\)

## Global rules
- Badge "AMC 8-style · Level 4". Question card + five choice chips from the question scene on. Math ≥ 48 px.
- Numbers appear when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- All drawings are new (no parent scene to copy). L1, L2 … = line numbers, 1-based within a scene.
- try1 / try2: pause card, 5 s countdown, question (or variant) visible.
- Never before sol1-fives L7: a count of the zeros of 24! or of the sum. Never print the digits of 24!, 25! or the sum before sol2. On screen write 24! with the "!" (factorial), never after another number.

## Scenes
- intro: two giant blocks "24!" and "25!" with a plus sign, sum "…???".
- question: L2 n! = 1 · 2 · 3 ⋯ n. L3 24! + 25!. L4 chips.
- asked: L1 6! = 720, last 0 amber. L2 step 1 "add", step 2 "count the end zeros".
- sol1-factor: L2 25! = 25 × 24!, 25 small tiles "24!". L3 one more tile, 26. L4 24! + 25! = 24! × 26.
- sol1-fives: L1 10 = 2 × 5. L2 tall pile of 2s, short pile of 5s. L3 26 = 2 × 13, no 5. L4 24! glows. L5 tiles 1…24, with 5, 10, 15, 20 lit; 25 ghosted outside. L7 reveal 4, chip B green.
- sol2: column addition of the last seven digits, right-aligned: L2 24! = …9360000. L3 25! = …4000000. L4 last four columns 0000. L5 fifth column 6 + 0 = 6. L6 sum …3360000, four zeros amber.
- traps: red cards A (only 10, 20 lit), C (4 + 1), D (two lines: 4 + 2 = 6 = zeros of 25!; then 26 = 2 × 13), E (two lines: 4 + 6 = 10; then 100 + 100 = 200).
- variant: 13! + 14!.
- variant-answer: L1 13! × 15. L2 tiles 1…13, 5 and 10 lit. L3 15 = 3 × 5. L4 2 + 1. L5 reveal 3. L6 6,227,020,800 + 87,178,291,200 = 93,405,312,000, endings 800 + 200 = 1000 lit.
- recap: L1 24! × 26. L2 leftover 26 vs 15. L3 SignOff "See you at the next one!".

## Traps
A 2: only the tens. C 5: one extra five for 25. D 6: both fives of 25 (zeros of 25!). E 10: 4 + 6 zeros added.

## Thumb
Hook "Two Giants, One Tail". "24! + 25! = …?" with amber "0?" beads fading out (no countable number of zeros).

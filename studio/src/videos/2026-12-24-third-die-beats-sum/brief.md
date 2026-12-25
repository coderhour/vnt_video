# Build brief: 2026-12-24-third-die-beats-sum

Question `amc_practice_amc8_mock_test_template:c2-366` (difficulty 4). Answer **5/54**, choice C (index 2). Variant answer **7/64**.
Parent: NEAR; no parent scenes needed (nearest: 2026-11-18-dice-sum-divides-product).

Prompt (verbatim): Three fair six-sided dice are rolled. What is the probability that the number on the third die is greater than the sum of the numbers on the first two dice?
Choices: A \(\frac{5}{108}\), B \(\frac{1}{18}\), C \(\frac{5}{54}\), D \(\frac{1}{9}\), E \(\frac{5}{36}\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based per scene (`at()` is 0-indexed). 1920x1080, stage above y = 860.
- Badge "AMC 8-style · Level 4". Numbers >= 48 px, `\dfrac` always, one equation per row, rows end before x = 1880.
- Question card + choice row (A-E) up from question L1 and still visible in try1. Pause cards: `<Countdown seconds={5}>`.
- Success #21c45d for the answer, #ef4343 for traps, primary #0cc281, secondary #7b61ff. Chime at the END of each reveal line.
- No lengths or areas are asked, so there is no off-scale figure: dice are plain pip faces. try2 shows only the variant question.
## Not on screen before
- The list of sums 2-5 (sol1-sums L3), row counts (sol1-cases), 20 (sol1-total L1), 5/54 (sol1-total L3, tick on C).
- 56, 56/512, 7/64: not before variant-answer L5, L6, L7.
## Main visual
Table, one row per sum: columns "sum", "pairs" (small dice pairs), "third die wins with", "rolls". Purple dice = first two, green die = third. x 160-1760, rows 120 px.
## Scenes
- intro: two purple dice joined by "+" facing one green die, "?" faces.
- question: card + choices; L3 highlight "greater than the sum".
- asked: L1 dice 1 + 2 = 3, third die 5, tick. L2 third die 3, "tie", cross.
- sol1-sums: L1 "6 × 6 × 6 = 216". L2 "1 + 1 = 2". L3 empty rows 2, 3, 4, 5; "6 beats nothing above 5".
- sol1-cases: rows fill. L1: 2 | (1,1) | 3 4 5 6 | 4. L2-L3: 3 | (1,2) (2,1) | 4 5 6 | 2 × 3 = 6. L4: 4 | (1,3) (2,2) (3,1) | 5 6 | 3 × 2 = 6. L5: 5 | (1,4) (2,3) (3,2) (4,1) | 6 | 4.
- sol1-total: L1 "4 + 6 + 6 + 4 = 20". L2 `20/216`, ÷ 4. L3 reveal 5/54, choice C.
- sol2: green die first. L2 faces 1 and 2 greyed, 0. L3 face 3 → 1 pair, face 4 → "1 + 2 = 3". L4 face 5 → "3 + 3 = 6", face 6 → "6 + 4 = 10". Draw pairs as dots in growing triangles. L5 "1 + 3 + 6 + 10 = 20". L6 tip card.
- traps: A L1 `10/216`, L2 the ten pairs without the "wins with" column. B L3 `12/216`, rows 3 and 4 give 6 + 6, L4 rows 2 and 5 add 8. D L5 `24/216` = 4 × 6, L6 rows 2 and 5 show 4. E L7 `5/36`, pairs with sum exactly 6: (1,5) (2,4) (3,3) (4,2) (5,1).
- variant: three eight-sided dice (numerals 1-8, not pips).
- variant-answer: L1 "8 × 8 × 8 = 512". L2 row of sums 2-7 ("8 at most"). L3 ways 1-6 under them. L4 winners: "3 to 8" gives 6, then 5, 4, 3, 2, 1. L5 products 6, 10, 12, 12, 10, 6, "= 56". L6 `56/512`, ÷ 8. L7 7/64.
- recap: L1 "each sum → winning third rolls". L2 "multiply inside a case, add the cases". L3 `<SignOff text="Beat the team!">`.
## Thumb
Hook "Two Team Up" (Two in red). Two purple dice (2 and 3) with "+", one green die with "?". No table, no fraction.

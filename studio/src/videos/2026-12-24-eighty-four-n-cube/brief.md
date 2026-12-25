# Build brief: 2026-12-24-eighty-four-n-cube
Question `amc_practice_amc8_number_theory_template:c1-275` (AMC 8, Level 4), NEAR (nearest by topic: `2026-12-14-cube-from-divisors (divisor product times n a cube)`). Answer **18 (choice D, index 3)**. Variant answer **9**.

Contract: `narration.json` + `verify.py`. Line numbers are 1-based per scene. Shown = said: each new number appears with its line.
try1 / try2: standard pause card, `<Countdown seconds={5}>`, question (try1: with choices) still visible. Never write "mod" on screen.
Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d. New scenes; the nearest video is only the same topic.

Prompt (verbatim): "Let \(n\) be the smallest positive integer such that \(84n\) is a perfect cube. How many positive divisors does \(n\) have?"
Choices A–E: 6, 9, 12, 18, 27

## Figure
None. Running visual "prime trays": one tray per prime (2, 3, 7) with three slots; 84's own primes are solid blocks, the blocks n adds are violet.

## Scenes
- intro: "84" card beside a cube outline with one corner missing. question: prompt card, choices on L5.
- asked: L1 2×2×2 blocks, `8 = 2 \times 2 \times 2`. L2 checklist "1. find n", "2. count its divisors".
- sol1-find: L1 `84 = 2^{2} \times 3 \times 7`. L2 `(p^{a})^{3} = p^{3a}`, chip "exponent = multiple of 3". L3 the 2 tray (2 of 3 filled) gets one violet 2. L4 the 3 and 7 trays get two violet blocks each.
  L5 trays full ✓. L6 violet blocks fly down: `n = 2 \times 3^{2} \times 7^{2}`, new row `n = 882`.
- sol1-count: L2 row "2s: 0 or 1" (2 choices); L3 "3s: 0, 1, 2" and "7s: 0, 1, 2" (3 each); L4 `2 \times 3 \times 3 = ?`; L5 "18 divisors", choice D ✓.
- sol2: L1 `84n = \square^{3}`. L2 the box needs 2, 3, 7. L3 `2 \times 3 \times 7 = 42`, `84n = 42^{3}`. L4 `84 = 2 \times 42`, `n = 42^{2} \div 2`, `n = 882` (three rows).
  L5 row 1 3 7 9 21 49 63 147 441. L6 below it the doubles 2 6 14 18 42 98 126 294 882, chip "just one 2 in n". L7 `9 + 9 = 18`. L8 tip card.
- traps (trays of n): A no 3s: 98, 6 divisors. B no 2: 441, 9 divisors. C one 7: 126, 12 divisors. E two 2s: the 2 tray overflows to four blocks ✗, `3 \times 3 \times 3 = 27`.
- variant card: 120n a perfect cube, divisors of n? variant-answer: L1 `120 = 2^{3} \times 3 \times 5`, 2 tray full ✓; L2 `n = 3^{2} \times 5^{2}`, `n = 225`; L3 `3 \times 3 = ?`; L4 "9 divisors"; L5 `120 \times 225 = 27000`, `27000 = 30^{3}`.
- recap: full trays; "exponent + 1, then multiply". SignOff text "See you next time!".

## Not before
Any factorisation of 84 before sol1-find L1; 882 before L6; 18 before sol1-count L5 (choices row excepted). Variant: 225 before answer L2, 9 before L4.

## Thumb
Hook "Finish the Cube". "84 × ?" beside a cube outline with a missing violet corner. No primes, no 882.

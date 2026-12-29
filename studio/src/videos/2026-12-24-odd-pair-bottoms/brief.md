# Build brief: 2026-12-24-odd-pair-bottoms
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-030`, Level 4. Answer **10/21, choice B (index 1)**. Variant answer **5/39**.
Prompt (verbatim): What is \(\frac{1}{1 \times 3} + \frac{1}{3 \times 5} + \frac{1}{5 \times 7} + \cdots + \frac{1}{19 \times 21}\)?
Choices: A 1/21, B 10/21, C 1/2, D 19/21, E 20/21.
Relation NEAR; nearest for looks: `2026-11-18-triple-product-fractions` (its cancel ladder "Figure L" fits sol2 with new rows).
Line numbers are 1-based per scene. No figure in the bank, nothing to scale before the pause.

## Rules
- Not on screen: 10/21 marked right, or "top = count" before sol1 L10 / L6. No halves, splits or strikes before sol2 L2. 5/39 (variant)
  only at variant-answer L4. 20/21 worked out only from sol2 L9.
- `\dfrac`, digits >= 48 px. Every `=` true. Blue = plus piece, amber = minus piece, green = survivor / correct, violet = the half, red = trap.
- Numbers named in a line are on screen in that line.

## Scenes
**intro** The sum row, big and centered; the odd numbers in the bottoms glow one after the other.
**question** Card with the sum + dimmed choices from L1. L2 highlight terms 1-3. L3 last term. L4 A, B, C. L5 D, E.
**asked** L1 violet rings on first numbers 1, 3, 5, …, 19. L2 number strip 1-20, the ten odd cells light up, chip "10 fractions".
**try1** PauseCard with sum + choices, Countdown 5.
**sol1** Table with columns: fraction | added so far. One row per term.
- L2 row 1/(1×3) = 1/3, total 1/3. L3 row 1/15; side work 1/3 = 5/15, 5/15 + 1/15 = 6/15 = 2/5.
- L4 row 1/35; 2/5 = 14/35, 14/35 + 1/35 = 15/35 = 3/7. L5 totals column enlarges: 1/3, 2/5, 3/7.
- L6 tops 1, 2, 3 get "how many" tag; bottoms 3, 5, 7 link to the last odd number of each row.
- L7 row 1/63; 3/7 = 27/63, 27/63 + 1/63 = 28/63. L8 ÷7 top and bottom = 4/9, green tick.
- L9 rows collapse to "10 fractions, last number 21", empty fraction frame. L10 reveal 10/21 + badge B (strong beat, chime).
**sol2**
- L1 card "Pattern… but why?". L2 1/3 − 1/5 = 5/15 − 3/15 = 2/15. L3 1/15 = half of 2/15 (bar of 2 cells, one lit).
- L4 rings on 3 and 5, bracket "2 apart"; first and last pair (1, 3), (19, 21) flash the same bracket.
- L5 rule card: 1/(3×5) = 1/2 (1/3 − 1/5). L6 ladder rows: 1 − 1/3, 1/3 − 1/5, 1/5 − 1/7, ⋮, 1/19 − 1/21, one big violet 1/2 in front.
- L7 matching pairs strike together, pair by pair. L8 the ends 1 and −1/21 turn green.
- L9 1 − 1/21 = 20/21, then 1/2 × 20/21 = 10/21. L10 chip "when to use it".
**traps** One red card per choice.
- L1 E 20/21: the ladder result with the violet 1/2 slot empty. L2 C 1/2: 1/2 × 1, the 1/21 crossed out.
- L3-4 D 19/21: arrows from 19 and 21 of the last bottom; bar with a mark at 1/2, 19/21 beyond it. L5 A 1/21 vs 1/3 bars.
**variant** L1 1/(3×5) + 1/(5×7) appears, L2 + ⋯ + 1/(11×13) = ?. **try2** same card, Countdown 5.
**variant-answer** L1 "2 apart, take half". L2 ladder ends 1/3 and −1/13 green. L3 1/3 = 13/39, 1/13 = 3/39, 13/39 − 3/39 = 10/39. L4 reveal 5/39, chime.
**recap** L1 rule card. L2 checklist: "which ends?", "take half?". L3 SignOff "See you next time!".

## Traps in one line each
E forgot the half; C dropped 1/21; D copied 19 and 21 (also above 1/2); A only the end piece, below the first fraction.

## Thumb
Hook "Find the Secret" with the sum row and a big "?". No split pieces, no 20/21, no 10/21, no choices.

## As built
- sol1: table fraction | added so far (4 rows), work panel on the right replaced per line (products, equivalent fractions, sums); L6 callout 3/7 with "how many fractions" / "last odd number" and arrows from each row's last number; L9-10 empty fraction frame, then 10 / 21 + "choice B ✓".
- sol2: ladder shows 1 − 1/3, 1/3 − 1/5, 1/5 − 1/7, ⋮, 1/19 − 1/21 (the ⋮ row hides the pairs that cancel in the middle); rule card for 1/(3×5) with "first number" / "second number" pills.
- traps: D shows arrows from 19 and 21 into the card; A bars are to scale (note on screen). variant-answer ladder: 1/3 − 1/5, 1/5 − 1/7, ⋮, 1/11 − 1/13.
- recap rule card uses a, b with the note "when b = a + 2". Thumb: "Find the Secret", the sum and a violet "?".
- after review: ladder has "take half of every row" under the 1/2 and a note that the partners of 1/7 and 1/19 are in the ⋮ rows; sol1 work panel ends "= 2/5" / "= 3/7"; variant has a pill "a later start".

# Build brief: 2026-12-24-squares-under-odd-tops
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-094`, Level 4. Answer **99/100, choice D (index 3)**. Variant answer **2/9**.
Prompt (verbatim): What is \(\frac{3}{1^2\times 2^2}+\frac{5}{2^2\times 3^2}+\frac{7}{3^2\times 4^2}+\cdots+\frac{19}{9^2\times 10^2}\)?
Choices: A 3/4, B 81/100, C 9/10, D 99/100, E 101/100.
Relation NEAR; nearest for looks: `2026-11-18-triple-product-fractions` (cancel ladder fits sol2, but there is NO number in front here).
Line numbers are 1-based per scene. No figure in the bank, nothing to scale before the pause.

## Rules
- Not on screen: 99/100 marked right before sol1 L10; "one piece away from 1" before sol1 L7; the gap idea (4 − 1, 9 − 4) before sol2 L2;
  2/9 or 8/36 before variant-answer L4 / L3.
- `\dfrac`, digits >= 48 px, every `=` true. Tops violet, squares green, plus pieces blue, minus pieces amber, traps red.
- Numbers named in a line are on screen in that line.

## Scenes
**intro** The sum row; tops 3, 5, 7, 19 glow violet, then the squares below glow green.
**question** Card with the sum + dimmed choices from L1. L2 terms 1-2. L3 term 3 and the last term. L4 A, B, C. L5 D, E.
**asked** L1 rings on the base pairs (1, 2), (2, 3). L2 first neighbors 1 … 9 count up, chip "9 fractions"; tops 3, 5, 7, …, 19 light up.
**try1** PauseCard with sum + choices, Countdown 5.
**sol1** Table: fraction | total so far.
- L1 empty table. L2 3/(1×4) = 3/4. L3 5/(4×9) = 5/36. L4 27/36 + 5/36 = 32/36 = 8/9.
- L5 7/(9×16) = 7/144. L6 128/144 + 7/144 = 135/144 = 15/16.
- L7 three bars of length 3/4, 8/9, 15/16 with the missing piece of 1 dashed. L8 bottoms 4, 9, 16 link to 2², 3², 4².
- L9 row "9 fractions, last square 10² = 100", empty fraction frame. L10 reveal 99/100 + badge D (strong beat, chime).
**sol2**
- L1 "why?" card. L2 4 − 1 = 3, 9 − 4 = 5, 16 − 9 = 7 over the first three terms (grid squares 1, 4, 9, 16 growing by an L of 3, 5, 7 tiles).
- L3 the gap arrow drops from the two squares of a bottom to its top. L4 5/36 = 9/36 − 4/36 = 1/4 − 1/9.
- L5 19/(81×100) = 1/81 − 1/100 with 100 − 81 = 19. L6 ladder: 1 − 1/4, 1/4 − 1/9, 1/9 − 1/16, ⋮, 1/81 − 1/100.
- L7 pairs strike together one by one; ends 1 and −1/100 turn green. L8 1 − 1/100 = 99/100, tick. L9 chip "top = gap below".
**traps** One red card per choice.
- L1 C: 1 − 1/10, the missing square on 10 blinks. L2 E: 1 + 1/100 with the plus in red. L3 A: only the first tile lit, 8 grey ones.
- L4 B: 9² = 81 and 10² = 100 copied from the last bottom. L5 bars: 81/100 (gap 19/100) and, longer, 8/9 (gap 1/9).
**variant** L1 5/(2²×3²) + 7/(3²×4²), L2 + 9/(4²×5²) + 11/(5²×6²) = ?. **try2** same card, Countdown 5.
**variant-answer** L1 ladder 1/4 − 1/9 … struck, 1/4 green. L2 6² = 36, −1/36 green. L3 9/36 − 1/36 = 8/36. L4 reveal 2/9, chime.
**recap** L1 term 5/(4×9) with the gap arrow. L2 mini ladder with only the ends left. L3 SignOff "Keep spotting squares!".

## Traps in one line each
C forgot to square the 10; E added the last piece; A stopped after one fraction; B copied the last two squares (already passed after two terms).

## Thumb
Hook "Scary or Sneaky?" with 3/(1²×2²) + 5/(2²×3²) + ⋯ and a big "?". No split, no bars, no 99/100, no choices.

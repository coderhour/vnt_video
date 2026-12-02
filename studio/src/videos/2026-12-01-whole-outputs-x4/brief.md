# Builder brief: 2026-12-01-whole-outputs-x4

Question `amc_practice_amc10_mock_test_template:c2-063`. Answer **B = 1/24**. Variant answer **1/6**.
60 narration lines. Hook pattern: real-world setup (Leo's scoreboard). Sign-off: "Happy solving!".
`verify.py` asserts everything below (difference tables, spike denominators, trap values, intro curve range).
Choices (show as KaTeX `\dfrac`): A 1/48, B 1/24, C 1/12, D 1/6, E 1/4.

## Shared figure: the scoreboard graph (intro, question, asked)
Maths plane, y up. x from 0 to 4 (ticks 0..4), y from 0 to 5 (ticks 0..5).
Five dots at (0,1) (1,3) (2,2) (3,4) (4,3) = the unique quartic through them (its x⁴ coefficient is −1/2; never show it).
Curve: sample it with Lagrange interpolation through those five points on [0,4]; it stays between y = 1.0 and 4.72 (checked), so it fits the box.
Next to each dot a small "scoreboard" digit tile showing the integer (1, 3, 2, 4, 3). Label the curve `P(x)`.

## Scenes
- **intro** (chapter "The question"): graph on screen from frame 0. L0: dots pop in left to right with their scoreboard tiles (seconds 0..4). L1: the curve draws through them; a pill "x⁴ coefficient = ?" appears.
- **question**: full question card by ~8 s (graph shrinks left or top). L1–L3 read the prompt; L4–L5 the choice row A–E (KaTeX `\dfrac`, ≥ 48 px).
- **asked**: L0 highlight the five integer tiles (green). L1 a card: "coefficients: fractions allowed" (e.g. show `\tfrac{x(x-1)}{2}` is NOT required here; just the words). L2 highlight "smallest positive" and "x⁴ coefficient" in the prompt.
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-table** (chapter "Solution 1: a difference table"): build the triangle row by row, one row per line:
  row0 `0 1 16 81 256` (L1), row1 `1 15 65 175` (L2), row2 `14 50 110` (L3), row3 `36 60` then row4 `24` (L4).
  Each new entry sits between and below its two parents; draw small "−" connectors. L5: `24 = 4 × 3 × 2 × 1 = 4!` and circle the 24.
- **sol1-lower**: second smaller triangle for x³: `0 1 8 27 64` / `1 7 19 37` / `6 12 18` / `6 6` / `0`. L1 highlight `6 6` and the `0` in red-grey. L2 a strip: `x⁴ → 24`, `x³ → 0`, `x² → 0`, `x → 0`, `1 → 0` (row four).
- **sol1-bound**: L0 `P(x) = c\,x^4 + (\text{lower terms})`. L1 `last row = 24c + 0`. L2 the P triangle sketched with integer tiles on top and "whole − whole = whole" arrows down. L3 `24c ≥ 1`. L4 `c ≥ \dfrac{1}{24}` boxed.
- **sol1-reach**: L1 triangle for `0 0 0 0 1` → `0 0 0 1` → `0 0 1` → `0 1` → `1`. L2 `\dfrac{x(x-1)(x-2)(x-3)}{24}`. L3 table of values x = 0..4 → 0,0,0,0,1, with `4·3·2·1/24 = 1` at x = 4. L4 reveal: answer B highlighted, chime at END of the line.
- **sol2-spikes** (chapter "Solution 2: building blocks"): five mini-plots side by side (one per point 0..4), each a spike polynomial: zero at four dots, height 1 at its own dot. L2–L4 focus spike at 2: `x(x-1)(x-3)(x-4)` then `2·1·(−1)·(−2) = 4` then `÷ 4`, top coefficient `\dfrac14`. L5 label under each mini-plot: `\dfrac{1}{24}, -\dfrac16, \dfrac14, -\dfrac16, \dfrac{1}{24}` (denominators are 24, −6, 4, −6, 24).
- **sol2-combine**: L0 `P = P(0)\,S_0 + P(1)\,S_1 + \dots + P(4)\,S_4`. L1 tick marks at the five points. L2 "difference: degree ≤ 4, five zeros → zero". L3 `\dfrac{P(0)}{24} - \dfrac{P(1)}{6} + \dfrac{P(2)}{4} - \dfrac{P(3)}{6} + \dfrac{P(4)}{24}`. L4 `\dfrac{P(0) - 4P(1) + 6P(2) - 4P(3) + P(4)}{24}`. L5 `≥ \dfrac{1}{24}`. L6 highlight coefficients 1, 4, 6, 4, 1 and flash the matching bottom-row formula (the fourth row of any table is `P0 − 4P1 + 6P2 − 4P3 + P4`). Keep each KaTeX row ending before x ≈ 1880 (split the L3 row in two if needed).
- **traps** (chapter "Common traps"): four red trap cards, one per line:
  C: `\dfrac{1}{4×3} = \dfrac{1}{12}` (stopped at 4 × 3, not 4! = 24).
  E: `\dfrac{1}{4}` (divided by the degree 4).
  D: `\dfrac{1}{3!} = \dfrac16` (cubic rule).
  A: `24 × \dfrac{1}{48} = \dfrac12` ✗ not whole.
  L4 (last): card "whole outputs ≠ whole coefficients" with example `\dfrac{x(x-1)}{2}` → 0, 0, 1, 3, 6 at x = 0..4 (optional small row).
- **variant-q** (chapter "Your turn: a variant"): "degree ≤ 3, integers at x = 0, 1, 2, 3; smallest positive x³ coefficient?"
- **try2**: pause card, 5 s.
- **variant-a**: L0 triangle `0 1 8 27` / `1 7 19` / `6 12` / `6` with `6 = 3!`. L1 `6c ≥ 1 ⇒ c ≥ \dfrac16`. L2 `\dfrac{x(x-1)(x-2)}{6}` and answer 1/6 (chime at end).
- **recap** (chapter "Recap"): L1 `last row = (top coefficient) × (degree)!`. L2 "whole outputs → whole last row". L3 `<SignOff text="Happy solving!" />`.

## Thumb
Chip "AMC 10 Practice". Hook (red, 96 px): **"Think It's 1/4?"** (trap E; shares no word with the title).
Figure: the x⁴ difference triangle (0 1 16 81 256 / 1 15 65 175 / 14 50 110 / 36 60) with a big "?" in place of the bottom 24. No answer, no 24, no choices.

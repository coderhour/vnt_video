# Build brief: 2026-12-28-two-equations-product-of-x

Question `amc_practice_amc10_mock_test_template:c1-496` (level 4). Answer **E = 132** (index 4). Variant answer **3**.
Parent: `2026-12-24-two-parabolas-four-products` (constant 4, sum of the four products xy). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "The system \(x = y^2 - 12\) and \(y = x^2 - 12\) has four real solutions \((x, y)\). What is the product of their four \(x\)-values?"
Choices: A \(-132\), B \(-12\), C \(-11\), D \(12\), E \(132\).

## What differs from the parent
- 12 replaces 4; the goal is the product of the x values, NOT a sum of xy. No signed rectangles, no xy labels, no satellite dishes.
- sol1-subtract and sol1-split are the parent's scenes with 12 for 4. sol1-online, sol1-why, sol1-offline, solution 2, traps and variant are new.
- The points on y = x are whole numbers here: (4, 4) and (-3, -3). Choice letters all differ.

## Shared figure (draw from formulas, y up, equal scale on both axes)
- Window x, y from -13 to 6; 38 px per unit = 722 px square. Left half = figure, right half = equations. Clip curves to the window. Label the axes.
- U (purple): y = x^2 - 12, vertex (0, -12), crosses the x-axis at ±√12 ≈ ±3.46. C (green, sideways): x = y^2 - 12, vertex (-12, 0),
  crosses the y-axis at ±3.46. Draw C by stepping y. Axis crossings are not solutions: no dots there.
- Points, computed in code: P (4, 4), Q (-3, -3) on line M: y = x. R ((-1+3√5)/2, (-1-3√5)/2) ≈ (2.85, -3.85) and T = R swapped ≈ (-3.85, 2.85)
  on line N: x + y = -1. One point in each quadrant. M and N cross at (-0.5, -0.5): not a solution, no dot.
- The four points sit in the middle of the window, about 6 to 10 units apart; for point close-ups zoom to -6..6 (the two vertices leave the frame).
- "x-value" of a point = a dashed drop line to the x-axis with a tick there.

## Not on screen too early
- Coordinates: 4 and -3 only from sol1-online L3. R and T stay "messy" bare dots until sol1-offline L3 (exact surds may show there, small, with ≈ 2.85, -3.85).
- Lines M and N only from sol1-split L1.
- -12 as a product only from sol1-online L3; -11 as a product only from sol1-offline L3; 132 and any mark on E only from sol1-offline L5
  (L4 shows `(-12)(-11) = ?`). In the choice row all five look alike until then.
- Variant: no figure lines, products or 3 as a result before variant-answer (3 as the constant in the equations is fine). No choice row.

## Scenes
- **intro**: both curves and axes at frame 0, thick, no equations. L0 the four dots pop in; R and T get a small "messy" squiggle tag (it is true, no value shown).
  L1 four drop lines to the x-axis, `▢ × ▢ × ▢ × ▢ = a whole number`.
- **question**: full question card up at once, equations in Tex. L0 tint each equation in its curve's colour. L1 underline "product" and "x-values". L2-L3 choices as read.
- **asked**: L0 figure only. L1 one dot pulses, both equations light up, tag `(x, y)`. L2 y part of the tag fades, `x · x · x · x = ?` with four empty slots coloured by dot.
- **try1**: Countdown; question, figure and choices stay.
- **sol1-subtract**: L0 the letters trade places in the first equation and it becomes the second. L1 stack `y = x² - 12` over `x = y² - 12`, strike both -12.
  L2 `y - x = x² - y²`. L3 `y - x = (x - y)(x + y)`. L4 `0 = (x - y)(x + y) + (x - y)`, both (x - y) lit, side note `-(y - x) = +(x - y)`. L5 `(x - y)(x + y + 1) = 0`, boxed.
- **sol1-split**: L0 the box splits: `x - y = 0` | `x + y + 1 = 0`. L1 draw M with card `y = x`, then N with card `x + y = -1`. L2 P, Q take M's colour, R, T take N's.
- **sol1-online**: dim N, R, T. L0 `x = x² - 12`. L1 `x² - x - 12 = 0`. L2 `(x - 4)(x + 3) = 0`, side note `-4 × 3 = -12, -4 + 3 = -1`.
  L3 drop lines from P, Q; `x = 4 or -3`; `4 × (-3) = -12`; keep a chip `y = x: -12`. L4 circle the -12 in L1's row and join it to the chip.
- **sol1-why**: L0 `r, s = the roots` (`x² - x - 12 = 0`, r = 4, s = -3 beside it). L1 `(x - r)(x - s) = 0`. L2 expand: `x² - (r + s)x + rs`, with
  `(-r)(-s) = rs` lit. Small note "works when x² has no number in front".
- **sol1-offline**: dim M, P, Q. L0 `y = -1 - x`. L1 `-1 - x = x² - 12`. L2 `x² + x - 11 = 0`. L3 the roots `(-1 ± 3√5)/2` small and grey, -11 circled, chip `x + y = -1: -11`.
  L4 chips meet: `(-12) × (-11) = ?`. L5 `= 132`, tick E.
- **sol2-substitute**: L0 y in `x = y² - 12` lifts out, `(x² - 12)` drops in. L1 `x = (x² - 12)² - 12`. L2 `(x² - 12)² = x⁴ - 24x² + 144` (side note `2 × 12 = 24, 12 × 12 = 144`).
  L3 `x = x⁴ - 24x² + 144 - 12`, then `x⁴ - 24x² - x + 132 = 0` with 132 lit.
- **sol2-constant**: L0 four ticks on the x-axis at the four x values, tagged r, s, t, u. L1 `(x - r)(x - s)(x - t)(x - u) = 0`.
  L2 `(-r)(-s)(-t)(-u) = rstu`, minus signs pair off. L3 `rstu = 132`, chime; pill "only the product? read the last number".
- **traps-half**: L0 card B `4 × (-3) = -12`, only P, Q lit. L1 card C `x² + x - 11 -> -11`, only R, T lit.
- **traps-sign**: L0 card D `4 × 3 = 12` in red. L1 card A `(-12) × 11 = -132` in red. L2 drop lines: P right of 0, Q left; R right, T left; `(+)(-) = (-)` twice.
- **variant**: curves y = x² + x - 3 (vertex (-0.5, -3.25)) and its mirror x = y² + y - 3, window -4 to 3, equal scale. L1 four unlabelled dots:
  (√3, √3), (-√3, -√3), (-1+√2, -1-√2) ≈ (0.41, -2.41) and its swap. **try2**: Countdown; question and figure stay.
- **variant-answer**: L0 `y - x = x² - y² + x - y`, then `(x - y)(x + y + 2) = 0`. L1 `x = x² + x - 3`, strike x on both sides, `x² - 3 = 0`, product -3.
  L2 `y = -2 - x`. L3 `-2 - x = x² + x - 3`, `x² + 2x - 1 = 0`, product -1. L4 `(-3) × (-1) = 3`, chime.
- **recap**: L0 swap arrows between the two equations, "subtract -> factor". L1 both lines, four dots, "last number = product of the roots". L2 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A -132: one of the two products lost its minus · B -12: only the y = x pair · C -11: only the other pair · D 12: the y = x pair, minus lost.

## Thumb
Chip "AMC 10 Practice", hook **"Multiply Every x"** ("Every x" red). Figure: both curves, thick, four large dots, light axes. No lines, coordinates, numbers or choices.
Title + hook pairs considered: "4 Solutions, 1 Product: Can You Find It?" + "Multiply Every x" (chosen: the title is the puzzle, the thumb the task);
"Two Equations, Four Messy Answers" + "Lost a minus?"; "Swap x and y: Nothing Changes?" + "Four dots";
"Can You Skip the Messy Roots?" + "Multiply Every x"; "x and y Trade Places. What Now?" + "Four crossings".

## As built
The question scene shows the choice row from the end of L0 (all five alike) and pulses each chip as it is read. Choices are one 48 px row. sol1-online has no `-4 x 3 = -12` side note (it would show -12 early): only `-4 + 3 = -1`. L4 boxes the -12 in red and tags the chip `the same -12 again!`. Rows are positioned for 56-64 px KaTeX; the roots row in sol1-offline is 56 px grey. Thumb: whole window, four dots, hook `Multiply / Every x`.

After review: shorter intro lines, choices up with the card, the y = x^2 - 12 equation shown in sol1-online / sol1-offline, both product chips beside the fraction in sol1-offline, `-4 + 3 = -1` in the x^2 - x - 12 row, the two in-between steps shown in variant-answer L0.

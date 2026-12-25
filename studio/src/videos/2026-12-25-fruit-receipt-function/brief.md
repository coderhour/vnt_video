# Builder brief: 2026-12-25-fruit-receipt-function

Question: `amc_practice_amc10_algebra_template:c6-079` (AMC 10-style, level 4)
Prompt: A function \(f\) satisfies \(f(x)+2f(1-x)=3x^2\) for every real number \(x\). What is the sum of all nonzero real numbers \(x\) with \(f(x)=f\left(\frac1x\right)\)?
Core trick: replace x by 1-x to get a second equation, solve the pair for f, then f(x)=f(1/x) splits into x=1/x or x+1/x=4.

Choices A 0 | B 2 | **C 4** (correct) | D 6 | E 8. Variant (2 − x instead of 1 − x): **8**. `verify.py` asserts every number.
Line refs = `scene[i]`, 0-based. Hook pattern: **real-world setup** (a fruit receipt with two unknown prices).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.
Related, not a duplicate: `2026-12-22-function-loop-of-three` (a three-step substitution loop, no f(1/x)).

Title + thumb pairs considered:
1. **"f(x) = f(1/x): Two Solutions Hide | AMC 10 Functions" + "Think it's 0?"** (chosen)
2. "One Rule, Two Mystery Values | AMC 10 Functions" + "Find f First"
3. "Apples, Bananas and f(x) | AMC 10 Algebra" + "One receipt?"
4. "f(x) + 2f(1 − x) = 3x²: Find f | AMC 10 Functions" + "Swap It!" (gives the method away)
5. "x and 1/x, Same Height | AMC 10 Algebra" + "Only ±1?"
Chosen over #2: it shows the actual puzzle and names the trap (two solutions beyond the ones you see first). "Functional equation" is in the first 3 lines of text in the description.

## Global rules
- Never show 4 as a total, or highlight C, before `sol1-answer[1]`. "x + 1/x = 4" may appear from `sol1-factor[1]` on (inside the factor "x + 1/x − 4").
- Never show the formula x² − 4x + 2 or any parabola before `find-f[2]`. In the intro/question/asked, f is a closed box labelled "f" with "?".
- Never show 2 ± √3 before `sol1-cases[4]`. Never show 8, x² − 8x + 8 or 4 ± √15 before their lines in `variant-sol` (choice row E 8 excepted).
- Never show the apple's price ($1) before `find-receipt[4]`; never show the banana's price ($2): the voice doesn't say it.
- Colour code throughout: f(x) = green `#0cc281` (apple), f(1 − x) = purple `#7b61ff` (banana). When the values swap, the COLOURS stay with the value and the positions trade.
- Traps `#ef4343`, correct answer `#21c45d`. KaTeX ≥ 48 px, `\dfrac` for 1/x and 1/x². Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figures
**Receipts**: two white paper cards 620 × 300 with simple SVG apples and bananas. Receipt 1 (left, x 270–890): 🍎-shape ×1, banana-shape ×2, "$5". Receipt 2 (right, x 1030–1650): apple ×2, banana ×1, "$4". Draw SVG shapes, no emoji.
**Parabola** (sol2, sol2-check, traps, recap), y = x² − 4x + 2 = (x − 2)² − 2, same formula as verify.py: X(x) = 420 + 130x, Y(y) = 620 − 60y, draw x from −1.2 to 5.2 (X 264–1096, top Y ≈ 126); clip at Y = 120. x-axis Y = 620, y-axis X = 420, ticks at −1…5. Vertex (2, −2) = (680, 740). Mirror line x = 2 dashed, X = 680. Text panel on the right, X 1180–1860.
Points: (1, −1) = (550, 680); (−1, 7) = (290, 200); (2 − √3, 1) ≈ (455, 560); (2 + √3, 1) ≈ (905, 560). These last two sit at the SAME height 1, both 225 px from the mirror line.
Different scales per axis are fine: the mirror symmetry is horizontal only.

## Scenes
- **intro**: receipt 1 from frame 0, centred. [0] apple, two bananas, "$5" pop on their words. [1] "?" on the apple; on "This function" the receipt slides left and `f(x) + 2f(1-x) = 3x^2` lines up under it (apple over f(x), two bananas over 2f(1−x), $5 over 3x²).
- **question**: full card with prompt and A–E from the first frame. [0] name line, no wordmark. [1] sweep the rule. [2] sweep `f(x) = f(1/x)` and "nonzero real". [3] sweep "sum".
- **asked**: [0] closed box "f = ?" with the rule under it. [1] two job chips: "1. Find f", "2. Solve f(x) = f(1/x)"; under chip 2, arrows x → f and 1/x → f into one shared height bar "same value".
- **try1**: pause card, question still visible.
- **find-receipt**: [0] receipt 1, "?" on both fruit. [1] receipt 2 slides in. [2] receipt 2 becomes 4 apples, 2 bananas, $8 ("×2" tag). [3] stack them, subtract: the 2 bananas are struck in both, row "3 apples = $8 − $5 = $3". [4] "1 apple = $1"; then the fruit fades to `f`.
- **find-try3**: [0] `x = 3`, `1 - 3 = -2`. [1] `f(3) + 2f(-2) = 3·3² = 27`. [2] `x = -2`, `1 - (-2) = 3`; two curved arrows 3 ↔ −2. [3] `f(-2) + 2f(3) = 3·(-2)² = 12` under the first row, matching colours.
- **find-swap**: rule on top as (1). [0] each x lights up and turns into (1 − x). [1] `1 - (1 - x) = x`; row (2) builds: `f(1-x) + 2f(x)`. [2] `= 3(1-x)^2` completes row (2).
- **find-f**: rows (1) and (2) stay at the top. [0] `2 × (2): 4f(x) + 2f(1-x) = 6(1-x)^2`, small receipt icon; strike the matching 2f(1−x) in (1) and in this row. [1] `3f(x) = 6(1-x)^2 - 3x^2`. [2] three quick rows `f(x) = 2(1-x)^2 - x^2`, `= 2(1 - 2x + x^2) - x^2`, `= 2 - 4x + 2x^2 - x^2` on "multiply out", then boxed `f(x) = x^2 - 4x + 2`; side check with the warm-up: `f(3) = 9 - 12 + 2 = -1`, `f(-2) = 14`, `-1 + 28 = 27 ✓` (small, on screen only, late in the hold).
- **sol1-setup**: [0] `x^2 - 4x + 2 = \dfrac1{x^2} - \dfrac4x + 2`. [1] strike both +2, then `(x^2 - \dfrac1{x^2}) - 4(x - \dfrac1x) = 0`; show the in-between row `x^2 - 4x - \dfrac1{x^2} + \dfrac4x = 0` first.
- **sol1-factor**: [0] `(x - \dfrac1x)(x + \dfrac1x) - 4(x - \dfrac1x) = 0`. [1] ring both `(x - 1/x)`, then `(x - \dfrac1x)(x + \dfrac1x - 4) = 0`. [2] arrows from each factor to "= 0".
- **sol1-cases**: two columns. [0] left: `x = 1/x`, `x² = 1`, `x = 1` or `x = -1`. [1] right: `x + 1/x = 4`. [2] `x² + 1 = 4x`, `x² - 4x + 1 = 0`. [3] `x² - 4x + 4 = 3`, `(x-2)² = 3`. [4] `x - 2 = ±√3`, then chips `2 + √3`, `2 - √3`, tag "real, not 0 ✓".
- **sol1-answer**: four chips in a row `1 + (-1) + (2+√3) + (2-√3)`. [0] strike the 1 and −1 pair, then the √3 pair. [1] `2 + 2 = 4`, badge C, chime at the end of the line.
- **sol2**: parabola draws. [0] panel `x² - 4x + 4 - 2 = (x-2)² - 2`. [1] dashed mirror line, label "x = 2". [2] one single dot on the curve, pill "same number"; then two dots on one level line, pill "mirror partners". [3] that horizontal level line slides down with two dots staying on the curve at equal distance from the mirror (start at height 7, stop at height −1, i.e. inputs 1 and 3; don't linger at height 1); panel `average = 2 → sum = 4`. [4] first half: dots at x = 1 and x = −1, labels `1/1 = 1`, `1/(-1) = -1`; these two dots are at DIFFERENT heights, so no level line joins them. On "add to four": panel `x + \dfrac1x = 4`, dots unlabelled at height 1.
- **sol2-check**: [0] label those dots `2 - √3`, `2 + √3`. [1] `sum: 4`; `(2+√3)(2-√3) = 4 - 3 = 1`, so `2 - √3 = \dfrac1{2+√3}`. [2] `(1 - 1) + 4 = 4`, then the pill "Mirror: faster once f is a parabola".
- **traps** (one card at a time, small parabola left): [0] A: `1 + (-1) = 0`, the two missed dots pulse red. [1] B: mirror line pulses, `4 ÷ 2 = 2` "average, not sum". [2] D: `1 + 1 + 4 = 6`, the lost minus sign in red. [3] E: `4 + 4 = 8`; two arrows `2+√3 → 1/x → 2-√3` and back, "one pair".
- **variant**: card `f(x) + 2f(2 - x) = 3x²` for every real x; "Sum of all nonzero real x with f(x) = f(1/x)?" [0] flash the 2 in 2 − x. [1] sweep the goal.
- **try2**: pause card, variant card visible.
- **variant-sol**: [0] `2 - (2 - x) = x`; `f(2-x) + 2f(x) = 3(2-x)²`; then `3f(x) = 6(2-x)² - 3x²`, `f(x) = 2(2-x)² - x²`. [1] `= 2(4 - 4x + x²) - x² = x² - 8x + 8 = (x-4)² - 8`, "mirror: x = 4". [2] `x = ±1` or `x + 1/x = 4 + 4 = 8`. [3] `x² - 8x + 1 = 0`, `(x-4)² = 15`, `x = 4 ± √15`. [4] `(1 - 1) + 8 = 8`, answer badge, chime at the end of the line.
- **recap**: [0] the two equations, the f values swapping places. [1] parabola with mirror, one level line and its two partner dots. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Think it's **0**?" (96 px, "0" in red; it is a wrong choice). Figure on the right, big: `f(x) = f(1/x)` in KaTeX above a bold green parabola with two purple dots at the same height, labelled `x` and `1/x`. No mirror line, axis numbers, sum, 4 or choice row.

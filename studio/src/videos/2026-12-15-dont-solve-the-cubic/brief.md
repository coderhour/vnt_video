# Builder brief: 2026-12-15-dont-solve-the-cubic

Question `amc_practice_amc10_mock_test_template:c3-006` (AMC 10, level 5): r, s, t = the three real roots of
x³ − 6x² + 8x − 2 = 0; find Σ 1/(r² − 5r + 3)².
Choices A 8, **B 11** (correct_index 1), C 19, D 20, E 35. Variant: same bottom, cubic x³ − 7x² + 13x − 5 → **7**.
`verify.py` asserts every number below (roots ≈ 0.3249, 1.4608, 4.2143; terms ≈ 0.4558, 0.2123, 10.3319; variant roots ≈ 0.5188, 2.3111, 4.1701).
App-first (`"mp4": "pending"`): build scenes and stills, do NOT render video.mp4.

Hook pattern: which is bigger / guess first ("Is the total bigger than twenty, or smaller? Guess now!"), as assigned.
Sign-off: "You have got this!" → `<SignOff text="You have got this!" />` on recap line 2 (index 2).
59 narration lines. Line refs below are `scene[i]`, 0-based.

## Packaging
- Title (49 chars): **Don't Solve This Cubic! | AMC 10 Polynomial Roots**
- Thumb hook: **"Bigger Than 20?"** (no word shared with the title; same promise as the intro hook).
- Pairs considered:
  1. "Don't Solve This Cubic! | AMC 10 Polynomial Roots" / "Bigger Than 20?"  ← chosen
  2. "Three Ugly Roots, One Clean Answer | AMC 10 Polynomials" / "Bigger Than 20?"
  3. "1 Over a Quadratic at Each Root? | AMC 10 Vieta's Formulas" / "Above 20?"
  4. "Flip, Square, Add Three Roots | AMC 10 Algebra" / "Guess the Total!"
  5. "Sum Over the Roots of a Cubic | AMC 10 Vieta" / "Messy Roots?"
  Why #1 beat #2: it names the exact temptation (trying to solve the cubic) as a curiosity command and stays short for the
  phone feed; #2 leans on adjectives ("Ugly", "Clean") and "One Clean Answer" half-promises the result.
- Query test: "AMC 10 Vieta's formulas problem", "sum over roots of a cubic", "polynomial division roots AMC" → title + description line 4.
- Description: `CHAPTERS` is a placeholder line; replace with the chapter list from `tts.py`.

### Thumb (`Thumb`, ThumbFrame, chip "AMC 10 Practice")
- Hook "Bigger Than 20?" at 96 px, "20" in red `#ef4343`.
- Figure (right ~60%): the graph of y = x³ − 6x² + 8x − 2 on x ∈ [−0.2, 4.6], y ∈ [−5.5, 5.5]
  (f(−0.2) = −3.848, local max (0.845, 1.079), local min (3.155, −5.079), f(4.6) = 5.176), x-axis drawn, the curve in purple `#7b61ff`,
  three green dots where it crosses at x ≈ 0.325, 1.461, 4.214 labelled r, s, t (≥ 48 px). Use ~1 unit = 40–45 px vertically so the small
  bump between r and s is visible (it is only 1.08 tall). Below or beside it, big KaTeX:
  `\dfrac{1}{(r^2-5r+3)^2}+\dfrac{1}{(s^2-5s+3)^2}+\dfrac{1}{(t^2-5t+3)^2}` then `= \,?` . Never 11, no choice row.

## Global rules
- Never show 11 (as a result) before `sol1-vieta[7]`; never show 7 (variant result) before `variant-answer[3]`.
- Do not show the term values ≈ 0.46 / 0.21 / 10.33 before `traps[6]` (they answer the hook). The intro must not show any total.
- Never show the numeric roots as decimals except tick labels on the graph (no decimals spoken). r, s, t on the graph are labels only.
- Do not show "x − 1" as the quotient before `sol1-divide[2]` (the division is built live).
- Keep KaTeX rows short; the long cubic rows (x³ − 6x² + 8x − 3) are the widest: check they end before x ≈ 1880 at ≥ 48 px.
- Chime at END of `sol1-vieta[7]` (11), `sol2-vieta[2]` (11 again, softer) and `variant-answer[3]` (7).

## Scenes

**intro** (chapter "The question", 2 lines, figure from frame 0): left: the graph (same as Thumb) with r, s, t dots; right: the sum of three
fractions (KaTeX, as in Thumb) with "= ?". Line 1: a big pill "bigger than 20?" with two buttons "BIGGER" / "SMALLER" (neither highlighted).

**question** (5 lines): full question card by ~8 s: "Let r, s, t be the three real roots of x³ − 6x² + 8x − 2 = 0. What is [the sum]?" and the choice row
A 8 · B 11 · C 19 · D 20 · E 35 (choice row appears on `question[4]`). Line 0 "Hi, I'm Vantee." no special visual. Highlight the cubic on `[2]`,
the first fraction on `[3]` (then ghost highlight on the s and t fractions).

**asked** (2 lines): three lanes r / s / t. `[0]`: each root drops into a box "r² − 5r + 3". `[1]`: three arrows: "flip" (1/□), "square" (□²), then a "+" joining the three lanes into one "total = ?".

**try1** (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-idea** (chapter "Solution 1: divide the cubic", 3 lines): `[0]` the cubic with a red "solve for r? ✗" stamp (no decimals); `[1]` "r³ − 6r² + 8r − 2 = 0" in green; `[2]` a long-division frame: divisor x² − 5x + 3, dividend x³ − 6x² + 8x − 2.

**sol1-divide** (6 lines): build the division as rows on the right panel:
- `[0]` quotient term "x"; row: x·(x² − 5x + 3) = x³ − 5x² + 3x.
- `[1]` compare under the cubic: −6x² vs −5x² → mark the gap "need −x² more" (red/purple Mark on the x² terms).
- `[2]` quotient becomes "x − 1"; row: −1·(x² − 5x + 3) = −x² + 5x − 3.
- `[3]` add the two rows: (x − 1)(x² − 5x + 3) = x³ − 6x² + 8x − 3 (show the sum line under the two rows so the 8x = 3x + 5x is visible).
- `[4]` put it right above the cubic x³ − 6x² + 8x − 2: the first three terms match (green ticks), the constants −3 vs −2 circled.
- `[5]` boxed identity: x³ − 6x² + 8x − 2 = (x − 1)(x² − 5x + 3) + 1. Keep it on screen (top) through sol1-root.

**sol1-root** (4 lines):
- `[0]` substitute r: 0 = (r − 1)(r² − 5r + 3) + 1 (the left side greys to 0).
- `[1]` (r − 1)(r² − 5r + 3) = −1 (the +1 travels across and becomes −1).
- `[2]` divide: 1/(r² − 5r + 3) = −(r − 1) = 1 − r. Small side note: "two numbers multiply to −1 → each is −1 over the other".
- `[3]` square both: 1/(r² − 5r + 3)² = (1 − r)² = (r − 1)² — the aha beat (strong motion, green box). Then the scary fraction in the
  original sum morphs into (r − 1)², and likewise for s and t.

**sol1-vieta** (8 lines):
- `[0]` (r − 1)² + (s − 1)² + (t − 1)².
- `[1]` (r − 1)² = r² − 2r + 1.
- `[2]` total = (r² + s² + t²) − 2(r + s + t) + 3 — colour the three parts (purple / orange / grey) and keep these colours to the end of traps.
- `[3]` Vieta card: x³ − 6x² + 8x − 2 → r + s + t = 6 (the −6 flips sign; arrow from −6 to 6).
- `[4]` rs + st + tr = 8 (arrow from +8).
- `[5]` (r + s + t)² = (r² + s² + t²) + 2(rs + st + tr) → 36 = (sum of squares) + 2·8.
- `[6]` r² + s² + t² = 36 − 16 = 20.
- `[7]` 20 − 2·6 + 3 = 20 − 12 + 3 = **11** → Answer badge "B 11", chime at END of line.

**sol2** (chapter "Solution 2: shift the roots", 7 lines):
- `[0]` the three (r − 1) pieces from sol1 glow, then an arrow "shift by 1".
- `[1]` y = x − 1, x = y + 1. A small number line: roots r, s, t slide left by 1 (r − 1, s − 1, t − 1). Step, don't scale.
- `[2]` expansion rows: (y + 1)³ = y³ + 3y² + 3y + 1; −6(y + 1)² = −6y² − 12y − 6; 8(y + 1) = 8y + 8; −2.
- `[3]` collect by column (y³ | y² | y | const): 3 − 6 = −3; 3 − 12 + 8 = −1; 1 − 6 + 8 − 2 = 1 → y³ − 3y² − y + 1.
- `[4]` (y + 1)² − 5(y + 1) + 3 = y² + 2y + 1 − 5y − 5 + 3 = y² − 3y − 1 (show the middle row).
- `[5]` bracket the first three terms y³ − 3y² − y and write = y(y² − 3y − 1).
- `[6]` y(y² − 3y − 1) + 1 = 0 → 1/(y² − 3y − 1) = −y → each fraction = y².

**sol2-vieta** (4 lines):
- `[0]` new roots: r − 1, s − 1, t − 1.
- `[1]` from y³ − 3y² − y + 1: sum = 3, pair products = −1 (arrows from −3 and −1).
- `[2]` 3² − 2·(−1) = 9 + 2 = **11** (green, softer chime at end).
- `[3]` a "When to pick it" card: "the root keeps appearing as r − (same number) → shift".

**traps** (chapter "Common traps", 7 lines): one red trap card per choice, each with its full sum, against the colour-coded formula
(sum of squares) − 2(sum) + 3:
- `[1]` D 20: "stopped at r² + s² + t² = 20" (the −12 and +3 parts shown missing/greyed).
- `[2]` C 19: "36 − 8 = 28 ✗ (needs 36 − 2·8)"; `[3]` card sum: 28 − 12 + 3 = 19.
- `[4]` A 8: "dropped the + 3": 20 − 12 = 8.
- `[5]` E 35: "+12 instead of −12": 20 + 12 + 3 = 35.
- `[6]` hook payoff: the three terms as bars or chips: ≈ 10.33, ≈ 0.21, ≈ 0.46 (on screen only; voice says "over ten", "under one"), with a
  dashed line at 20; the stacked total stays below it. Do NOT write the stacked total as a decimal; "SMALLER" button lights green.

**variant** (chapter "Your turn: a variant", 2 lines): card: same bottom r² − 5r + 3 (`[0]`), new cubic x³ − 7x² + 13x − 5 = 0 (`[1]`), "Σ 1/(r² − 5r + 3)² = ?".

**try2** (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (4 lines):
- `[0]` (x − 2)(x² − 5x + 3) = x³ − 7x² + 13x − 6, so x³ − 7x² + 13x − 5 = (x − 2)(x² − 5x + 3) + 1.
- `[1]` (r − 2)(r² − 5r + 3) = −1 → 1/(r² − 5r + 3)² = (r − 2)².
- `[2]` r + s + t = 7, rs + st + tr = 13; r² + s² + t² = 49 − 2·13 = 23.
- `[3]` 23 − 4·7 + 3·4 = 23 − 28 + 12 = **7** (chime at end).

**recap** (chapter "Recap", 3 lines): `[0]` "Fraction of a root? Divide the polynomial by the bottom." `[1]` "P = (linear)(bottom) + number → the fraction
becomes simple → Vieta." `[2]` SignOff "You have got this!".

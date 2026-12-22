# Builder brief: 2026-12-21-root-equals-square-minus-two

Question `amc_practice_amc10_mock_test_template:c4-105` (AMC 10, level 5): sum of all real x with √(x + 2) = x² − 2.
Answer **(3 − √5)/2 (choice C)**: the solutions are x = 2 and x = (−1 − √5)/2. Variant √(x + 3) = x² − 3 → **(√13 − 3)/2**
(solutions −2 and (1 + √13)/2). `verify.py` asserts everything below. 59 narration lines. `narration.json` has `caption_digits` +
a `captions` map (math captions in symbols): keep both.

Hook pattern: **which is bigger / guess first** ("Guess first: how many of them really work?"). Its answer (two) arrives in
sol1-check L8 ("It stays!") and again in sol2-graph L3.
Title: "Square Root Equation: Which Roots Are Fake? | AMC 10 Algebra" (60 chars). **Thumb hook: "How Many Survive?"**
Pairs considered: "Square Root Equation: Which Roots Are Fake?" / "How Many Survive?" (chosen: "square root equation" is what a parent
types, and the thumb asks the guess-first question with no shared word); "√(x+2) = x² − 2: Which Roots Survive?" / "Fake Roots!"
(runner-up: symbols aren't searched); "Squaring Creates Fake Solutions" / "Which Ones Work?"; "Square Both Sides… Then What?" /
"4 Roots? Not So Fast"; "4 Candidates, How Many Are Real?" / "Square It!".
Sign-off: `<SignOff text="You have got this!" />` on recap L3.

Colours: the parabola y = x² − 2 / "right side" = primary green `#0cc281`; the mirror curve x = y² − 2 / "square root side" =
secondary purple `#7b61ff`. Kept roots get success `#21c45d` ✓, rejected candidates red `#ef4343` ✗ (also trap cards).

## Global rules
- Never mark any candidate ✓/✗ before its line in sol1-check (x = 2 ✓ on L3, x = −1 ✗ on L4, (−1 + √5)/2 ✗ on L7,
  (−1 − √5)/2 ✓ on L8). Never show (3 − √5)/2 highlighted or a ✓ on choice C before sol1-check L11 (chime at END of L11).
- The graph appears only in sol2-graph. Solution 1 and sol2-mirror/cases are algebra rows only.
- Never speak a decimal. Where helpful, put "≈ 0.618" / "≈ −1.618" on screen as a small grey note (sol1-check L7/L8 only).
- No "Vantee" text except the shared name line and SignOff.

## Scenes
**intro** (L1–2, ≤ 8 s): equation √(x + 2) = x² − 2 big from frame 0. L1: an arrow "square both sides" drops 4 blank grey
"?" chips under it (four candidates, values hidden). L2: "Guess first: how many really work?" pill; chips wiggle. No values.

**question**: full question card (prompt + 5 choices in KaTeX `\dfrac`, ≥ 48 px) by ~8 s. L4 highlights the equation, L5
"sum of all real x", L6/L7 highlight choices A–B, C–E as read.

**asked**: L1 two chips "every real x" → "add them". L2: a note under √(x + 2): "√ ≥ 0" (keep it pinned in a corner for Sol 1).

**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-square**: rows. L1 (√(x+2))² = (x² − 2)². L2 x + 2 = x⁴ − 4x² + 4 (the right side expanding). L3 terms travel left:
x⁴ − 4x² − x + 2 = 0 (boxed, it stays at the top for sol1-factor).

**sol1-factor**: L1 a row of 4 test chips: 1, −1, 2, −2. L2 under chip 2: 16 − 16 − 2 + 2 = 0 ✓ (green). L3 under −1:
1 − 4 + 1 + 2 = 0 ✓. L4 chips 1 and −2 grey out with their values: 1 → −2, −2 → 4 (show these numbers small; "don't give zero").
L5 (x − 2)(x + 1) = x² − x − 2. L6 row (x² − x − 2)(x² + __x − 1): the last slot fills "−1", with "(−2)·(−1) = 2" beside it.
L7 middle slot fills "+1", with the note "x³: −1 + 1 = 0"; final row x⁴ − 4x² − x + 2 = (x − 2)(x + 1)(x² + x − 1).
L8 x² + x − 1 = 0 → x = (−1 ± √5)/2.

**sol1-check**: four candidate cards in a row: 2, −1, (−1 + √5)/2, (−1 − √5)/2 (neutral). L2 rule pill "x² − 2 ≥ 0".
L3 card 2: x² − 2 = 2, √4 = 2 → ✓. L4 card −1: x² − 2 = −1 → ✗ (red, card dims). L5 row: x² = 1 − x ⇒ x² − 2 = −1 − x.
L6 "−1 − x ≥ 0 ⇔ x ≤ −1". L7 card (−1 + √5)/2: "> 0" (≈ 0.618 grey) → ✗. L8 card (−1 − √5)/2: "< −1" (≈ −1.618) → ✓.
L9 row √(x + 2) = (√5 − 1)/2 = x² − 2 (both sides). L10 2 + (−1 − √5)/2. L11 = 4/2 + (−1 − √5)/2 = (3 − √5)/2, choice C
chip lights, chime at end of line.

**sol2-mirror**: L1 "y = √(x + 2), y ≥ 0". L2 y² = x + 2 → x = y² − 2. L3 two rows side by side, colour-coded:
y = x² − 2 (green) and x = y² − 2 (purple), a swap arrow x ↔ y between them. L4 subtract: y − x = x² − y² = (x − y)(x + y).
L5 (x − y)(x + y + 1) = 0, two factors underlined in two colours (case 1 / case 2).

**sol2-cases**: two columns. Case 1 (L1–2): y = x → x² − x − 2 = 0 → x = 2, −1; L2 −1 struck in red with "y = x = −1 < 0",
2 ✓. Case 2 (L3–4): y = −1 − x → x² + x − 1 = 0 → (−1 ± √5)/2; L4 "y ≥ 0 ⇒ x ≤ −1", (−1 + √5)/2 struck, (−1 − √5)/2 ✓.

**sol2-graph**: maths plane (y up), x and y from −3 to 3.5, unit ticks; scale so the figure sits above y ≈ 860 px.
L1: draw y = x² − 2 (green, vertex (0, −2)), then the dashed grey line y = x, then mirror the parabola across it into
x = y² − 2 (purple, vertex (−2, 0)), opening right. L2: four dots pop in order at (2, 2), (−1, −1), (0.618, −1.618),
(−1.618, 0.618); counter "4 crossings". (Checked: (2, 2) and (−1, −1) lie on y = x; the other two are mirror images of each
other across it, so nothing looks accidentally symmetric beyond what is true.) L3: the purple curve's lower half (y < 0) fades
to dashed with label "not √" and the upper half thickens with label "y = √(x + 2)"; dots (−1, −1) and (0.618, −1.618) turn
red ✗, dots (2, 2) and (−1.618, 0.618) turn green ✓. L4 hold the picture, small caption pill "root side undoes the other side".

**traps**: one red trap card per line, each with its sum:
- A: (−1 − √5)/2 = only the second root (missed 2).
- B: 2 + (−1) + (−1 − √5)/2 = (1 − √5)/2, with "x = −1: right side = −1 < 0".
- D: 2 + (−1 + √5)/2 = (3 + √5)/2 (kept the wrong one of the ±√5 pair).
- E: 2 + (1 + √5)/2 = (5 + √5)/2, from the wrong factor x² − x − 1 (show it struck through).

**variant**: √(x + 3) = x² − 3, "sum of all real x". **try2**: pause card, 5 s.
**variant-answer**: L1 x⁴ − 6x² − x + 6 = 0. L2 (x − 1)(x + 2)(x² − x − 3). L3 x = 1: 1 − 3 = −2 ✗; x = −2: √1 = 1 = 4 − 3 ✓.
L4 x² − x − 3 = 0 ⇒ x² − 3 = x ≥ 0, roots (1 ± √13)/2. L5 (1 − √13)/2 struck, (1 + √13)/2 ✓, sum −2 + (1 + √13)/2 = (√13 − 3)/2
(chime at end).

**recap**: L1 three step chips: "Square" → "Factor (easy roots)" → "Check each". L2 "√ is never negative" pill with a red ✗
stamping a fake root. L3 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "How Many Survive?" (96 px). Figure: the equation √(x + 2) = x² − 2 big at the top, and below it the
sol2-graph picture (green parabola + purple mirror curve + dashed y = x) with all four crossing dots in neutral grey with a "?"
each. No ✓/✗, no answer, no choices, no captions.

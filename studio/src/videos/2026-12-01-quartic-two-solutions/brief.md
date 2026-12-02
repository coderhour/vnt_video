# Builder brief: 2026-12-01-quartic-two-solutions

Question `amc_practice_amc10_algebra_template:c6-142`: integers -10 ≤ a, b ≤ 10; how many ordered pairs (a, b) make
x⁴ + ax² + b = 0 have exactly two different real solutions?
Choices A 200, B 210, **C 213** (correct_index 2), D 223, E 233. `verify.py` passes (exact sympy brute force over all 441 pairs,
the t-count and the graph-count both match it; variant -20..20 gives 824).
59 narration lines, `caption_digits: true`. Hook pattern: **real-world setup** (as assigned: Maya spins two number dials that fill in a and b).
Sign-off: "See you at the next one!" at the end of recap L3 (`<SignOff start={at(scene, 2, 0.55)} text="See you at the next one!" />`, after "case by case").
No bank figure. Duplicate check: nearest are `2026-11-30-paired-factors-beam` ((x+1)(x+3)(x+5)(x+7) = k, four solutions) and
`2026-12-01-quartic-square-split` (sum of roots of x⁴−12x+3): different questions and tricks, not duplicates.

## Visual language
- Colours: t > 0 / "2 x-values" green #21c45d, t = 0 / "1 x-value" amber (#f5a524-ish), t < 0 / "0 x-values" red #ef4343;
  primary #0cc281, secondary #7b61ff (use purple for t and the t-quadratic, so x-things and t-things look different).
- KaTeX ≥ 52 px (`\dfrac` for a²/4), one idea per row, rows end before x ≈ 1880, stage above y ≈ 860.
- Graph panels: maths plane with y up. Never let any readout pass through a choice value (200…233) before the reveal.

## Key figures (all checked in verify.py)
- **t number line** (sol1-swap, reused small in recap): horizontal t-axis from -5 to 5. Zones: left of 0 red band "no x", the point 0 amber "x = 0",
  right of 0 green band "two x". Example t = 4 → two arrows down to x = 2 and x = -2.
- **t-parabola examples** (sol1, small plots, y = t² + at + b, opening up):
  - b < 0: t² + 3t − 4 = (t + 4)(t − 1), roots −4 and 1 → x = ±1 (2 solutions). Point (0, −4) marked: "starts below zero".
  - b = 0: a = −4: t² − 4t = t(t − 4), roots 0, 4 → x = 0, ±2 (3). a = 4: t(t + 4), roots 0, −4 → x = 0 (1).
  - b > 0: t² − 5t + 4 = (t − 1)(t − 4) → x = ±1, ±2 (4, "too many"); t² + 2t + 1 = (t + 1)² → none (0); t² − 2t + 1 = (t − 1)² → x = ±1 (2, double root, touches the axis at t = 1).
- **Solution 2 graphs**, y = x⁴ + ax², window x ∈ [−2.4, 2.4], y ∈ [−5, 6]:
  - U: a = 2, y = x⁴ + 2x² (bottom at origin, value 0). Line y = 3 crosses at x ≈ ±1.0 (x² = −1 + 2 = 1 → x = ±1 exactly). y = 0 touches once, y = −1 misses.
  - W: a = −4, y = x⁴ − 4x². Zeros at x = 0 (hump, local max 0) and x = ±2; bottoms at x = ±√2 ≈ ±1.414, y = −4.
    Line heights for the slide: y = 3 → 2 crossings (x ≈ ±2.16); y = 0 → 3 (x = 0, ±2); y = −2 → 4 (x ≈ ±0.77, ±1.85); y = −4 → 2 (±1.414, tangent); y = −4.6 → 0.
    Label the W "a = −4"; at the bottoms show "−a²/4 = −4" → "b = 4" (this is the pair (−4, 4), one of the three).
  The W must keep both bottoms clearly at the same height and the hump exactly on the x-axis (the curve passes through (0,0) tangentially).

## Scenes
**intro** (L1–2, ≤ 8 s, figure from frame 0): two round dials (left "a", right "b"), each with tick numbers −10…10 around the rim; under them the equation
`x^4 + a\,x^2 + b = 0` big, with the a and b slots coloured to match the dials. L1: the dials spin and settle (seeded, e.g. a = 3, b = −4; never a choice value).
L2: the dial values drop into the equation slots; a chip "exactly 2 solutions?" pulses.
**question** (L1–6): question card by ~8 s: equation, "integers −10 ≤ a ≤ 10, −10 ≤ b ≤ 10", "exactly two different real solutions", choice row
A 200 · B 210 · C 213 · D 223 · E 233 (L4 lights A–C, L5 D–E). L6 name line: no new visual.
**asked** (L1–2): L1 a 21 × 21 dot grid (a across, b up; small, right side) with "21 × 21 = 441 pairs". L2 three red-struck chips "1", "3", "4" and one green chip "2".
**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-swap** (chapter "Solution 1: let t = x²"):
L1 every x² in the equation glows, then a purple tag "t = x²". L2 morph row: `x^4 + a x^2 + b = 0` → `t^2 + a\,t + b = 0` (x⁴ becomes t², with the in-between `(x^2)^2` shown).
L3 build the t number line; t = 4 point with two arrows to x = 2 and x = −2 (label "t = 4 → x = ±2"). L4 amber point t = 0 → "x = 0" (one arrow).
L5 red band on t < 0, label "x² = −1? no real x". L6 rule card: "exactly ONE positive t" (green) + "t = 0 NOT a root" (amber, struck).
**sol1-neg**: L1 row `t_1 \cdot t_2 = b` (purple). L2 chip "b < 0" and `t_1 t_2 < 0`; add "real roots: a² − 4b > 0" small. L3 the example parabola t² + 3t − 4 with roots −4 (red dot, "no x") and 1 (green dot, "x = ±1"); show the point (0, −4) under the axis.
L4 count row `21 \times 10 = 210` (21 under "any a", 10 under "b = −1 … −10"); keep 210 as a running total chip top-right.
**sol1-zero**: L1 row `t(t + a) = 0` → roots `t = 0`, `t = -a`. L2 the two small examples side by side: a = −4 → x = 0, ±2 (3 dots on an x-line), a = 4 → x = 0 (1 dot).
L3 big "3 or 1, never 2" and "+ 0"; running total stays 210.
**sol1-pos**: L1 chip "b > 0: same sign". L2 two mini plots: (t−1)(t−4) with 4 x-dots (red "too many") and (t+1)² sitting left of the axis (red "0"). L3 the third mini plot (t − 1)²
touching the axis at t = 1 (green "double root"). L4 row `(t - k)^2`, k > 0. L5 expansion row `t^2 - 2k\,t + k^2` aligned under `t^2 + a\,t + b`, with arrows a ↔ −2k, b ↔ k².
L6 table k = 1, 2, 3 → b = 1, 4, 9 (k = 4 → b = 16 greyed, "> 10"). L7 add the a column: −2, −4, −6; three green pair chips (−2, 1), (−4, 4), (−6, 9).
L8 sum row `210 + 0 + 3 = 213`, then the answer badge "213 · C" with chime at the END of L8.

**sol2-graph** (chapter "Solution 2: slide a flat line"): L1 morph `x^4 + a x^2 + b = 0` → `x^4 + a x^2 = -b`. L2 plane appears (window above), a dashed horizontal line labelled "y = −b";
crossings marked with dots. L3 draw the U (a = 2) on the left panel, label "a ≥ 0: U". L4 line at y = 3 → 2 green dots; label "−b > 0 → b < 0"; briefly show y = 0 (1 dot) and y = −1 (0 dots) in grey.
**sol2-w**: L1 draw the W (a = −4) on a big right panel, label "a < 0: W"; mark hump (0, 0) and the two bottoms. L2–L3 slide the line STEPWISE (no smooth tween): y = 3 (2 dots), y = 0 (3 dots, hump dot amber),
y = −2 (4 dots), y = −4 (2 dots, tangent, green, flash), y = −4.6 (0 dots). Keep a small tally beside the line: 2, 3, 4, 2, 0. L4 row `x^4 + a x^2 = \left(x^2 + \tfrac{a}{2}\right)^2 - \dfrac{a^2}{4}`
(use \dfrac sizes ≥ 52 px), bottoms marked "−a²/4". L5 row `-b = -\dfrac{a^2}{4}` → `b = \dfrac{a^2}{4}`; table a = −1…−8 quickly: −1 → 1/4 ✗, −2 → 1 ✓, −3 → 9/4 ✗, −4 → 4 ✓, −5 → 25/4 ✗, −6 → 9 ✓, −7 ✗, −8 → 16 ✗ (> 10).
L6 `210 + 3 = 213` (green, no second chime needed, or a soft one at line end). L7 chip "every case in one picture".

**traps** (red cards, sum on each card):
- L1 B: card "210 = 21 × 10 (b < 0 only)", red note "missing (−2,1), (−4,4), (−6,9)".
- L2 A: card "200 = 20 × 10 (a ≠ 0)". L3: example row `x^4 - 1 = 0 → x = 1, -1` with green tick "a = 0 counts".
- L4 D: card "223 = 213 + 10" (the 10 pairs b = 0, a = −1…−10). L5: x-line with x = 0, ±2 for a = −4, the x = 0 dot circled: "3 solutions".
- L6 E: card "233 = 213 + 20" (all b = 0, a ≠ 0).
**variant-q** (chapter "Your turn: a variant"): equation + "−20 ≤ a ≤ 20, −20 ≤ b ≤ 20", "exactly two different real solutions?".
**try2**: pause card, `<Countdown seconds={5}>`.
**variant-a**: L1 `41 \times 20 = 820`. L2 perfect squares ≤ 20: 1, 4, 9, 16 (25 greyed). L3 a = −2, −4, −6, −8 ("+ 4"). L4 `820 + 4 = 824` answer badge, chime at line end.
**recap** (chapter "Recap"): L1 card `t = x^2`; L2 the coloured t number line (green 2 / amber 1 / red 0); L3 "count t-roots by case: b < 0, b = 0, b > 0 (double root)", then SignOff.

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 210?" at 96 px with "210" in red (#ef4343) — the trap, shares no key word with the title.
Figure: the W graph y = x⁴ − 4x² big on the right half, thick purple curve, with a dashed green flat line resting exactly on both bottoms and two glowing dots there
(no numbers, no axis labels beyond x/y, no answer, no choice row).
Title: "x⁴ + ax² + b = 0: Exactly Two Real Roots? | AMC 10 Algebra" (58 chars).
Pairs considered: (1) chosen + "Think It's 210?"; (2) "Think It's 210? Count the Missing Pairs | AMC 10 Algebra" + "x⁴ + ax² + b"; (3) "Exactly 2 Real Solutions? Count the Pairs | AMC 10 Algebra" + "Not 223!";
(4) "Two, Three or Four Roots? x⁴ + ax² + b | AMC 10 Algebra" + "Count the Pairs"; (5) "The W-Shaped Graph Trap: Exactly 2 Roots | AMC 10 Algebra" + "Think It's 210?".
(1) beat (2): the equation itself is what a searcher types ("x^4 + ax^2 + b exactly two real solutions"), and the trap number then lives on the thumb without repeating.

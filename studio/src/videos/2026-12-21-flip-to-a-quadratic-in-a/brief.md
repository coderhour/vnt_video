# Builder brief: 2026-12-21-flip-to-a-quadratic-in-a

Question `amc_practice_amc10_algebra_template:c6-071` (AMC 10, level 5). Answer **65/16 (choice C)**: a = 2 and a = 33/16.
Variant answer **9** (a = 4 and a = 5). `verify.py` asserts everything below. 60 narration lines. `narration.json` has
`caption_digits` + a `captions` map (math captions in symbols): keep both.

Hook pattern: **which is bigger / guess first** ("Guess first: how many settings of a give exactly three solutions?").
Its answer (two settings) arrives in sol1-shared line 5 and sol2-slide.
Title: "Quartic With Only 3 Solutions? | AMC 10 Algebra". **Thumb hook: "Which a Works?"**
(Title pairs considered: "Quartic With Only 3 Solutions?" / "Which a Works?" (chosen: "quartic" is the word people search and the
thumb asks the puzzle without repeating a title word); "An x⁴ Equation With 3 Solutions?" / "Solve for a!"; "Solve for a, Not x!" /
"Only 3 Roots?"; "Flip It: Treat a as the Variable" / "3 Roots, Not 4?"; "4th-Degree Equation, Only 3 Solutions?" / "Flip the Roles!")

Colours: the letter **a** is always secondary purple `#7b61ff` (it is "the dial"). Factor 1 / left bowl = primary green `#0cc281`,
factor 2 / right bowl = orange `#f59e0b` (or another clearly different hue, not red). Red `#ef4343` only on trap cards.

## Global rules
- Never show 65/16 highlighted, a ✓ on choice C, or "a = 2" / "a = 33/16" as answers before their lines (sol1-table L3 for a = 2,
  sol1-shared L3 for 33/16, sol1-shared L6 for the sum 65/16 + choice C chime at the END of that line).
- The two bowls (graph) appear only in Solution 2. In Solution 1 everything is algebra rows.
- No animation may sweep a readout through 65/16 or any choice value.
- Never show the variant answer (9, a = 4, a = 5) before variant-answer.
- KaTeX in JS strings: double backslashes. Use `\dfrac` for every fraction (≥ 48 px digits).

## Scenes
**intro** (≤ 8 s, figure from frame 0): the full equation big, centered: x⁴ − (2a+1)x² + 6x + a² − 3a = 0, each **a** in purple.
L1: a dial/knob icon labelled "a" appears beside it, small wobble. L2: a chip "exactly 3 solutions?" + "How many a? Guess!" No answers.

**question**: question card: the equation + "For some real numbers a, the equation has exactly three different real solutions. What is the
sum of all such a?" and the choice row A 33/16, B 49/16, C 65/16, D 81/16, E 97/16 (`Choices` with `\dfrac`). Full card up by ~8 s.
L2–L3: underline the equation's terms as read. L5: choice row in.

**asked**: equation stays top; below, a row "a fixed → count different real x" and goal "count = 3 → add those a" (Mark highlight on "3"
and on "sum").

**try1**: PauseCard, `<Countdown seconds={5}>`, question still visible.

**sol1-flip** (chapter "Solution 1: flip the roles"): L1 highlight every a, a² in the equation (purple glow): only a and a².
L2: a "flip" arrow swapping labels "variable: x" → "variable: a". L3–L4: terms travel into a new row:
a² − (2x² + 3)a + (x⁴ − x² + 6x) = 0, with the three coefficient boxes labelled "1", "B", "C"-style chips: 1, −(2x²+3), (x⁴ − x² + 6x).
Show the in-between row first: −(2a + 1)x² = −2ax² − x², so the a terms are a², −2ax², −3a → a² − (2x² + 3)a, and the rest is x⁴ − x² + 6x.

**sol1-formula**: right panel rows, one idea per row:
- L1: Δ = B² − 4C label.
- L2: Δ = (2x² + 3)² − 4(x⁴ − x² + 6x)
- L3: = 4x⁴ + 12x² + 9 − 4x⁴ + 4x² − 24x (show this expansion row), then the 4x⁴ terms struck with `\cancel` (both), = 16x² − 24x + 9.
- L4: = (4x − 3)² (green Mark).
- L5: a = [(2x² + 3) ± (4x − 3)] / 2
- L6: two branch rows: "+" → a = x² + 2x (green), "−" → a = x² − 2x + 3 (orange). Show the in-between: (2x² + 4x)/2 and (2x² − 4x + 6)/2.
- L7: (x² + 2x − a)(x² − 2x + 3 − a) = 0 boxed; a small "✓ multiplies back" check badge with the expansion
  x⁴ − (2a+1)x² + 6x + a² − 3a (cubic terms −2x³ + 2x³ cancel: show them struck).

**sol1-count**: the boxed product stays top. L2: two rows, green (x + 1)² = a + 1, orange (x − 1)² = a − 2.
L3: three mini-cards "square = positive → 2 x", "= 0 → 1 x", "= negative → 0 x". L4–L5: a number line for a (from −3 to 4) with
two strips: green strip "2 roots" for a > −1, dot at −1 "1 root"; orange strip "2 roots" for a > 2, dot at 2 "1 root".

**sol1-table**: a table under the number line: columns a < −1 | a = −1 | −1 < a < 2 | a = 2 | a > 2; row "total": 0 | 1 | 2 | 3 | 4*.
L1 fills 0 and 1. L2 fills 2. L3 fills 3 for a = 2 with the roots listed: −1 ± √3 (green), 1 (orange); a = 2 gets a green ✓ tag.
L4 fills "4 (unless shared)" with an asterisk.

**sol1-shared**: L1: two factor rows stacked, minus sign, L2: subtraction row (x² + 2x − a) − (x² − 2x + 3 − a) = 4x − 3 with x² and a
struck (`\cancel` on both copies of each), then 4x − 3 = 0 → x = 3/4. L3: a = (3/4)² + 2·(3/4) = 9/16 + 24/16 = 33/16 (show the 9/16 + 24/16 row).
L4: "33/16 > 2 ✓" and the three roots chips 3/4 (both colours, shared), −11/4 (green), 5/4 (orange). L5: two answer tags a = 2, a = 33/16.
L6: 32/16 + 33/16 = 65/16, choice C highlighted, chime at end of line.

**sol2-curves** (chapter "Solution 2: slide a line"): maths plane, horizontal = x, vertical = a (y up). Main plot window
x ∈ [−3.5, 2.5], a ∈ [−1.5, 4.5], about 140–150 px per unit, left part of the stage (keep above y ≈ 860).
Green bowl a = x² + 2x (vertex (−1, −1)), orange bowl a = x² − 2x + 3 (vertex (1, 2)); they cross at (3/4, 33/16) = (0.75, 2.0625).
L1 draws the bowls with labels. L2: a purple horizontal line at a = 0.5 (any non-special height) with its 2 crossings dotted.
**Coordinate warning:** the crossing point (0.75, 2.06) sits very close to the orange vertex (1, 2), and at a = 2 the green bowl is
hit at x = −1 + √3 ≈ 0.73, right next to 0.75. At normal scale these blur into one spot. Add a **zoom inset** (right side,
x ∈ [0.55, 1.35], a ∈ [1.9, 2.3], scaled so 0.1 unit ≈ 80 px horizontally, 0.05 unit ≈ 60 px vertically) connected to a small box on the main plot,
and do every crossing count near a = 2 there.

**sol2-slide**: the purple line steps (no smooth sweep through the readout; a value tag "a = …" shows only −1, 0.5, 2, 2.03, 33/16, 3):
L1 a = −1: touches green vertex, counter "1 crossing". L2 a = 0.5 → "2 crossings", then a = 2: touches orange vertex at x = 1, green hit at
−1 ± √3 (−2.73 and 0.73 in the inset): counter "3 crossings" with green pulse. L3 a = 2.03 (between, inset shows 4 separate dots: green
≈ 0.741, orange 1 ± √0.03 ≈ 0.83 and 1.17, plus green ≈ −2.74 on the main plot) → "4 crossings". L4 a = 33/16: green and orange meet at x = 3/4
in the inset (one dot with two colour rings), orange also at 5/4, green at −11/4 → "3 crossings" pulse. L5 a = 3: "4 crossings", text
"a = 2 or 33/16, sum 65/16". L6: a note card "count solutions as a dial turns → draw it".

**traps** (chapter "Common traps"): one red card per line, each with its sum, built term by term:
- A: 33/16 only (missing a = 2): "33/16" with a ghost "+ 2?" missing.
- B: 33/16 + 32/16 − 16/16 = 49/16 (i.e. 2 + 33/16 + (−1)); L2 second half: mini plot or row "a = −1: (x+1)² = 0 → x = −1; (x−1)² = −3 → none" → "1 solution ✗".
- D: 33/16 + 48/16 = 81/16 (a = 3 instead of a = 2, "3 − a = 0" chip). L4: a = 3 → x² + 2x − 3 = (x + 3)(x − 1), x² − 2x = x(x − 2) →
  roots −3, 0, 1, 2 → "4 solutions ✗".
- E: −16/16 + 32/16 + 48/16 + 33/16 = 97/16 (−1 + 2 + 3 + 33/16).

**variant** (chapter "Your turn: a variant"): new equation x⁴ − (2a + 8)x² + 32x + a² − 8a = 0, a purple, "Sum of all a with exactly 3
different real solutions?". **try2**: PauseCard `seconds={5}`, variant visible.

**variant-answer**: rows: L1 a² − (2x² + 8)a + (x⁴ − 8x² + 32x) = 0, Δ = 64x² − 128x + 64 = 64(x − 1)². L2 (x² + 4x − a)(x² − 4x + 8 − a) = 0.
L3 (x − 2)² = a − 4 → a = 4: x = 2 and x = −2 ± 2√2 (3 different). L4 8x − 8 = 0 → x = 1, a = 1 + 4 = 5. L5 roots −5, 1, 3; 4 + 5 = 9 (chime at line end).
(Optional tiny bowls sketch: vertices (−2, −4), (2, 4), crossing (1, 5); no zoom needed here.)

**recap** (chapter "Recap"): L1 card "Letter only as a and a²? → solve for that letter". L2 "→ two quadratics → 3 solutions = a double root or a shared
root". L3 `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Which a Works?"** ("a" in purple). Figure: the equation x⁴ − (2a+1)x² + 6x + a² − 3a = 0 big
(KaTeX, a's purple) with a chunky dial knob labelled "a" and a small tag "exactly 3 solutions". No bowls with marked points,
no 2, 33/16 or 65/16, no choice row.

# Builder brief: 2026-12-22-quadratic-inside-cubic

Question `amc_practice_amc10_mock_test_template:c3-010` (AMC 10, level 5, algebra / polynomial roots). Answer **42 = choice D** (index 3).
Variant (Q(x) = x³ + x² − 28x + 12, inside x² − 6x + 5): **62**. `narration.json`: 59 lines, `caption_digits` on plus a `captions`
map (math lines as x², √13, −5 …). `verify.py` (sympy + numpy, ~2 s) asserts every number below, brute-forcing the degree-6 polynomial's real roots.
App-first: meta.json has `"mp4": "pending"`: build the Composition + Thumb, check stills, do NOT render video.mp4.
Hook pattern: **which is bigger / guess first** (as assigned): "Six real solutions, or fewer? Guess now." It pays off in `sol1-floor` L6 ("four, not six").
Sign-off: `<SignOff text="Now go try the variant again without me!" />` on recap line 3.
Title: "A Quadratic Inside a Cubic: Sum of Squares? | AMC 10 Algebra". **Thumb hook: "6 Roots or Fewer?"** (no shared key word with the title).
Not a duplicate: `2026-12-15-parabola-in-a-parabola` (f(f(x)) = 0, counts solutions as c varies) shares the "below the vertex = no real x" check
but asks a different question with a different method (no factoring, no sum of squares).

Choices on screen (KaTeX, ≥ 48 px): A 14, B 22, C 35, D 42, E 46.

## The graph (used in intro, sol1-floor, sol2, Thumb)
Maths plane, y up. Window x ∈ [−1.5, 5.5], y ∈ [−6, 7]. Curve: **y = (x − 2)² − 3** (= x² − 4x + 1), vertex (2, −3).
Three horizontal lines for the three roots of P(y):
- y₁ = (7 + √13)/2 ≈ 5.303 → hits the curve at x ≈ −0.881 and 4.881;
- y₂ = (7 − √13)/2 ≈ 1.697 → hits at x ≈ −0.167 and 4.167;
- y = −5 → below the vertex, NO crossing (line stays clear of the curve: vertex is 2 units above it).
"Floor" = dashed line y = −3 through the vertex. Axis of symmetry = dotted vertical x = 2 (used in sol2).
Colors: curve primary `#0cc281`; good lines secondary `#7b61ff`; y = −5 line in trap red `#ef4343` once it's crossed out (neutral grey before).
Don't draw the decimals on the graph except where listed below; never speak a decimal.

## Global rules
- Never show 42 as the answer, a green D or a check before `sol1-sum` L3 ("Twenty-eight plus two times seven is forty-two. Choice D!"). Chime at END of that line.
- Never show "4 real solutions" / four crossing dots before `sol1-floor` L5 (the hook's guess must stay open). Before that, the graph may show the
  three lines but NOT the crossing dots.
- Never show the variant answer 62 before `variant-answer` L6. Chime at end of that line.
- In the traps scene 46, 22, 35, 14 get red cards; never green.
- Every number/expression spoken is on screen at that moment (the captions map gives the exact forms). Keep KaTeX rows < x ≈ 1880, stage above y ≈ 860.
- Variable names: P(y), y; in sol2 the half-gap is `d`. Don't introduce y₁, y₂ in the voice (screen may label the lines y₁, y₂ small).

## Scenes
**intro** (chapter "The question", figure from frame 0; ≤ 8 s): left: big KaTeX `P(\,x^2-4x+1\,) = 0` with the inside boxed in green
(a "quadratic" box inside a "cubic" P(…) shell). Right: two big guess buttons "6 real solutions" vs "fewer than 6" with a pulsing "?" .
L2 "Guess now": a small "Guess!" ring flashes on both buttons. No answer, no graph dots.

**question**: full question card (prompt with P(x) = x³ − 2x² − 26x + 45, then "sum of the squares of all real x with P(x² − 4x + 1) = 0")
up by ~8 s, choices row A–E below. L1 name line. L2 P(x) row highlights. L3 the `P(x² − 4x + 1) = 0` row highlights. L4 "Square … add":
a small `x_1^2 + x_2^2 + \dots = ?` appears. L5 choices row lights A→E with the voice.

**asked**: L1 the inside `x^2 - 4x + 1` gets a green box (Mark sweep) inside P( ). L2 two key-fact pills: "real x only" and "add the squares".

**try1** pause: question card stays, `<Countdown seconds={5}>`.

**sol1-sub** (chapter "Solution 1: give it a nickname"): L1 the green box slides out and becomes a name tag "y". L2 row `y = x^2 - 4x + 1`
and `P(y) = 0`. L3 row `y^3 - 2y^2 - 26y + 45 = 0`.

**sol1-factor**: L1 a pill "whole-number root divides 45" with the divisor list ±1, ±3, ±5, ±9, ±15, ±45 (small chips). L2 the −5 chip
lights; row `(-5)^3 - 2(-5)^2 - 26(-5) + 45` then below it `= -125 - 50 + 130 + 45` (terms appear in voice order). L3 `= 0` ✓ (neutral tick, not
the answer chime) and factor `(y + 5)` boxed. L4 `y^3 - 2y^2 - 26y + 45 = (y+5)(y^2 - 7y + 9)`. L5 `y = \dfrac{7 + \sqrt{13}}{2}, \ \dfrac{7 - \sqrt{13}}{2}`.
L6 under them small grey `\approx 5.30` and `\approx 1.70` (screen only; voice says "a bit over five / a bit under two"). End state: three chips
`-5`, `\tfrac{7+\sqrt{13}}{2}`, `\tfrac{7-\sqrt{13}}{2}` (use `\dfrac`, ≥ 48 px).

**sol1-floor** (the aha, strongest motion beat): graph on the left (~800 px wide), rows on the right. L1 the three chips fly onto the graph
as horizontal lines at y ≈ 5.30, 1.70, −5 (no crossing dots yet). L2 row `x^2 - 4x + 1 = (x-2)^2 - 3`; the parabola draws itself.
L3 `(x-2)^2 \ge 0 \Rightarrow y \ge -3`; the dashed floor y = −3 draws, label "floor −3", vertex dot. L4 the y = −5 line turns red, gets a
big red ✗, and its chip is struck through ("below the floor"). L5 the two purple lines each get 2 crossing dots popping in (4 dots total, at
x ≈ −0.881, 4.881 and −0.167, 4.167). L6 a counter "4 real solutions" (not 6) next to the intro's guess buttons in mini; "fewer than 6" lights.

**sol1-vieta**: right panel rows (graph can shrink to a corner thumbnail). L1 `x^2 - 4x + (1 - y) = 0`. L2 two pills `sum = 4`, `product = 1 - y`.
L3 `x_a^2 + x_b^2 = (\text{sum})^2 - 2(\text{product})`. L4 `= 16 - 2(1 - y) = 14 + 2y` (show the middle step).

**sol1-sum**: L1 `(14 + 2y_1) + (14 + 2y_2) = 28 + 2(y_1 + y_2)`. L2 `\dfrac{7+\sqrt{13}}{2} + \dfrac{7-\sqrt{13}}{2} = 7` with both √13 struck
(a `\cancel` on EACH √13). L3 `28 + 2 \times 7 = 42`, answer badge "D · 42" in green + chime at end of line.

**sol2-mirror** (chapter "Solution 2: mirror pairs"): graph full size. L2 dotted symmetry line x = 2 draws. L3 on the y₁ line, the two dots
get labels `2 - d` and `2 + d` with a bracket of length d on each side of x = 2 (same d both sides). L4 row `(2+d)^2 + (2-d)^2 = 8 + 2d^2`
(expand line: `4 + 4d + d^2 + 4 - 4d + d^2`). L5 the `+4d` and `-4d` both get struck (cancel each).

**sol2-sum**: L1 row `(x-2)^2 = y + 3 \Rightarrow d^2 = y + 3` (on the graph: the bracket d squared ↔ height above the floor, i.e. y − (−3)). L2
`d_1^2 + d_2^2 = 7 + 3 + 3 = 13`. L3 `8 + 8 + 2 \times 13 = 42` (green, "again!", no second big reveal motion). L4 a tip card "Mirror pairs → middle terms cancel".

**traps** (chapter "Common traps"): one red card per pair of lines, each card with its sum:
- E (L1–L2): card "46 = 42 + 4", sub-row `14 + 2(-5) = 4`; L2 `x^2 - 4x + 6 = 0`, discriminant `16 - 24 < 0` → "no real x"; mini graph: the red y = −5 line under the parabola.
- B (L3–L4): `18 - 2y` per branch (red), then `36 - 2 \times 7 = 22`.
- C (L5): `28 + 7 = 35` with a red "forgot × 2".
- A (L6): `2 \times 7 = 14` with "dropped 14 + 14".

**variant** (chapter "Your turn: a variant"): card `Q(x) = x^3 + x^2 - 28x + 12`, `Q(x^2 - 6x + 5) = 0`, "sum of the squares of all real x = ?". No choices.
**try2** pause: card stays, `<Countdown seconds={5}>`.
**variant-answer**: rows in order, one per line: L1 `(-6)^3 + (-6)^2 - 28(-6) + 12 = -216 + 36 + 168 + 12 = 0`. L2 `Q(y) = (y+6)(y^2 - 5y + 2)`.
L3 `x^2 - 6x + 5 = (x-3)^2 - 4`, so `y \ge -4`; −6 struck in red. Optional small graph: parabola vertex (3, −4), lines at y ≈ 4.56, 0.44
(cross at x ≈ 0.074, 5.926 and 0.893, 5.107) and red −6 below the floor. L4 `y_1 + y_2 = 5`, both `> -4`. L5 `(3+d)^2 + (3-d)^2 = 18 + 2d^2`, `d^2 = y + 4`.
L6 `d_1^2 + d_2^2 = 5 + 4 + 4 = 13`, `18 + 18 + 2 \times 13 = 36 + 26 = 62` green + chime at end.

**recap** (chapter "Recap"): L1 card "1. Nickname the inside: y = quadratic, solve P(y) = 0". L2 card "2. Below the quadratic's lowest point → no real x"
with the mini parabola + red line under the floor. L3 `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"6 Roots or Fewer?"** ("Fewer?" may be in secondary purple). Figure, big, right ~60%: the graph
y = (x − 2)² − 3 in green with three horizontal lines (two purple at y ≈ 5.30 and 1.70, one grey-red at y = −5 under the vertex) and a big
red "?" on the y = −5 line. Above the graph the formula `P(x^2-4x+1)=0` in KaTeX ≥ 64 px. NO crossing dots (they'd answer the hook),
no 42, no choices, no captions.

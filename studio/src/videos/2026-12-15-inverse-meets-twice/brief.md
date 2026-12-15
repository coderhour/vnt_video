# Builder brief: 2026-12-15-inverse-meets-twice

Question `amc_practice_amc10_algebra_template:c6-060` (AMC 10, level 5). f(x) = x² − 2x + k for x ≥ 1, f⁻¹ its inverse. The graphs
meet in exactly two points exactly when a ≤ k < b. a + b? Choices A 13/4, B 15/4, **C 17/4** (correct_index 2), D 9/2, E 19/4.
Answer: a = 2, b = 9/4. Variant: f(x) = x² − 4x + k for x ≥ 2 → 6 ≤ k < 25/4, a + b = **49/4**.
`verify.py` (~2 s) brute-forces the meeting points of f and f⁻¹ directly (x = f(f(x)), both coordinates in the domain, no y = x
shortcut) over a 1/400 grid of k, and asserts every number below. Contract: `narration.json` (60 lines, `caption_digits: true`) +
`verify.py`: don't change maths or meaning; reword only for TTS and list every reworded line.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4 (user: no mp4 yet, only for the vnt repo).
`meta.json` description has a literal `CHAPTERS` line: replace it with tts.py's chapter list.
Hook pattern: **trap-first** (13/4 = the product-and-sum shortcut, explained in traps-shortcut).
Title: "Parabola Meets Its Inverse Twice? | AMC 10 Functions". Thumb hook: **"Think It's 13/4?"**.

## Global rules
- Never show a = 2 before sol1-disc line 4; b = 9/4 before sol1-disc line 1; 17/4 as the result (or any highlight/check on C)
  before sol1-check line 2/3. The choice row may show all five values from question line 5 on (they are choices).
- Never show 6, 25/4 or 49/4 before variant-answer lines 3 / 2 / 4.
- Never label the example k on the intro/question graph (it is k = 2.05, but no number on screen).
- Coordinate planes for f and f⁻¹ MUST use equal x and y scale (the mirror over y = x must look like a mirror). y up (maths plane,
  like `2026-10-29-triangle-in-square`). Draw f in green `#0cc281`, f⁻¹ in purple `#7b61ff`, y = x as a grey dashed line,
  meeting points as filled dark dots with a soft glow. Traps in red `#ef4343`, correct in `#21c45d`.
- f⁻¹(x) = 1 + √(x − k + 1) for x ≥ k − 1 (exact; use it to draw the purple curve). Start points: f starts at (1, k − 1),
  f⁻¹ at (k − 1, 1).
- Spoken "f inverse" = `f^{-1}`; "p comma q" = `(p, q)`; "root of nine minus four k" = `\sqrt{9-4k}`. KaTeX ≥ 48 px, `\dfrac`.
- Domain wall: a thin vertical dotted line at x = 1 labelled `x \ge 1` whenever the domain matters.

## Scenes
Line numbers are 0-based (`at(scene, i)`).

**intro** (2 lines, frame 0): plane x, y ∈ [−0.3, 3.6] (equal scale, ~210 px/unit, plane on the left ~ 760 px square). Green f for
k = 2.05 (x from 1 to ~2.6), purple f⁻¹ (its mirror), grey dashed y = x, two meeting dots at x = 1.053 and 1.947 (both on y = x;
they are 0.9 apart, visible). Line 0: big red "13/4?" chip with a red strike that draws on "It's wrong". Line 1: a little up/down
arrow on the green curve ("k slides it") and "meet exactly twice?" text.

**question** (7 lines): full question card by ~8 s on the right: `f(x)=x^2-2x+k,\ x\ge 1`, "f⁻¹ = its inverse",
"meet in exactly two points ⇔ a ≤ k < b", "a + b = ?". Graph stays on the left. Line 0 = shared "Hi, I'm Vantee." line.
Lines 5–6: choice row A 13/4 · B 15/4 · C 17/4 · D 9/2 · E 19/4 (A–C on line 5, D–E on line 6), `\dfrac`.

**asked** (3 lines): line 0: animate the green parabola sliding up and down (k from 1.6 to 2.6 and back; purple mirror follows,
meeting dots appear/disappear live, computed from x² − 3x + k = 0 on x ≥ 1, no k number shown). Goal chip "exactly 2 meeting
points". Line 1: fold animation: the green curve reflects over the dashed y = x into the purple one (show a point and its mirror
(x, y) ↔ (y, x) with a dashed connector perpendicular to y = x). Line 2: ghost the LEFT half of the full parabola (x < 1) in light
grey with a red ✕, keep the right half; Mark sweep on "x ≥ 1"; dotted wall at x = 1.

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question card visible.

**sol1-mirror** (Chapter "Solution 1: Meet on the mirror", 6 lines). Left: the k = 2.05 graph; right: equation rows.
- line 0: an "uphill" arrow along the green curve + row `x_1 < x_2 \Rightarrow f(x_1) < f(x_2)`.
- line 1: a hypothetical point `(p, q)` OFF the dashed line, above it, drawn as a hollow red "?" dot at (1.6, 2.6) with label
  `(p,q),\ p<q`. (It is hypothetical, not on either curve: draw it dashed/hollow so it doesn't look like a real meeting point.)
- line 2: rows `f(p) = q` (green) and `f(q) = p` (purple), each next to its curve colour.
- line 3: row `p < q \Rightarrow f(p) < f(q)`.
- line 4: substitute: `q < p` in red, with a big red ✕ on the "?" dot. "Impossible!"
- line 5: second hypothetical mirrored (below the line, `p > q`) gets ✕ too; then the dashed y = x glows green with label
  "every meeting point is on y = x".

**sol1-equation** (3 lines): rows: line 0 `f(x) = x` then `x^2 - 2x + k = x`; line 1: the `x` on the right travels left and
becomes `-x`, combining into `x^2 - 3x + k = 0` (show the in-between `x^2-2x-x+k=0`); line 2: goal chip "2 different roots, both ≥ 1".

**sol1-disc** (5 lines): rows: line 0 `9 - 4k > 0`; line 1 `k < \dfrac94` with a purple tag "b"; line 2 smaller root
`\dfrac{3-\sqrt{9-4k}}{2}`; line 3 `\dfrac{3-\sqrt{9-4k}}{2} \ge 1` → `3-\sqrt{9-4k}\ge 2` → `\sqrt{9-4k} \le 1`;
line 4 `9-4k \le 1` → `4k \ge 8` → `k \ge 2` with green tag "a". Keep one idea per row; drop older rows up to keep < x 1880.

**sol1-check** (4 lines): graph switches to k = 2: f from (1, 1) through (2, 2) (f(2) = 2), f⁻¹(x) = 1 + √(x − 1) from (1, 1)
through (2, 2). Line 0: row `x^2-3x+2=0 \Rightarrow x = 1,\ 2`; dots at (1,1), (2,2). Line 1: pulse (1, 1) with label "both curves
start here" and a green ✓ "counts". Line 2: `2 \le k < \dfrac94`, `a + b = 2 + \dfrac94 = \dfrac{17}{4}`. Line 3: choice C
highlighted green, chime at the end of the line, `Answer`.

**sol2-hill** (Chapter "Solution 2: The hill", 8 lines). New plane: x ∈ [0, 3.4], y ∈ [−0.3, 2.8] (here unequal scale is fine:
~240 px/unit x, ~260 px/unit y). Dotted wall at x = 1.
- line 0: row `x^2-3x+k=0 \Rightarrow k = 3x - x^2`; draw the hill y = 3x − x² from x = 0 to 3 (crosses 0 at x = 0 and 3).
- line 1: top dot (3/2, 9/4) with label `\left(\dfrac32, \dfrac94\right)`.
- line 2: dot (1, 2), label `3 - 1 = 2`.
- line 3: a horizontal line `y = k` (orange or dark) appears, crossings with the hill at x ≥ 1 marked as dots; crossings at x < 1
  shown as hollow grey dots.
- line 4: slide the flat line to k = 2.5 (0 crossings, chip "0"), then k = 9/4 (touch at x = 3/2, chip "1").
- line 5: slide to k = 1.5: crossings at x ≈ 0.63 (hollow grey, left of the wall) and 2.37 (dot); chip "1".
- line 6: slide to k = 2.1: crossings at 1.113 and 1.887 (both dots), chip "2"; shade the band 2 ≤ y < 9/4 on the y-axis in green
  (closed dot at 2, open dot at 9/4). Never let the flat line show k between 2 and 9/4 with chip "1".
  Animate the slide in steps (2.5 → 2.25 → 1.5 → 2.1), no smooth tween through wrong chip values.
- line 7: tip card "k appears once → get it alone, draw a flat line".

**traps-shortcut** (Chapter "Common traps", 5 lines): trap card for A 13/4 (red header).
- line 1: shortcut rows `r_1 r_2 \ge 1` and `r_1 + r_2 \ge 2` (with `r_1 r_2 = k`, `r_1 + r_2 = 3`).
- line 2: `k \ge 1 \Rightarrow a = 1`, `1 + \dfrac94 = \dfrac{13}{4}` (the trap card sum).
- line 3: on the hill plane (reuse sol2's, small), flat line at k = 1: crossings ≈ 0.38 (hollow, left of wall) and ≈ 2.62. Show
  the roots as `\dfrac{3\pm\sqrt5}{2} \approx 0.38,\ 2.62` (decimals on screen only; never spoken).
- line 4: product chip `r_1 r_2 = 1` ✓ and `r_1 + r_2 = 3` ✓ (shortcut passes), but red ✕ on `0.38 < 1`; "only 1 meeting point".

**traps-others** (5 lines), one red trap card per line:
- line 0: B: `\dfrac32 + \dfrac94 = \dfrac{15}{4}`, a red arrow pointing at the hill top's x = 3/2.
- line 1: hill with flat line at k = 3/2: crossings ≈ 0.63 (hollow) and ≈ 2.37; "only 1".
- line 2: D: `2 \times \dfrac94 = \dfrac92` with "×" in red vs "a + b" in green.
- line 3: E: `\dfrac52 + \dfrac94 = \dfrac{19}{4}`; `\dfrac52 > \dfrac94`; flat line at k = 5/2 above the hill top: "0 meeting points".
- line 4: small side figure: a falling function and its inverse meeting off the line. Use f(x) = 1/x on x > 0? NO (it equals its
  own inverse everywhere and confuses). Use f(x) = −x³ (its inverse is −∛x): they meet at (−1, 1), (0, 0) and (1, −1); show the
  points (1, −1) and (−1, 1) off y = x in red, (0, 0) on it. Caption chip "f goes down → off the line is possible".

**variant** (Chapter "Your turn: a variant", 2 lines): card `f(x) = x^2 - 4x + k,\ x \ge 2`, "f and f⁻¹ meet exactly twice ⇔
a ≤ k < b", "a + b = ?". **try2** (pause, hold 5): `<Countdown seconds={5}>`, the variant card visible.

**variant-answer** (5 lines): line 0 uphill arrow + `f(x) = x`; line 1 `x^2-5x+k=0 \Rightarrow k = 5x - x^2`, hill y = 5x − x²
(plane x ∈ [0, 5.4], wall at x = 2); line 2 top `\left(\dfrac52, \dfrac{25}{4}\right)`; line 3 dot (2, 6), `10 - 4 = 6`
(the hill also passes (3, 6)); line 4 `6 \le k < \dfrac{25}{4}`, `a+b = \dfrac{49}{4}` with chime at line end.

**recap** (Chapter "Recap", 3 lines, hold 2): line 0 key-idea card: uphill curve + mirror, both meeting only on the dashed y = x.
Line 1: two bullet chips "solve f(x) = x" and "check where the domain starts (x ≥ 1)". Line 2:
`<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 13/4?" at 96 px, "13/4" in red `#ef4343`. Figure: the intro graph, big (k = 2.05, equal
scale): green parabola half from (1, 1.05), purple mirror, grey dashed y = x, the two glowing meeting dots, and small KaTeX labels
`f` and `f^{-1}` by the curves. No k value, no 17/4, no choice row, no captions.

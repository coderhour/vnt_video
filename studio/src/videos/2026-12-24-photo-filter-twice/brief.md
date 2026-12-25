# Builder brief: 2026-12-24-photo-filter-twice

Question `amc_practice_amc10_mixed_template:c3-003` (AMC 10, level 4): f(x) = |x² − 6x + 5|. How many distinct real x satisfy f(f(x)) = 3?
Choices: A 9, B 12, **C 13** (correct), D 14, E 16. `verify.py` asserts every number below, incl. the variant (11).
Line refs = `scene[i]`, 0-based. Hook pattern: **real-world setup** (one photo filter, run twice).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Nearest existing video: `2026-12-15-w-inside-a-w` (f(f(x)) = k, for how many INTEGERS k are there ≥ 6 solutions). It has a different question and answer, but uses the same kind of W graph. Its Composition is a useful reference for drawing; keep this one's photo-filter look.

Title + thumb pairs considered:
1. **"Run f Twice, Get 3: How Many Ways? | AMC 10 Functions" + "Think it's 16?"** (chosen)
2. "f(f(x)) = 3: Count Every Solution | AMC 10 Functions" + "Not 16!"
3. "One Filter, Two Passes, One Number | AMC 10 Functions" + "How Many x?"
4. "The Bump That Costs You a Point | AMC 10 Functions" + "3 or 4 Hits?"
5. "Nested Absolute Value: Count the x's | AMC 10 Algebra" + "Four Each?"
Chosen over #2, whose title is almost the same as the existing "f(f(x)) = k: When Are There 6 Solutions?".

## Global rules
- Before `sol1-outer[1]`: never say or show that there are four u's. Before `sol1-outer[4]` and `[5]`: no u values.
- Never show 13, a total count, or highlight C before `sol1-answer[1]`. No running total in `sol1-count`: show the group counts 4, 4, 2, 3 separately.
- Never show variant hits, u values or 11 before their lines in `variant-sol`.
- x and u are different axes on the same curve. In `sol1-outer` the horizontal axis reads **u** and the line is labelled "3"; from `sol1-count[1]` it reads **x** and the line is labelled "u = …". Cross-fade the label with a small pulse.
- Lines move between the listed heights only (exception: the 3.6 → 3.9 → 4 steps in `traps[1]`), leaving a faint ghost. No sliding numeric readout and no hit count while a line moves.
- Colours: graph primary `#0cc281`; lines and u secondary `#7b61ff`; hit dots dark with a white ring; traps `#ef4343`; answer `#21c45d`.
- Photo tile = plain rounded square with a simple hill and sun; the filter changes its tint. Decoration only: put no brightness scale or % on it (x is any real number).
- Maths in KaTeX, ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figures (y up; the axes use different scales, so draw no angle marks)
**Main plot** (every scene from `sol1-outer` on, except the variant): P(x, y) = (160 + 110x, 780 − 95y). Clip to x −0.3…6.3 and y ≤ 6.8 (screen x 127–853, y 134–780). Ticks x = 1…6, y = 1…6. Right panel x 920–1880.
- Curve f(x) = |(x − 3)² − 4|: tips (1, 0) and (5, 0), bump top (3, 4), f(0) = f(6) = 5. Mirror line x = 3. Sample the formula; the bump is a rounded arch, and the tips are sharp.
- Horizontal lines and hits (all dots on the curve):
  | height | hits at x | count |
  |---|---|---|
  | 3 (outer step, axis u) | 3−√7 ≈ 0.354, 2, 4, 3+√7 ≈ 5.646 | 4 |
  | 2 | 0.551, 1.586, 4.414, 5.449 | 4 |
  | 3−√7 ≈ 0.354 | 0.913, 1.091, 4.909, 5.087 | 4 |
  | 3+√7 ≈ 5.646 | −0.106, 6.106 | 2 |
  | 4 | 0.172, 3, 5.828 | 3 |
- At height 0.354 the two dots at each tip are only about 20 px apart: use r ≤ 6 and a zoom inset (about ×4) around the tip (1, 0), x 0.8…1.2, y 0…0.6, showing two separate dots; note "same at x = 5".
- At height 4 the line is tangent to the bump top: one dot at (3, 4), never two.

**Dip plot** (`sol1-shape` only, it must show y = −4): P0(x, y) = (160 + 110x, 540 − 60y); y = −4 at 780, y = 6.5 at 150. Morph to the main plot at the start of `sol1-outer`.

**Variant plot** (`variant-sol` only): P2(x, y) = (300 + 100x, 690 − 85y), clip to x −1.3…5.3, y ≤ 6 (screen x 170–830, y 180–690; height −1 is at 775).
- g(x) = |(x − 2)² − 5|: tips 2 ± √5 ≈ −0.236 and 4.236, bump top (2, 5).
- Height 5: −1.162, 2, 5.162 (3 hits). Height 3: −0.828, 0.586, 3.414, 4.828. Height 1: −0.449, 0, 4, 4.449. Height −1: none.

## Scenes
- **intro**: frame 0 already has the pipeline: photo tile "x = ?" → [filter f] → tile → [filter f] → tile "3". The middle tile is blank. [0] a glow passes left to right, "3" pulses. [1] the "x = ?" tile pulses.
- **question**: full card and choices row A–E from the first frame, the pipeline small above it. [0] name line, no wordmark. [1] sweep `f(x) = |x^2 − 6x + 5|`. [2] sweep "distinct real numbers" and `f(f(x)) = 3`.
- **asked**: the pipeline large. [0] x enters, the middle tile gets the label "u". [1] u → f → 3. Rows `f(x) = u`, `f(u) = 3`. [2] pulse x: "count every x".
- **try1**: pause card, question still visible.
- **sol1-shape** (dip plot left, rows right): [0] `x^2 − 6x + 5` → `(x^2 − 6x + 9) − 4` → `(x − 3)^2 − 4`. [1] draw the plain parabola, lowest point (3, −4). [2] the part between x = 1 and 5 folds up over the x-axis (mirror y → −y; leave the old part as a grey dashed ghost); bracket "4" from (3, 0) to (3, 4).
- **sol1-outer** (axis label **u**): [0] pipeline strip lights "u → f → 3"; line at height 3. [1] four dots, drop dashed guides to the u axis with four "?". [2] `(u − 3)^2 − 4 = 3 or −3`. [3] `(u − 3)^2 = 7 or 1`. [4] `u − 3 = ±1`, then u = 2 and u = 4 replace the two inner "?". [5] `u − 3 = ±√7`, then `3 − √7` and `3 + √7` replace the outer "?" (label the left one above the axis with a leader line so it clears the origin). [6] `√4 < √7 < √9`, so `2 < √7 < 3`; `3 − √7 ≈ 0.35 > 0`.
- **sol1-count** (right panel = 4-row table `height u | hits`; fill one row per line): [0] pipeline strip lights "x → f → u". [1] axis label u → x, the line's label becomes "u". [2] height 2, four dots, row "2 | 4". [3] height 3−√7 with the inset, row "3−√7 | 4". [4] height 3+√7, two dots, bump glows below the line, row "3+√7 | 2". [5] height 4, three dots, the touch at (3, 4) pulses, row "4 | 3".
- **sol1-answer**: [0] four coloured groups of x dots under their u, "one x → one u". [1] `4 + 4 + 2 + 3 = 13`, badge C, chime at the end of the line.
- **sol2** (no graph; rows on top, table below): [0] title only. [1] `(x − 3)^2 − 4 = u or −u`. [2] `(x − 3)^2 = 4 + u or 4 − u`. [3] key: "positive → 2, zero → 1, negative → 0". Table columns `u | 4 + u | 4 − u`, rows in the spoken order 2, 3−√7, 4, 3+√7. [4] the 4 + u column: `6`, `7 − √7`, `8`, `7 + √7`, each "2 x's", foot "8". [5] `4 − 2 = 2`, "2". [6] `4 − (3 − √7) = 1 + √7`, "2". [7] `4 − 4 = 0`, "1 (x = 3)". [8] `4 − (3 + √7) = 1 − √7 < 0`, "0". [9] `2 + 2 + 1 + 0 = 5`, `8 + 5 = 13`. [10] two pills: "see it → graph" / "check it → squares".
- **traps** (small main plot left, one card at a time right): [0] E: `4 × 4 = 16`, with counts 4, 4, 2, 3 beside it. [1] D: `4 + 4 + 2 + 4 = 14`, last 4 in red; the two inner hits of a line at 3.6 (3 ± 0.632) move together as it steps 3.6 → 3.9 (3 ± 0.316) → 4 (one dot). [2] B: `4 + 4 + 2 + 2 = 12`, last 2 in red; ring the missed dot (3, 4). [3] `3 → 4 → 3`: `f(3) = |9 − 18 + 5| = 4`, `f(4) = |16 − 24 + 5| = 3 ✓`. [4] A: `4 + 2 + 3 = 9`, struck row `3 − √7`; `3 = √9 > √7`, so `3 − √7 > 0`.
- **variant**: card `g(x) = |x^2 − 4x − 1|`, "How many distinct real x make g(g(x)) = 4?", pipeline x → g → g → 4. [2] pill "new twist!". No graph yet.
- **try2**: pause card, variant card visible.
- **variant-sol** (variant plot left): [0] `(x − 2)^2 − 5`, bump bracket "5". [1] `(u − 2)^2 − 5 = ±4` → `(u − 2)^2 = 9 or 1`. [2] `u = 2 ± 3 = 5, −1` and `u = 2 ± 1 = 3, 1`. [3] red dashed line at −1 under the graph, "0 hits", strike u = −1. [4] height 5 (3 dots), then 3 and 1 (4 dots each), one at a time. [5] `3 + 4 + 4 = 11`, answer badge, chime at the end of the line.
- **recap**: main plot with all four lines. [0] "work backwards: find u first" on the pipeline; [1] "count the hits at each height", bump top (3, 4) pulses; [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Think it's **16**?" (96 px, "16" in red; 16 is a wrong choice). Big figure on the right: the green W curve with one purple horizontal line touching the bump top and a "?" beside the touch point. No hit counts, no 13, no choice row.

# Builder brief: 2026-12-25-giant-beyond-touching-circles

Question `amc_practice_amc10_mock_test_template:c3-015` (AMC 10, level 4)
Prompt: Two circles with radii \(4\) and \(9\) are externally tangent to each other, and both are tangent to the same line \(\ell\) and lie on the same side of it. A third circle, with radius greater than \(9\), lies on that same side of \(\ell\), is tangent to \(\ell\), and is externally tangent to both given circles. What is the radius of the third circle?
Choices: A 36/25 · B 6 · C 36/5 · D 18 · **E 36 (correct)**. Variant (radii 36 and 100) = **225**. `verify.py` asserts every number below.
Core trick: touch points on the line are 2√(ab) apart; the giant sits BEYOND the radius-4 circle, so its two walks differ by 12: 6√r = 12 + 4√r.
Hook pattern: **surprise** (as assigned): exactly two circles touch both circles and the line. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Line refs = `scene[i]`, 0-based. App-first: no mp4 render, keep `"mp4": "pending"`; replace the CHAPTERS line in meta.json with the list from tts.py.
Nearest siblings (different questions): `2026-11-29-circle-in-the-gap` (same two circles, but the SMALL circle in the gap; there the walks add, here they subtract; its answer 36/25 is our trap A) and `2026-12-25-two-circles-in-the-gap`.

## Title + thumb pairs considered
1. **"One Giant Circle Touches Both 4 and 9 | AMC 10 Geometry" + "Think it's 6?"** (chosen)
2. "Three Tangent Circles, One Line: How Big? | AMC 10 Geometry" + "Think it's 6?"
3. "Tangent Circles 4 and 9: Find the Giant | AMC 10 Geometry" + "Not the tiny one!"
4. "The Giant Touching Circles 4 and 9 | AMC 10 Tangent Circles" + "Bigger than 9!"
5. "Two Circles Fit. Which One Is It? | AMC 10 Geometry" + "Tiny or giant?"
Chosen over #2: the hook reads as a picture in the first 40 characters and has the problem's own numbers; "tangent" is in line 1 of the description. The thumb names the real trap (√r = 6, stopping early).

## Global rules
- Before `sol1-solve[3]`: never show 36 as a radius, no 24, 32 or 40, and never draw the giant whole or show its center. Allowed earlier: the choices row, "36r" in `sol1-walks[4]`. √r = 6 first appears on `sol1-solve[2]`.
- Until then the giant is only the partial arc of View B: fade it out above y = 20 (mask/gradient) and on the right beyond x ≈ 46, label "r = ?". No animation of its size with a readout.
- Highlight choice E only from `sol1-solve[3]` (END of the line, chime). Variant: no 120 before `variant-a[0]`, no 15 before [2], no 225 before [3].
- The giant touches the line at x = 36, and its radius is also 36: a coincidence. Never write 36 as a walk before `sol1-solve[3]`; label that walk "6√r".
- "Walk" = distance along the line between two touch points, always drawn as a bracket BELOW the line with a dot at each end.
- Colours: line and the circles 9 and 4 `#333` (light grey fill), giant secondary `#7b61ff`, tiny gap circle and traps `#ef4343`, triangles / walks primary `#0cc281`, answer `#21c45d`.
- Maths in KaTeX, ≥ 48 px, `\dfrac`. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figures (maths plane, y up, to scale; the line is y = 0)
Circles: nine N (0, 9) r 9, touches the line at (0, 0). Four F (12, 4) r 4, touches at (12, 0). They touch each other at K (108/13, 72/13) ≈ (8.31, 5.54). Giant G (36, 36) r 36, touches the line at (36, 0), the nine at (7.2, 14.4), the four at (14.4, 7.2). Tiny circle (7.2, 1.44) r 1.44.
The order nine, four, giant (left to right) is our layout choice. Both right-angle legs are always horizontal/vertical.
- **View B (default, left panel x' 0–960)**: x' = 170 + 16x, y' = 760 − 16y. N (170, 616) r 144; F (362, 696) r 64; touch points on the line x' 170, 362, 746; giant center (746, 184) r 576 (never shown), so only its lower arc below y' = 440 shows, faded; it runs under the N and F contacts (285, 530) and (400, 645). Tiny: center (285, 737) r 23. The line runs x' 20–940. Brackets at y' 790–850, one row for each walk pair (12 and 4√r side by side; 6√r drawn on its own row; drop the 9/4 height labels while brackets show).
- **View W (whole giant, from `sol1-solve[3]`)**: x' = 110 + 10x, y' = 830 − 10y. N (110, 740) r 90; F (230, 790) r 40; G (470, 470) r 360, spanning x' 110–830, y' 110–830. Line touch points x' 110, 230, 470.
- **View Z (close-up of nine and four, `sol1-gap`)**: x' = 330 + 30x, y' = 740 − 30y. N (330, 470) r 270; F (690, 620) r 120. Corner of the triangle C (0, 4) → (330, 620). Hide the giant here.
- **Sketch insets for `sol1-walks`** (a second circle whose true size is unknown, so label the inset "sketch, not to scale"):
  - S1: four r 4 at (0, 4), giant drawn with r 14 at (14.97, 14). Right-angle corner (14.97, 4).
  - S2: nine r 9 at (0, 9), giant drawn with r 20 at (26.83, 20). Right-angle corner (26.83, 9).
  Labels are only 4 / 9 / r / r + 4 / r − 4, never the drawing's own sizes.
- Right panel for rows: x' 1000–1880. Check that `2·3·√r = 2·3·2 + 2·2·√r` fits.

## Scenes
- **intro** (from frame 0, View B centred on the stage): nine, four, the line, and "4", "9" on radii. [0] the tiny circle pops into the gap, then the giant's faded arc sweeps in on the right. [1] pulse the tiny one, then the arc with "r = ?".
- **question**: View B left; full question card + choices row A–E on the right from the first frame. Tiny circle gone. [0] name line, no wordmark. [1] radii 4 and 9, pulse K. [2] pulse the line and its two touch points. [3] giant arc in, chip "radius > 9"; pulse its contacts with the line, the nine and the four. [4] "r = ?". [5] choices light up in turn.
- **asked**: [0] zoom ring on K: one shared point. [1] tag "giant" + "r" on the arc.
- **try1**: pause card, question, figure and choices visible.
- **sol1-gap** (View Z): [0] dots at the two touch points, bracket "walk = ?" below the line. [1] join centers, "9 + 4 = 13". [2] dashed verticals 9 and 4 from the centers to the line, "9 − 4 = 5" on the piece N–C. [3] fill triangle N-C-F, right angle at C, sides 13 and 5, flat side "?". [4] rows "13² − 5² = 169 − 25 = 144", "walk = 12"; the flat side drops down onto the line (same length) and becomes the bracket 12.
- **sol1-walks**: [0] inset S1 with centers joined "r + 4", height difference "r − 4", flat side "walk". [1] "walk² = (r + 4)² − (r − 4)²" (reason: Pythagoras, as before). [2] rows "(r² + 8r + 16) − (r² − 8r + 16)", strike both r² and both 16, "= 8r + 8r = 16r". [3] "walk = √(16r) = 4√r" boxed, tag "four ↔ giant". [4] inset S2; rows "(r + 9)² − (r − 9)² = 18r + 18r = 36r", "walk = 6√r" boxed, tag "nine ↔ giant".
- **sol1-side** (View B; the giant's arc hidden at the start): [0] two bars, 6√r longer than 4√r, note "farther from the nine"; a ghost dot to the LEFT of the nine, struck out ("that would be nearer the nine"). [1] a "?" dot between the two spots, "4√r + 6√r = 12?" [2] rows "r > 9 → √r > 3 → 4√r > 12", the bar 4√r sticks out past the bar 12, red strike. [3] arc returns on the right; order strip "9 – 4 – giant".
- **sol1-solve**: [0] View B with brackets: 12 and 4√r side by side, 6√r on the row below spanning both. [1] "6√r = 12 + 4√r". [2] "2√r = 12", "√r = 6" (amber chip "not r yet!" on [3]). [3] "r = 6² = 36", badge E at the END with the chime; move to View W, whole giant appears. [4] View W triangle: centers (12, 4) and (36, 36), corner (36, 4): "36 + 4 = 40", "36 − 4 = 32". [5] flat side "4 × 6 = 24"; "24, 32, 40 = 8 × (3, 4, 5) ✓".
- **sol2** (View W): [0] the four glows inside the gap between the nine and the giant. [1] pill "walk = 2 · √a · √b"; examples under it "nine–four: 2·3·2 = 12", "four–giant: 2·2·√r", "nine–giant: 2·3·√r" with √9 = 3, √4 = 2. [2] small proof "(a + b)² − (a − b)² = 4ab → walk = √(4ab) = 2√a√b". [3] bracket 6√r as "2·3·√r", cut at x = 12. [4] "2·3·√r = 2·3·2 + 2·2·√r". [5] "÷ (2·2·3·√r)" under each of the three terms, all struck factors shown. [6] matching order: "1/2 = 1/√r + 1/3", pill "flip rule". [7] "1/√r = 1/2 − 1/3 = 1/6", "√r = 6", "r = 36". [8] pill "3 circles + 1 line, all touching → flip rule".
- **traps** (View B left, card right): [0] "radius > 9": 36/25, 6, 36/5 struck (36/25 = 1.44, 36/5 = 7.2). [1] A: tiny circle drawn, walks 6√r and 4√r inside the 12: "10√r = 12, √r = 6/5, r = 36/25". [2] B: "√r = 6 → r = 6²". [3] C: "1/4 − 1/9 = 5/36, flip → 36/5". [4] right one beside it: "1/√4 − 1/√9 = 1/2 − 1/3". [5] D: "4 × 9 ÷ 2 = 18"; "6√18 − 4√18 = 2√18 = √72 < √81 = 9, needs 12 ✗". [6] "4 × 9 = 36" with a "luck?" tag.
- **variant-q**: same shape, new scale: hundred (0, 100) r 100, thirty-six (120, 36) r 36, giant (300, 225) r 225 as a faded arc only. x' = 180 + 1.45x, y' = 760 − 1.45y → centers (180, 615) r 145, (354, 708) r 52, giant touch point x' 615, center (615, 434) r 326: fade above y' = 560. Labels 36, 100, "r = ?". Card with the variant text.
- **try2**: pause card, card and figure visible.
- **variant-a**: [0] "√36 = 6, √100 = 10", bracket "2·6·10 = 120". [1] "2·10·√r = 20√r", "2·6·√r = 12√r", "20√r − 12√r = 120". [2] "8√r = 120, √r = 15". [3] "r = 15² = 225" badge + chime, full giant fades in; "36 × 100 = 3600 ✗" in red.
- **recap** (View W): [0] pill "walk = 2√a√b" (a, b = the two radii), bracket pulses. [1] order strip "9 – 4 – giant", brackets "12 + 24 = 36" shown as short + short = long (caption them "walks", not radii). [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Think it's **6**?" (96 px, 6 in red). Figure: the line, nine and four with their numbers, and the giant's thick violet arc running off the top right edge with a big "?". No 36, no choices, no tiny circle.

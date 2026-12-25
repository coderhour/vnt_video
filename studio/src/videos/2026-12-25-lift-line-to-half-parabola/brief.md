# Builder brief: 2026-12-25-lift-line-to-half-parabola

Question `amc_practice_amc10_algebra_template:c1-613` (AMC 10, level 4): The equation \(\sqrt{x + 3} = x + k\) has exactly two real solutions exactly when \(p \le k < q\). What is \(q - p\)?
Choices: A 1/8, **B 1/4** (correct: p = 3, q = 13/4), C 1/2, D 3/4, E 13/4.
Core trick: slide a slope-1 line past the half-parabola: from the endpoint (k = 3) to the tangent (k = 13/4). Second way: t = √(x+3) gives k = 3 + t(1 − t) with t ≥ 0, a hill met by a flat line.
Variant: 4√(x + 2) = x + k → k = 2 + t(4 − t), 2 ≤ k < 6 → **4**.
`verify.py` asserts every number below. App-first: `"mp4": "pending"`, do NOT render video.mp4.
Line refs = `scene[i]`, 0-based. Hook pattern: **surprise** (true: k just under 3 → 1 hit, 3 to 13/4 → 2 hits, above → 0).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

Title + thumb pairs considered:
1. **"One Hit, Two Hits, None! | AMC 10 Square Root Equation" + "How High?"** (chosen)
2. "Lift the Line: 2 Solutions, Then 0? | AMC 10 Algebra" + "How High?"
3. "When Does It Have Two Solutions? | AMC 10 Algebra" + "Touch or Miss?"
4. "Half a Parabola Meets a Line | AMC 10 Algebra" + "One Hit or Two?"
5. "The Tiny Window With 2 Solutions | AMC 10 Algebra" + "Not 13/4!"
Chosen over #2 because it keeps the searched words "square root equation"; #5 hints that the answer is small.

## Global rules
- Before `sol1-start[2]`: never show k = 3 or any numeric k or k readout; the line is labelled only "y = x + k". Before `sol1-touch[4]`: never show 13/4. Before `sol1-check[1]`: no touch coordinates.
- Never show 1/4 as the answer or highlight B before `sol1-answer[1]`. Never show the variant's 2, 6 (as p, q) or 4 (as the answer) before the `variant-sol` line that says it. The 2 and the 4 in the variant's equation are fine.
- Window marks: FILLED circle at p, OPEN circle at q, always.
- The curve is only the top half of a sideways parabola and starts at a filled dot. Its slope at the starting dot is vertical: plot it as (t² − 3, t) with t from 0 (≥ 100 points), never by even steps in x.
- Compute hits from the formulas, never by eye. Hit dots r ≈ 10 px, plus a chip "1 hit" / "2 hits" / "0 hits".
- Colours: curve primary `#0cc281`; line secondary `#7b61ff`; traps `#ef4343`; window / answer `#21c45d`.
- KaTeX, `\dfrac`, ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards. Chime at the END of each answer line (`sol1-answer[1]`, `variant-sol[4]`).

## Figure A: curve and line (y up, equal scales so the line is really at 45°)
- P(x, y) = (70 + 175(x + 3.9), 700 − 175y). Plot box x −3.9…1.1, y −0.8…3.6 → screen 70–945 × 70–840. Clip to it. Right panel x 980–1880. x ticks −3, −2, −1, 1; y ticks 1, 2, 3. The y-axis is at x ≈ 752.
- Curve: starting dot (−3, 0) → (228, 700); (−2, 1) → (403, 525); (1, 2) → (928, 350).
- Hits of y = x + k: t = (1 ± √(13 − 4k))/2, keep t ≥ 0, x = t² − 3, y = t.
  | k | hits (x) | chip |
  |---|---|---|
  | 2 | −0.382 | 1 hit |
  | 5/2 | −1.134 | 1 hit |
  | 3 | −3, −2 | 2 hits |
  | 25/8 | −2.979, −2.271 | 2 hits |
  | 51/16 | −2.9375, −2.4375 | 2 hits |
  | 13/4 | −2.75 (touch, height 0.5) | 1 hit |
  | 7/2 | none | 0 hits |
- The line may slide smoothly. From k = 3 to 13/4 it moves only 44 px, so slow it down there and show a round ×3 zoom inset (white fill, thin border, top left of the plot, clear of the line) centred on (−2.6, 0.6).

## Figure B: the hill k = 3 + t(1 − t)
- B(t, k) = (130 + 480(t + 0.3), 160 + 600(3.4 − k)). t −0.3…1.5, k 2.4…3.4 → screen 130–994 × 160–760. Axis labels "t" and "k"; the k-axis does not start at 0, so draw a small break mark.
- Points: (0, 3) → (274, 400) filled; (1, 3) → (754, 400); top (1/2, 13/4) → (514, 250). Draw solid for t 0…1.42 (leaves the box there); t < 0 part is dashed grey (k(−0.3) = 2.61).
- Flat line at height k crosses at t = (1 ± √(13 − 4k))/2. No coordinate label for the top before `sol2-hill[3]`.

## Scenes
- **intro**: Figure A large and centred, no inset text, from frame 0. [0] k = 5/2 with one dot, chip "1 hit"; on "Lift it" slide to k = 25/8, zoom inset, two dots, chip "2 hits!". [1] slide to k = 7/2, dots gone, chip "0 hits". No k values shown.
- **question**: figure left (line resting at k = 5/2), full question card + choices A–E on the right from the first frame. [0] sweep the equation. [1] sweep "exactly two real solutions" and "p ≤ k < q". [2] pulse "≤" on "included" and "<" on "not", then sweep "q − p".
- **asked**: [0] name line, no wordmark. [1] the k in "x + k" pulses, up/down arrow on the line. [2] schematic number line "k" (no numbers): filled circle "p", open circle "q", green bar between, bracket "width = ?".
- **try1**: pause card, question and figure still visible.
- **sol1-graph**: [0] split the equation into tags "y = √(x + 3)" (green) and "y = x + k" (purple). [1] starting dot, row "x = −3:  √0 = 0". [2] dots (−2, 1) and (1, 2), rows "x = −2:  √1 = 1", "x = 1:  √4 = 2", curve draws through them. [3] line at k = 5/2 with a "1 across, 1 up" step triangle, then a small slide up and down.
- **sol1-start**: [0] line at k = 5/2; dashed vertical at x = −3 from the starting dot down to the line's extension, tag "line below dot"; the line is at y = −0.5 there, inside the box. Chip "1 hit". [1] slide to k = 3 through the starting dot, chip "2 hits". [2] row "x = −3:  0 = −3 + k", then "k = 3". [3] dot (−2, 1), row "x = −2:  √1 = 1,  −2 + 3 = 1 ✓", then badge "p = 3" with a filled circle.
- **sol1-touch**: [0] slow slide 3 → 13/4 with the inset; dots merge with one soft pulse, label still "y = x + k". [1] rows "x + 3 = (x + k)²", "x + 3 = x² + 2kx + k²", "x² + (2k − 1)x + (k² − 3) = 0". [2] "b² − 4ac = 0", with a = 1, b = 2k − 1, c = k² − 3 tagged under the quadratic in three colours. [3] "(2k − 1)² − 4(k² − 3)", "4k² − 4k + 1 − 4k² + 12" (both 4k² terms struck), "13 − 4k". [4] "13 − 4k = 0  →  k = 13/4". Clear the old rows between [2] and [3] if the panel is full, keeping the quadratic at the top.
- **sol1-check**: [0] pill "Real or fake?". [1] mark the touch point x = −11/4 in the inset; rows "√(−11/4 + 3) = √(1/4) = 1/2" and "−11/4 + 13/4 = 1/2 ✓".
- **sol1-answer**: [0] k = 13/4 "1 hit", then slide to k = 7/2 "0 hits"; badge "q = 13/4" with an open circle. [1] number line 3 → 13/4, "13/4 − 3 = 1/4", badge B.
- **sol2-name** (equation big at the top; rows all stay): [0] "t = √(x + 3),  t ≥ 0". [1] "t² = x + 3", "x = t² − 3". [2] colour swap in "√(x + 3) = x + k" → "t = t² − 3 + k". [3] "k = 3 + t − t²". [4] "k = 3 + t(1 − t)", bracket "extra part" under t(1 − t).
- **sol2-hill** (Figure B; right panel): [0] "one t ≥ 0  ↔  one x = t² − 3". [1] "t = 0:  0 · 1 = 0", "t = 1:  1 · 0 = 0", dots at both, dashed level "k = 3". [2] hill draws, dashed vertical at t = 1/2. [3] "1/2 · 1/2 = 1/4", top dot, bracket 1/4 above the level 3. [4] flat line from k = 3 up to about 3.2, two dots. [5] flat line drops to 2.8: solid dot at t = 1.171, left crossing t = −0.171 on the dashed part gets a red ✕ and "t < 0". [6] green band 3…13/4, "13/4 − 3 = 1/4 ✓". [7] pill "√ and plain x together → name the root".
- **traps** (one red card at a time): [0] choices row. [1] A: window bar 3 to 13/4 with its middle 25/8, bracket "1/8" over the lower half. [2] C: Figure A at k = 13/4, dashed horizontal from the touch point to the height "1/2". [3] D: "k = 3 + t − t²  at  t = 1/2". [4] green "3 + 1/2 − 1/4 = 13/4"; red "3 + 1/2 + 1/4 = 15/4", "15/4 − 3 = 3/4 ✗". [5] E: "q = 13/4", then "q − p = 13/4 − 3".
- **trap-fake**: own plot F(x, y) = (100 + 130(x + 4), 420 − 130y), x −4…2, y −2.6…2.9 → screen 100–880 × 43–758: solid green top half, dashed grey bottom half (y = −√(x + 3)), purple line y = x + 1. [0] rows "k = 1:  x + 3 = (x + 1)²", "x² + x − 2 = 0", "x = −2 or x = 1"; dots (1, 2) and (−2, −1). [1] rows "x = −2:  √1 = 1,  −2 + 1 = −1 ✗"; the dot (−2, −1) on the grey half turns red with ✕. [2] starting dot pulses, tag "p comes from here".
- **variant**: card "4√(x + 2) = x + k has exactly two real solutions exactly when p ≤ k < q. q − p = ?". [0] pulse the changed 4 and 2. [1] sweep "p ≤ k < q", then "q − p". No hill and no graph.
- **try2**: pause card, variant card visible.
- **variant-sol**: hill V(t, k) = (130 + 140(t + 0.6), 80 + 100(6.5 − k)), t −0.6…4.6, k −1…6.5 → screen 130–858 × 80–830; (0, 2) and (4, 2) at y = 530, top (2, 6) at (494, 130); t < 0 dashed grey. [0] "t = √(x + 2)", "x = t² − 2". [1] "4t = t² − 2 + k", "k = 2 + 4t − t²", "k = 2 + t(4 − t)". [2] dots at t = 0 and 4, dashed vertical t = 2, hill draws. [3] "2 · 2 = 4", "2 + 4 = 6", band with filled circle at 2 and open circle at 6. [4] "6 − 2 = 4", answer badge.
- **recap**: Figure A with the lines k = 3 and k = 13/4 and the green strip between them. [0] both graphs; [1] starting dot pulses, then the touch point; [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "How **High?**" (96 px, "High?" in red). Big figure on the right: the green curve with its fat starting dot, the purple line at k = 5/2 with one hit dot, a faint dashed purple copy higher up (k = 7/2) and a thick up arrow between them. No k values, no choices, no p or q.

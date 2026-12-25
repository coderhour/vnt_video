# Builder brief: 2026-12-25-line-climbs-the-w

Question: `amc_practice_amc10_algebra_template:c1-617` (AMC 10, level 4).
Prompt: What is the sum of all real numbers \(k\) for which the line \(y = x + k\) meets the graph of \(y = |x^2 - 4|\) at exactly three points?
Choices: A 9/4, B 17/4, C 21/4, **D 25/4** (correct: k = 2 and k = 17/4), E 33/4.
Core trick: slide a slope-1 line up a W-shaped graph |x²−4|; exactly three hits only at the left corner (k = 2) and when tangent to the arch (k = 17/4).
Second way: subtract x, so the line is flat (y = k) and the two heights are the left corner and the top of the arch.
Variant: y = 2x + k and y = |x² − 9| → k = 6 and k = 10 → **16**.
`verify.py` asserts every number and hit below. App-first: `"mp4": "pending"`, do NOT render video.mp4.
Line refs = `scene[i]`, 0-based. `narration.json` has `caption_digits: true` plus a `captions` map keyed by the exact line text: if TTS forces a reword, change its key too.
Hook pattern: **guess first** (as assigned: one height, or more?), paid off at `sol1-answer[1]`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Duplicate check: none. Nearest: `2026-11-30-pivot-line-three-hits` (|x² − 4x| = mx + 1: the line SPINS about a pin and the slope is unknown; same corner-or-touch idea, different question and method),
`2026-12-25-slide-line-s-curve` (x|x|, smooth, no corner), `2026-12-25-lift-line-to-half-parabola` (square root).

## Packaging
Title + thumb pairs considered:
1. **"Line vs. |x² − 4|: Exactly 3 Hits? | AMC 10 Absolute Value" (58) + "Where to Stop?"** (chosen)
2. "One Height or More? Slide the Line | AMC 10 Algebra" + "Three Hits?"
3. "Can a Line Hit This W 3 Times? | AMC 10 Algebra" + "How High?"
4. "The W Graph: Find Every 3-Hit Line | AMC 10 Algebra" + "Where to Stop?"
5. "The Corner Trap on a W Graph | AMC 10 Absolute Value" + "Three Hits?"
Chosen over #2 because it leads with the problem's own graph and carries the searched words "line" and "absolute value"; #5 gives away the corner.

## Global rules
- Before `sol1-corner[1]`: never show k = 2 (nor the line's y-crossing as a number). Before `sol1-touch[4]`: never show 17/4. The sliding line is labelled only "y = x + k"; no live readout of k, ever.
- Before `sol1-slide[0]`: do not show the line at a three-hit position, and no hit dots or hit counts at all.
- Never show 25/4 as the answer or highlight D before `sol1-answer[2]`. The choices row in `question` is neutral.
- Never show 6, 10 or 16 in the variant before the `variant-solve` line that says it.
- The W has two sharp corners and a ROUNDED middle arch, not a straight-sided W. Draw it from `Math.abs(x*x - 4)`, ≥ 160 samples, and include x = −2 and x = 2 exactly.
- Compute the hits from the formulas below, never by eye. Hit dots: filled, r ≈ 10 px, plus a chip "0 hits" … "4 hits".
- Colours: W primary `#0cc281`; line secondary `#7b61ff`; traps `#ef4343`; the two winning heights and the answer `#21c45d`.
- KaTeX, `\dfrac`, ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards. Chime at the END of `sol1-answer[2]`, `sol2-answer[1]` and `variant-solve[3]`.

## Figure A: the tilted view (y up; one helper P in every scene)
- P(x, y) = (480 + 95x, 690 − 70y). Plot box x −4…4, y −2…8.5 → screen 100–860 × 95–830. Clip the W and the lines to it. Right panel: x 930–1880.
- The two axes have different scales, so label ticks x = −2, 2 (also 1, 3 in `sol1-corner`) and y = 4, 8; no angle marks.
- W: corners (−2, 0) and (2, 0); arch top (0, 4); arms pass (±3, 5) and leave the box at x = ±3.54.
- Hits of y = x + k: on the arch x = (−1 ± √(17 − 4k))/2, kept only if −2 ≤ x ≤ 2; on the arms x = (1 ± √(17 + 4k))/2, kept only if |x| ≥ 2. Merge equal ones.
  | k | hits (x) | y-values | count |
  |---|---|---|---|
  | −3 | none | | 0 |
  | −2 | 2 | 0 | 1 |
  | 0 | 1.562, 2.562 | same as x | 2 |
  | 1 | 1.303, 2.791 | 2.303, 3.791 | 2 |
  | 2 | −2, 1, 3 | 0, 3, 5 | 3 |
  | 3 | −2.193, −1.618, 0.618, 3.193 | 0.807, 1.382, 3.618, 6.193 | 4 |
  | 17/4 | −2.415, −1/2 (touch), 3.415 | 1.835, 3.75, 7.665 | 3 |
  | 19/4 | −2.5, 3.5 | 2.25, 8.25 | 2 |
- "Above the arch" sample = k = 19/4, never higher: beyond it the right hit leaves the box.
- The line may slide smoothly (every position is a real line). Hold it still while a count is spoken.
- The touch point is at x = −1/2, NOT at the arch's top x = 0. Do not let the dot sit at (0, 4).

## Figure B: the flattened view, g(x) = |x² − 4| − x
- Same P and box. Left corner (−2, 2), right corner (2, −2), arch top (−1/2, 17/4), arch also at (−1, 4) and (0, 4).
- Morph from A: draw |x² − 4| − tx and the line x + k − tx, t 0 → 1. Every point moves straight up or down, so hit x-values never change. Use k = 3 as the unlabelled sample line and drop dashed verticals through its four hits.
- Flat line y = 2 meets it at x = −2, 1, 3; y = 17/4 at x = −2.415, −1/2, 3.415.

## Scenes
- **intro**: Figure A big from frame 0 (W + line). [0] the line glides k = −3 → 0 and back (stay in that range), up-arrow beside it. [1] two pills "one height?" / "more than one?". No dots, no counts.
- **question**: figure left (line resting at k = 0), full question card + choices A–E right, from the scene's first frame. [0] no wordmark. [1] W pulses, "y = |x² − 4|" lit. [2] line pulses, "y = x + k" and "exactly three points" swept. [3] "sum of all real numbers k" swept.
- **asked**: [0] chip "slope 1: fixed", step mark 1 across, 1 up on the line (use P, so it is 95 × 70 px); the line glides k = −1 → 1 with a double arrow. [1] checklist "find every height with 3 hits" → "add those k".
- **try1**: pause card, question and figure still visible.
- **sol1-graph**: empty axes. [0] row "x² − 4 = 0". [1] dots (−2, 0), (2, 0), row "x = −2 or x = 2". [2] the two arms draw, tag "x² − 4 > 0: keep". [3] the dashed grey cup from (−2, 0) through (0, −4) flips up into the arch, tag "4 − x²". The cup leaves the box: for this scene only, let the clip reach y = −4 with P2(x, y) = (480 + 95x, 560 − 55y), then ease to P after the flip.
- **sol1-slide**: count chip follows. [0] k = −3, "0 hits". [1] slide to k = −2, dot (2, 0), "1 hit". [2] slide to k = 0, "2 hits". [3] slide to k = 2, left corner flashes, "3 hits ✓".
- **sol1-corner** (line stays at k = 2): [0] label (−2, 0). [1] rows "y = x + k", "0 = −2 + k", "k = 2" in green. [2] dots (1, 3) and (3, 5) pulse, rows "x = 1: |1 − 4| = 3 = 1 + 2" and "x = 3: |9 − 4| = 5 = 3 + 2".
- **sol1-four**: [0] slide to k = 3, corner dot splits into two, "4 hits". [1] arrows on the two arch dots pointing toward each other. [2] slide to k = 17/4, the dots merge at x = −1/2 with one soft pulse (no numeric k). [3] number the hits 1, 2, 3 from left to right, "3 hits ✓".
- **sol1-touch** (figure keeps the touching line; all rows stay): [0] "4 − x² = x + k". [1] "x² + x + (k − 4) = 0". [2] note "(square) = 0 → just one x". [3] "(x + 1/2)² = x² + x + 1/4", with 1/4 and (k − 4) in the same colour. [4] "k − 4 = 1/4", then "k = 4 + 1/4 = 17/4" in green; tag the touch dot "x = −1/2".
- **sol1-answer**: [0] slide to k = 19/4, "2 hits". [1] the two green lines k = 2 and k = 17/4 together, labelled; pill "more than one ✓". [2] "2 = 8/4", then "8/4 + 17/4 = 25/4", badge D.
- **sol2-flat**: [0] Figure A with the k = 3 sample line, row "|x² − 4| = x + k" → "|x² − 4| − x = k"; start the morph. [1] morph ends, dashed verticals show x stays put. [2] labels at the corners: "0 − (−2) = 2" and "0 − 2 = −2".
- **sol2-top**: arch lit, zoom on it if wanted. [0] "4 − x² − x = 4 − x(x + 1)". [1] dots (−1, 4) and (0, 4), row "x(x + 1) = 0", level dashed line y = 4. [2] vertical axis of symmetry at x = −1/2 with equal ticks to −1 and 0. [3] "(−1/2)(1/2) = −1/4", "4 − (−1/4) = 17/4", top dot labelled.
- **sol2-answer**: [0] flat line rises and pauses at y = 2 (3 dots) and y = 17/4 (3 dots); side strip of counts by height, bottom to top: 0 | −2: 1 | 2 | 2: 3 | 4 | 17/4: 3 | 2. Mark which numbers are heights (left column) and which are counts (right column). [1] "2 + 17/4 = 25/4 ✓". [2] pills "see the hits move → slide" / "compare heights → flatten".
- **traps** (one red card at a time, choices row on top; Figure A left): [0] A: "17/4 + (−2) = 9/4". [1] line at k = −2, one dot, "1 hit". [2] B: touching line only, "17/4"; left corner blinks with "forgot k = 2". [3] C: "17/4 + 1 = 21/4". [4] line at k = 1, two dots, "2 hits". [5] E: "17/4 + 2 + 2 = 33/4", second 2 struck out.
- **variant**: card "y = 2x + k meets y = |x² − 9| at exactly three points. Sum of all k?" Plot P3(x, y) = (480 + 62x, 740 − 34y), x −6…6, y −3…18: W with corners (±3, 0), arch top (0, 9), line y = 2x (k = 0). No hits, no counts. [0] line pulses, [1] W pulses, [2] question swept.
- **try2**: pause card, variant card + plot visible.
- **variant-solve**: plot |x² − 9| − 2x with P4(x, y) = (480 + 62x, 560 − 38y), x −6…6, y −7…12; right corner (3, −6), unlabelled. [0] dot (−3, 6), row "0 − 2(−3) = 6". [1] "9 − x² − 2x = 9 − x(x + 2)". [2] dots (−2, 9), (0, 9), axis x = −1. [3] top (−1, 10), "9 − (−1)(1) = 10", flat lines y = 6 and y = 10, "6 + 10 = 16", answer badge.
- **recap**: Figure A with the k = 2 and k = 17/4 lines. [0] left corner glows on "corners", touch point on "touch a curve". [1] short count strip 2 → 3 → 4 → 3 → 2 along the slide. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Where to **Stop?**" (96 px, "Stop?" in red). Big figure: the green W (Figure A shape) with one purple line at k = 0 and an up-arrow on it. No hit dots, no k values, no corner or touch highlight, no choices.

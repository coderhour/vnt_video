# Builder brief: 2026-12-25-slide-line-s-curve

Question `amc_practice_amc10_algebra_template:c1-612` (AMC 10, level 4): The line \(y = 2x + c\) meets the graph of \(y = x|x|\) at exactly three points exactly when \(a < c < b\). What is \(b - a\)?
Choices: A 1, **B 2** (correct: a = −1, b = 1), C 3, D 4, E 8.
Core trick: split x|x| at 0; as a line of fixed slope slides, the hit count changes where two hits melt into one (c = −1 and c = 1).
`verify.py` asserts every number below, incl. the variant (y = 6x + c → **18**). App-first: `"mp4": "pending"`, do NOT render video.mp4.
Line refs = `scene[i]`, 0-based. Hook pattern: **surprise** (true: a line meets a parabola at most twice, this curve three times).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

Title + thumb pairs considered:
1. **"Line Meets Curve 3 Times: How? | AMC 10 Absolute Value" + "Isn't That x²?"** (chosen)
2. "Slide the Line: Three Hits or Two? | AMC 10 Algebra" + "Isn't That x²?"
3. "x Times |x|: What Does It Look Like? | AMC 10 Algebra" + "Three Hits?!"
4. "Three Hits on Half Parabolas | AMC 10 Algebra" + "Too High?"
5. "Not Quite a Parabola | AMC 10 Algebra" + "Three Hits?!"
Chosen over #2 because it carries the searched words "absolute value", "line" and "curve"; the thumb names the misreading (x|x| is just x²) without repeating a title word.

## Global rules
- Before `sol1-algebra[4]`: never show c = 1 (or any numeric c other than 0). The sliding line is labelled only "y = 2x + c", no live readout of c. Before `sol1-down[1]`: never show c = −1.
- Never show 2 as the answer or highlight B before `sol1-answer[0]`. Never show 9, −9 or 18 before the `variant-sol` line that says it.
- The ends are excluded: open circles at both ends of every interval.
- The curve is smooth at the origin (slope 0 from both sides): no corner there. Sample it densely (≥ 120 points), exact formula `x*Math.abs(x)`.
- Compute the hits from the formulas below, never by eye. Hit dots: filled, r ≈ 10 px, plus a chip "3 hits" / "2 hits" / "1 hit".
- Colours: curve primary `#0cc281` (left half may be a darker green); line secondary `#7b61ff`; traps `#ef4343`; interval / answer `#21c45d`.
- KaTeX, `\dfrac`, ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards. Chime at the END of each answer line.

## Figure A: tilted view (y up; one helper P in every scene)
- P(x, y) = (500 + 130x, 450 − 55y). Plot box x −3…3, y −6.8…6.8 → screen 110–890 × 76–824. Clip curve and lines to it. The axes have different scales: tick labels x = −2, −1, 1, 2 and y = −4, −2, 2, 4; no angle marks. Right panel x 930–1880.
- Curve: (−2.6, −6.76) … (−2, −4), (−1, −1), (0, 0), (1, 1), (2, 4) … (2.6, 6.76).
- Hits of y = 2x + c (left hits −1 ± √(1 − c) for 0 ≤ c ≤ 1; right hit 1 + √(1 + c) for c ≥ −1; use the half turn for negative c):
  | c | hits (x) | y-values |
  |---|---|---|
  | 0 | −2, 0, 2 | −4, 0, 4 |
  | 1/2 | −1.707, −0.293, 2.225 | −2.914, −0.086, 4.949 |
  | 1 | −1 (touch), 2.414 | −1, 5.828 |
  | 3/2 | 2.581 | 6.662 |
  | −1/2, −1, −3/2 | the negatives of the rows above | negatives |
- The line may slide smoothly (every position is a real line); the dots follow the formulas. The two left dots must meet exactly at c = 1, then vanish.

## Figure B: flattened view, g(x) = x|x| − 2x
- Same x mapping; end scale Q(x, y) = (500 + 130x, 450 − 110y), y −3…3. Zeros −2, 0, 2; hill (−1, 1); valley (1, −1); ends (±3, ±3).
- Morph in `sol2[1]`–`sol2[2]`: draw x|x| − 2tx and the line 2x + c − 2tx, t 0→1 at scale 55 (every point moves straight up or down, so x never changes), THEN stretch the y scale 55→110.
  Use c = 1/2 as the unlabelled sample line; drop dashed verticals through its three hits so the kid sees the x values stay put.

## Scenes
- **intro**: Figure A only, big, from frame 0. [0] a full grey parabola y = x² with a purple line y = x + 2 through (−1, 1) and (2, 4), chip "at most 2 hits". [1] the left half flips down to make our curve, line y = 2x with three dots, chip "3 hits!". No c value shown.
- **question**: figure left, full question card + choices row A–E on the right from the scene's first frame. [0] name line, no wordmark. [1] sweep y = x|x|; [2] sweep "exactly three points" and "a < c < b"; [3] sweep "b − a".
- **asked**: [0] chip "slope 2: fixed", the line glides up and down with an arrow; its y-axis crossing is tagged "c". [1] vertical bar beside the y-axis with blank ends "b = ?" (top) and "a = ?" (bottom).
- **try1**: pause card, question and figure still visible.
- **sol1-curve**: empty axes. [0] split at x = 0, two tinted halves. [1] draw the right half, row "x ≥ 0:  y = x · x = x²". [2] draw the left half, row "x < 0:  y = x · (−x) = −x²". [3] dot (−2, −4), row "(−2) · |−2| = (−2) · 2 = −4".
- **sol1-start**: [0] line y = 2x draws in, row "c = 0:  y = 2x". [1] dots at x = −2, 0, 2 pop on the words, chip "3 hits ✓".
- **sol1-up**: slide from c = 0 to about c = 1/2 (label "y = 2x + c"). [0] arrow at x = 0: "line above curve". [1] right dot, tag "right: 1 hit". [2] two left dots move toward each other, tag "left: 2 hits". [3] slide to the touch point; the dots merge with one soft pulse; zoom inset around (−1, −1).
- **sol1-algebra** (figure keeps the touching line; rows on the right, all left visible):
  [0] "−x² = 2x + c". [1] "0 = x² + 2x + c". [2] "x² + 2x + 1 = 1 − c", then "(x + 1)² = 1 − c". [3] mini table: "1 − c > 0 → 2 answers", "1 − c = 0 → 1 answer"; small note "x = −1 ± √(1 − c); for 0 < c < 1 the root is less than 1, so both are left of 0".
  [4] "1 − c = 0 → c = 1, x = −1", label the dot (−1, −1). [5] c = 1: two dots, "2 hits"; then slide to c = 3/2: "1 hit".
- **sol1-down**: [0] a ghost of the curve turns 180° about the origin and lands on itself. [1] line slides to c = −1; the right dots (from 0.293 and 1.707 at c = −1/2) merge at (1, −1), label "c = −1". [2] vertical c number line with open circles at −1 and 1, green between.
- **sol1-answer**: "b − a = 1 − (−1) = 2", badge B.
- **sol2**: [0] Figure A with the sample line. [1] "x|x| = 2x + c" → "x|x| − 2x = c"; morph starts, "y = c" label. [2] morph ends, dashed verticals. [3] tags "hill", "valley" (no heights yet). [4] right half lit, "x² − 2x = (x − 1)² − 1". [5] "(x − 1)² ≥ 0 → lowest: −1 at x = 1", dot (1, −1). [6] half-turn arrow, dot (−1, 1). [7] flat line sweeps up between the levels: three dots inside; two at a level, one outside. [8] green band −1…1, "1 − (−1) = 2 ✓". [9] two pills: "see the hits move → slide" / "want the ends fast → flatten".
- **traps** (one red card at a time): [0] choices row. [1] A: "b = 1", then "b − a = 1 − (−1)". [2] C: number line −1, 0, 1 with three dots "count 3" against a bar "length 2". [3] D: Figure A, c = 0, horizontal bracket from x = −2 to x = 2, "2 − (−2) = 4". [4] E: same dots (−2, −4) and (2, 4), vertical bracket, "4 − (−4) = 8".
- **variant**: card "y = 6x + c meets y = x|x| at exactly three points exactly when a < c < b. b − a = ?" with a plot (500 + 60x, 450 − 9y), x −6.2…6.2, showing the curve and y = 6x (hits at x = −6, 0, 6; y = −36, 0, 36). No hill, valley or c values.
- **try2**: pause card, variant card + plot visible.
- **variant-sol**: flattened plot x|x| − 6x at (500 + 60x, 450 − 35y), x −7…7, y −10…10; zeros −6, 0, 6; valley (3, −9); hill (−3, 9). [0] "x ≥ 0: x² − 6x". [1] "(x − 3)² − 9", dot (3, −9). [2] dot (−3, 9). [3] "9 − (−9) = 18", answer badge.
- **recap**: Figure A with the c = −1 and c = 1 lines, both touch points, green strip between them. [0] split at x = 0; [1] both touch points pulse; [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Isn't That **x²**?" (96 px, "x²" in red). Big figure on the right: the green S-shaped curve with the purple line y = 2x and three dots, plus a faint dashed grey parabola arm where x² would go on the left. No c values, no ±1, no choices.

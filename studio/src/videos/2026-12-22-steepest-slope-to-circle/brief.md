# Builder brief: 2026-12-22-steepest-slope-to-circle

Question `amc_practice_amc10_mixed_template:c4-130` (AMC 10, level 4): (x − 3)² + (y − 4)² = 4, largest y/x?
Choices: A (12 − 2√21)/5, B 4/3, C 2, D 4, **E (12 + 2√21)/5** (correct, ≈ 4.233). `verify.py` asserts every number below
(incl. the variant, answer 4/3). 60 narration lines. Line refs = `scene[i]`, 0-based, as in narration.json.
Hook pattern: **surprise** ("the leftmost point gives 4 ... other points beat four"). Sign-off "Happy solving, and see you at the next one!"
→ `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Title: "Largest y/x on a Circle: The Tangent Trick | AMC 10 Geometry". Thumb hook: **"Think It's 4?"**
(runner-up "Steepest Line to a Circle: Max y/x" + "Think It's 4?": the chosen title carries the searched words "largest y/x" + "circle"
up front; the thumb names the trap and shares no word with the title).
All maths on screen in KaTeX (`\dfrac`, ≥ 48 px). Choice lines read "Choice X: …".

## Global rules
- Never show (12 + 2√21)/5 as THE answer, ≈ 4.23, the tangent slope's value, or choice E highlighted before `sol1-answer[0]`.
  `sol1-solve[3]` shows k = (12 ± 2√21)/5 (both roots, that's the derivation) but no "answer"/E badge until `sol1-answer[0]`; "≈ 4.23" and the E badge on `sol1-answer[1]` (chime at the end of that line).
- No continuous sliding slope readout anywhere (it would pass through 4.23). The spin in `sol1-spin` = discrete steps between drawn lines; the tangent line is labelled "k = ?" until `sol1-answer`.
- The trap value 4 (leftmost point) is shown on purpose from frame 0. Never mark it as the answer.
- Colours: circle stroke primary `#0cc281`, center dot grey; origin-lines secondary `#7b61ff`; the tangent line (answer) success `#21c45d` once revealed; trap lines/points error `#ef4343`.

## Figure (maths plane, y up; ONE helper `P(x, y)` for all scenes)
- Full view: unit u = 88 px, origin at screen (260, 790): screen = (260 + 88x, 790 − 88y). Axes x from −0.5 to 6.2, y from −0.5 to 7.6
  (top y ≈ 121 px, right x ≈ 806 px). Ticks at 1…6 and 1…7 with small labels (≥ 36 px tick numbers OK; point labels ≥ 48 px).
  Right panel for equations: x 900–1880. Stage above y ≈ 860.
- Circle: center C (3, 4), radius 2 (88·2 = 176 px). Key points (all on the circle except C):
  leftmost L (1, 4), top Tp (3, 6), steep tangent point T ≈ (1.054, 4.460), shallow tangent point T' ≈ (3.986, 2.260),
  intro arc end E' = (21/17, 84/17) ≈ (1.235, 4.941).
- Lines from the origin O: draw from O to where they leave the plot box (clip to x ≤ 6.2, y ≤ 7.6):
  slope 4 (through L, exits y = 7.6 at x = 1.9), slope 2 (cuts at (1.4, 2.8) and Tp (3, 6)), slope 5 (misses; exits at x = 1.52),
  steep tangent slope 4.2330 (exits at x ≈ 1.795), shallow tangent slope 0.5670 (exits at x = 6.2, y ≈ 3.52).
  The steep tangent touches just above-right of L: at this scale T is 4.8 px right and 40 px above L, so draw L and T as clearly separate dots (r ≈ 9 px) and label L to the LEFT, T to the upper-right.
- Not misleading: slope-4 line through L is a secant (it re-enters the circle and leaves at E'), not a tangent: make sure the drawn red line visibly crosses the small arc L→E'.

## Scenes
- **intro** (figure from frame 0): axes + circle. [0] red segment O→L, label "L (1, 4)", readout chip "y/x = 4/1 = 4".
  [1] the small arc from L up to E' (the part of the circle above-left of the red line) glows (primary, thick) with a tag "y/x > 4 here"; a "?" pops near it. No tangent line yet.
- **question**: figure shrinks left (or stays), question card right: "Real numbers x and y satisfy (x−3)² + (y−4)² = 4. What is the largest possible value of y/x?"
  + choices row A–E (fully on screen by ~8 s, i.e. by `question[1]`). [0] = name line (no wordmark).
- **asked**: [0] row "4 = 2²" and a dashed radius from C to L labelled 2; [1] label C (3, 4) and "r = 2"; [2] highlight "largest y/x" in the question (Mark sweep).
- **try1**: pause card `<Countdown seconds={5}>`, question + figure still visible.
- **sol1-slope**: [0] big "y/x = slope"; [1] pick a sample point P on the circle, e.g. Tp (3, 6), draw O→P (secondary);
  [2] rise/run triangle under O→P: run 3 along x (label "run x = 3"), rise 6 up (label "rise y = 6"), "slope = 6/3 = y/x";
  [3] text "steepest line from O that still touches the circle".
- **sol1-spin**: [0] a line from O, discrete steps: slope 1 → 2 (ghost the previous one). [1] slope 2 line with its two crossing points (1.4, 2.8) and (3, 6) dotted, chip "2 points".
  [2] slope 5 line, chip "misses" (error colour), no crossing. [3] tangent line (slope 4.233) touching at T, one dot, label "tangent: k = ?"; right-angle mark at T between CT and the line.
- **sol1-sub** (right panel, one row per line, figure stays left with the tangent line):
  [0] "y = kx" and "(x − 3)² + (kx − 4)² = 4"; [1] "(x − 3)² = x² − 6x + 9"; [2] "(kx − 4)² = k²x² − 8kx + 16";
  [3] "(1 + k²)x² − (6 + 8k)x + 21 = 0" with a small side note "9 + 16 − 4 = 21". Colour a = 1 + k², b = −(6 + 8k), c = 21 (three tints) for the next scene.
- **sol1-disc**: [0] "real x ⇔ the line meets the circle"; [1] "b² − 4ac ≥ 0"; [2] "(6 + 8k)² − 84(1 + k²) ≥ 0" (4·21 = 84 side note);
  [3] "−20k² + 96k − 48 ≥ 0"; [4] "÷(−4), flip ≥ to ≤" (the sign flips visibly); [5] "5k² − 24k + 12 ≤ 0" boxed.
- **sol1-solve**: [0] "5k² − 24k + 12 = 0" (and on the figure: steep tangent and shallow tangent both drawn, both "k = ?");
  [1] "k = (24 ± √336) / 10"; [2] "336 = 16 · 21, √336 = 4√21"; [3] "k = (12 ± 2√21) / 5".
- **sol1-answer**: [0] keep the + root: "largest y/x = (12 + 2√21)/5", steep tangent line turns success green, label its slope;
  [1] "≈ 4.23 > 4" and the E badge (`Answer` with chime at the line end); the red slope-4 line stays faint beside it for comparison.
- **sol2**: [0] title "Distance from C to the line = radius"; [1] perpendicular CT drawn (length 2, right-angle mark at T);
  [2] general formula "distance from (p, q) to Ax + By + C = 0 is |Ap + Bq + C| / √(A² + B²)" (small, grey) and "line: kx − y = 0";
  [3] "|3k − 4| / √(k² + 1)"; [4] "|3k − 4| / √(k² + 1) = 2 → (3k − 4)² = 4(k² + 1)";
  [5] "9k² − 24k + 16 = 4k² + 4"; [6] "5k² − 24k + 12 = 0" with a "same!" link to Solution 1's boxed row; [7] two pills: "know the distance formula → this way" / "else → discriminant".
- **traps** (figure left, one trap card at a time on the right, each with its point + line on the figure in red and the sum on the card):
  [1] B: C (3, 4): "4/3 ≈ 1.33", tag "not on the circle" (C is the center dot); [2] C: Tp (3, 6): "6/3 = 2", then L's "4/1 = 4" next to it ("already bigger");
  [3] D: L (1, 4): "4/1 = 4"; [4] T vs L zoom inset (T higher, barely right): "4.23 > 4"; [5] A: "(12 − 2√21)/5 ≈ 0.57" at T' (3.99, 2.26) with the shallow tangent;
  [6] label the shallow tangent "smallest", the steep one "largest". Card order on screen = narration order (B, C, D, A).
- **variant**: new figure, same P() scale: circle center (4, 2), radius 2 (touches the x-axis at (4, 0)). Question card "(x − 4)² + (y − 2)² = 4. Largest y/x?"
  No tangent lines before try2 ends.
- **try2**: pause card `<Countdown seconds={5}>`.
- **variant-sol**: [0] "|4k − 2| / √(k² + 1) = 2"; [1] "(4k − 2)² = 4(k² + 1)" plus the in-between row "16k² − 16k + 4 = 4k² + 4";
  [2] "12k² − 16k = 0" (show "4k(3k − 4) = 0"); [3] k = 0: the x-axis itself is the flat tangent (touch point (4, 0) highlighted); k = 4/3: tangent at (2.4, 3.2);
  [4] answer badge "4/3" (chime at end of line).
- **recap**: [0] "y/x = slope from the origin"; [1] "steepest = tangent: distance(center, line) = radius"; [2] SignOff.

## Thumb (`<slug>-thumb`, `ThumbFrame`, chip "AMC 10 Practice")
Hook "Think It's **4**?" (96 px, the "4" in error red). Figure big on the right: axes from O, the circle (3, 4) r 2 in primary green,
the red line O→L (1, 4) with a chip "y/x = 4", and a big "?" in the small arc above-left of that line. No tangent line, no 4.23, no choices, no captions.

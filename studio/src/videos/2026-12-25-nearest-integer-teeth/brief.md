# Builder brief: 2026-12-25-nearest-integer-teeth

Question `amc_practice_amc10_mock_test_template:c1-672` (AMC 10, level 4): Let \(f(x)\) be the distance from \(x\) to the nearest integer. How many real numbers \(x\) satisfy \(f(x) = \dfrac{x}{10}\)?
Choices: A 8, B 9, **C 10** (correct), D 11, E 20.
Core trick: f is a zigzag of teeth 1/2 high; the line y = x/10 climbs past the tips at x = 5 and meets each of the five earlier teeth twice.
`verify.py` asserts every number below, incl. the variant (f(x) = x/7 → **7**), and prints all hit pixels. App-first: `"mp4": "pending"`, do NOT render video.mp4.
Line refs = `scene[i]`, 0-based. Hook pattern: **trap-first** (tempting answer 20). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Nearest relative: `2026-11-30-tent-map-three-folds` (a zigzag and a line too, but there the zigzag comes from applying f three times); reuse its plotting helpers, not its look.

Title + thumb pairs considered:
1. **"Distance to the Nearest Integer = x/10? | AMC 10 Functions" + "How Many Work?"** (chosen)
2. "Zigzag Meets a Line: How Many Hits? | AMC 10 Functions" + "Think It's 20?"
3. "f(x) = x/10: Where Do Solutions Stop? | AMC 10 Functions" + "Not 20!"
4. "Five Teeth, One Rising Line | AMC 10 Graphs" + "Missed One?"
5. "How Many x Sit x/10 From an Integer? | AMC 10 Algebra" + "Two Per Tooth?"
Chosen over #2 because it carries the words a kid would search ("distance to the nearest integer") and keeps the zigzag idea for the solution.

## Global rules
- Before `sol1-draw[0]`: never show the zigzag or the line y = x/10. Intro, question, asked and try1 use the number line (Figure N).
- Never show a hit count of 10, a running total that reaches 10, or highlight C before `sol1-first[3]`. The choices row may show all five values, unmarked. Per-tooth chips "2 hits" are fine; no total in `sol1-count`.
- Never show x/7's zero-to-tip picture, 3.5 as the stop, or 7 as a count before the `variant-sol` line that says it.
- Never mark a hit at x = 1, 2, 3, 4 or 5: there the graph is at 0 and the line is above it.
- Compute dots from the formulas, never by eye. x- and y-axes have very different scales: always show the tick labels, never an angle mark.
- Colours: zigzag primary `#0cc281`; line secondary `#7b61ff`; hits dark `#333` with white ring; traps `#ef4343`; answer `#21c45d`.
- KaTeX, `\dfrac`, ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards. Chime at the END of each answer line.

## Figure N (number line)
- x → px 240 + 230x, line at py 600, ticks and labels 0…6 below it. Dot at x, and a green bar on the line from x to the nearest integer, tagged "f(x)". When the dot passes a half, the bar jumps to the other integer.

## Figure A (the graph, full width, y up)
- P(x, y) = (240 + 230x, 760 − 800y), x from −0.7 to 6.3. x tick labels 0…6 at py ≈ 815; y ticks 0 and 1/2 (py 360), with a faint dashed level line at 1/2. Rows and chips go above py 260.
- f: corners at every integer (py 760) and half-integer (py 360). At the left edge f(−0.7) = 0.3.
- Line y = x/10: (−0.7, −0.07) → (6.3, 0.63), i.e. px (79, 816) → (1689, 256). It reaches the 1/2 level at x = 5 → (1390, 360).
- Hits (x → px, py), "up" side x = 10m/9 and "down" side x = 10m/11:
  | tooth | first hit | second hit |
  |---|---|---|
  | 1 | 0 → (240, 760) | 10/11 → (449.1, 687.3) |
  | 2 | 10/9 → (495.6, 671.1) | 20/11 → (658.2, 614.5) |
  | 3 | 20/9 → (751.1, 582.2) | 30/11 → (867.3, 541.8) |
  | 4 | 10/3 → (1006.7, 493.3) | 40/11 → (1076.4, 469.1) |
  | 5 | 40/9 → (1262.2, 404.4) | 50/11 → (1285.5, 396.4) |
- Tooth 5's hits are only 23 px apart: dots r ≤ 8, plus a zoom inset, 10× across and 3× up (source x 4.4–4.6, y 0.40–0.51; tip (4.5, 0.5), line at (4.5, 0.45)). Put the inset at top left (px 260–760, py 60–330), over empty space; hide the header row while it is up.

## Scenes
- **intro**: Figure N from frame 0, the dot gliding right with its bar shrinking and growing. [0] a card "20" pops, red strike on "wrong". [1] a "stop?" flag slides along the line without settling at any number.
- **question**: full question card (verbatim, KaTeX) + choices row A–E from the scene's first frame, Figure N small below. [0] sweep "distance from x to the nearest integer"; [1] sweep "f(x) = x/10" and "How many"; [2] choices light up in turn; [3] name line, no wordmark.
- **asked**: [0] pulse the integer ticks, the number line slides right 460 px and −1, −2 appear at the left ("…, −2, −1, 0, 1, 2, …"). [1] dot at x = 2.3, bar from 2 to 2.3, row "f(2.3) = 0.3". [2] row "x/10 = 0.23", then "0.3 ≠ 0.23 ✗"; pill "Count every x with f(x) = x/10".
- **try1**: pause card with the question visible.
- **sol1-draw** (Figure A): [0] empty axes, pill "Draw a picture". [1] dots at (0,0), (1,0) … (6,0). [2] trace the rise from (0,0) to (1/2, 1/2), chip "nearest: 0". [3] trace the fall to (1,0), chip "nearest: 1". [4] copy the tooth along, left and right. [5] the dashed 1/2 level lights up, pulse the tips.
- **sol1-stop**: [0] draw the line from (0,0), label "y = x/10". [1] extend it left below the axis, tint the left side, chip "f(x) ≥ 0, line < 0: no hits". [2] dot on the line at (5, 1/2), row "5/10 = 1/2". [3] small mark at (5, 0), then grey out everything right of 5, chip "line above every tip".
- **sol1-count**: [0] number the teeth 1–5, spotlight tooth 2. [1] at x = 1: tooth 0, line 1/10, tag "below". [2] tip tag "above", then the hit at 10/9 pops. [3] at x = 2: tag "below", then the hit at 20/11 pops. [4] the two straight sides glow in turn, chip "2 hits". [5] four hits pop in teeth 3 and 4 with their "2 hits" chips, then the inset opens on tooth 5. [6] inset labels "tip 10/20" and "line 9/20". [7] both hits pop in the inset and on the graph, chip "2 hits".
- **sol1-first**: [0] spotlight tooth 1, dot at (0,0), row "f(0) = 0 = 0/10". [1] trace up, then down; hit at 10/11, chip "2 hits". [2] row "5 teeth × 2 hits" with no result. [3] "= 10", badge C.
- **sol2** (rows on the right, px 980–1880; small number line on the left with m in the middle and x on one side): keep the final rows on screen for the counting.
  [0] tag "m = nearest integer". [1] x right of m, "x − m = x/10". [2] "10x − 10m = x", "9x = 10m", "x = 10m/9". [3] x left of m, "m − x = x/10", "10m − 10x = x", "10m = 11x", "x = 10m/11".
  [4] "10m/9 − m = m/9" and "m − 10m/11 = m/11". [5] "0 ≤ distance ≤ 1/2". [6] "m/9 ≤ 1/2 → m = 0, 1, 2, 3, 4" (note "5/9 > 1/2 ✗"), values "0, 10/9, 20/9, 10/3, 40/9", chip "5". [7] "m/11 ≤ 1/2 → m = 1, 2, 3, 4, 5" (note "6/11 > 1/2 ✗", a struck 0 tagged "already counted"), values "10/11, 20/11, 30/11, 40/11, 50/11", chip "5".
  [8] "5 + 5 = 10 ✓". [9] two pills: "just the count → draw" / "exact numbers → solve".
- **traps** (one red card at a time beside Figure A): [0] choices row. [1] E: "10 teeth × 2 = 20", grey the teeth past 5. [2] B: "10 − 1 = 9", ring (0,0). [3] D: "10 + 1 = 11", ring (0,0) with two tally marks, one crossed out. [4] A: "4 teeth × 2 = 8", ring tooth 5 with the zoom inset.
- **variant**: card "f(x) = distance from x to the nearest integer. How many real numbers x satisfy f(x) = x/7?" [1] a magnifier icon, no graph.
- **try2**: pause card, variant card visible.
- **variant-sol** (Figure V): Q(x, y) = (240 + 330x, 760 − 800y), x from −0.4 to 4.6, line y = x/7. [0] draw teeth and line, row "3.5/7 = 1/2". [1] pulse the tip (3.5, 1/2) at (1395, 360), single dot, chip "1 hit"; the line is above the rest of the graph from there on. [2] hits 0 (240, 760), 7/8 (528.8, 660), 7/6 (625, 626.7), 7/4 (817.5, 560), 7/3 (1010, 493.3), 21/8 (1106.2, 460); chips "2, 2, 2", row "3 × 2 = 6". [3] "6 + 1 = 7", answer badge.
- **recap**: Figure A with all hits. [0] pulse (5, 1/2) on the line and the dashed tip level. [1] teeth light up one by one, one ring per hit. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "How Many **Work?**" (96 px, "Work?" in red). Big figure on the right: a number line from 2 to 3 with labelled integer ticks, a dot at x = 2.3 and a thick green bar from 2 to the dot, tagged "f(x)". No zigzag and no line y = x/10 (they give the method away), no 20, no choices.

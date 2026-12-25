# Builder brief: 2026-12-25-tilt-line-into-the-v

Question `amc_practice_amc10_algebra_template:c1-388` (AMC 10, level 4).
Prompt: The equation \(|x - 3| = ax + 1\) has exactly two real solutions when \(p < a < q\). What is \(q - p\)?
Choices: A 2/3, **B 4/3** (correct: p = −1/3, q = 1), C 5/3, D 7/3, E 8/3.
Core trick: y = ax + 1 always goes through (0, 1); tilt it against the V y = |x − 3|: two hits between "through the corner (3, 0)" and "parallel to the right arm".
Variant: |2x − 8| = ax + 2 → p = −1/2, q = 2 → **5/2**.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts every number below.
Line refs = `scene[i]`, 0-based. Hook pattern: **guess first** (tilt further up or down?), paid off at `sol1-up[4]`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.
Nearest relative: `2026-12-24-absolute-graph-two-hits` (line through the origin, three absolute values). Different graph, pin and second solution; its helpers may be worth copying.

Title + thumb pairs considered:
1. **"|x − 3| = ax + 1: Exactly 2 Solutions? | AMC 10 Algebra" + "Tilt Which Way?"** (chosen)
2. "One Line, One V: Two Hits? | AMC 10 Absolute Value" + "Tilt Which Way?"
3. "How Far Can This Line Tilt? | AMC 10 Algebra" + "Up or Down?"
4. "Absolute Value Equation, 2 Answers | AMC 10 Algebra" + "Find Every a"
5. "2/3 or 4/3? The Minus Sign Trap | AMC 10 Algebra" + "Which Tilt?"
#1 beats #2 because a kid searches the equation itself, and the thumb adds the picture the title lacks.

## Global rules
- Before `sol1-down[3]`: never show slope −1/3. Before `sol1-up[2]`: never show slope 1 for the tilting line (the arm's "slope 1" label at `sol1-graph[2]` is fine).
- Never show 4/3 as the answer, or highlight B, before `sol1-answer[2]`. The plain choice row is fine.
- `intro`: show up and down arrows with "?" only; never the two limiting lines.
- No sliding slope readout. Tilt in steps between the listed slopes, leaving one faint ghost, and label each slope with `\dfrac`. Rotate about the pin; compute hits from the formula: left x = 2/(1 + a), right x = 4/(1 − a).
- p and q are excluded: open circles wherever the interval is drawn.
- Hit dots: filled, r ≈ 10 px, plus a chip "0 hits" / "1 hit" / "2 hits". The pin is a small gold diamond (NOT a hit).
- Colours: V primary `#0cc281`; line secondary `#7b61ff`; traps `#ef4343`; final range / answer `#21c45d`.
- Maths in KaTeX, `\dfrac`, ≥ 48 px, doubled backslashes in JS strings. Rows end before x ≈ 1880, stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figure (y up, EQUAL scales; one helper P in every scene)
- P(x, y) = (290 + 72x, 640 − 72y). Window x −3…8.5, y −1.5…6 (screen x 74–902, y 208–748). Clip all lines to it. Right panel x 960–1880. Ticks x = 1…8 and y = 1…5.
- V: (−3, 6) → (3, 0) → (8.5, 5.5). Pin (0, 1).
- Lines y = ax + 1, their hits, and where they leave the window:
  | a | hits | ends |
  |---|---|---|
  | 0 | (2, 1), (4, 1) | (−3, 1), (8.5, 1) |
  | −1/6 | (2.4, 0.6), (24/7, 3/7) ≈ (3.43, 0.43) | (−3, 1.5), (8.5, −0.42) |
  | −1/3 | (3, 0) only | (−3, 2), (7.5, −1.5) |
  | −1/2 | none | (−3, 2.5), (5, −1.5) |
  | −2/3 | none | (−3, 3), (3.75, −1.5) |
  | −2 | (−2, 5) only | (−2.5, 6), (1.25, −1.5) |
  | 1/3 | (1.5, 1.5), (6, 3) | (−3, 0), (8.5, 3.83) |
  | 1/2 | (4/3, 5/3), (8, 5) | (−3, −0.5), (8.5, 5.25) |
  | 1 | (1, 2) only | (−2.5, −1.5), (5, 6) |
  | 2 | (2/3, 7/3) only | (−1.25, −1.5), (2.5, 6) |
  | 7/3 | (3/5, 12/5) only | (−15/14, −1.5), (15/7, 6) |
- Variant figure: P2(x, y) = (240 + 66x, 770 − 66y), window x −1…8, y −1…8. V: (0, 8) → (4, 0) → (8, 8). Pin (0, 2).
  Slope −1/2: (−1, 2.5) → (6, −1), hit (4, 0) only. Slope 2: (−1, 0) → (3, 8), hit (1.5, 5) only.

## Scenes
- **intro**: from frame 0 axes, V, flat line, pin. [0] dots pop at (2, 1), (4, 1), chip "2 hits". [1] curved arrows up and down at the line's right end, each with "?".
- **question**: figure left; the full question card and choices A–E on the right from the scene's first frame. [0] name line, no wordmark. [1] sweep the equation. [2] sweep "exactly two real solutions" and "p < a < q". [3] sweep "q − p".
- **asked**: [0] pulse the letter a in the equation, chips "some a: 2 solutions" / "other a: not 2". [1] an a-number line with blank ends "p = ?" and "q = ?" and a bracket "q − p" over the gap.
- **try1**: pause card, question and figure visible.
- **sol1-graph**: start with empty axes. [0] panel rows "y = |x − 3|" (green) and "y = ax + 1" (purple), "meet = solution". [1] point 3 marked on the x-axis, sample x = 5 with a distance bar of 2, then "x = 3: distance 0", dot (3, 0). [2] step marks "1 right, 1 up" on both sides of the corner; draw the V; labels "slope 1" (right arm) and "slope −1" (left arm). [3] panel "x = 0: a·0 + 1 = 1", pin drops at (0, 1). [4] label "(0, 1)"; flat line, then slopes 1/3 and −1/6 as ghosts through the pin.
- **sol1-down**: [0] flat line, "a = 0", dots, x-values 2 and 4, "2 hits". [1] step to −1/6; both dots move toward the corner (small arrows). [2] line through the corner, one dot, dashed run 3 / rise −1 triangle from the pin: "3 right", "1 down". Slope not written yet. [3] "slope = −1/3", "1 hit", open circle at −1/3 on the a-line. [4] slope −1/2, "0 hits", small arrow at (3, −1/2) under the corner. [5] slope −2, dot (−2, 5), "1 hit"; tag "behind the pin". [6] row "p = −1/3" stays.
- **sol1-up**: [0] flat, then 1/3, then 1/2; the right dot goes 4 → 6 → 8. [1] step marks "arm: 1 up", "line: only 1/2 up" for one step right. [2] slope 1, "∥" marks on line and right arm; panel "line: x + 1", "arm: x − 3", "gap: 4 always"; vertical gap bars of 4 at x = 4 (5 to 1) and x = 5 (6 to 2). [3] slope 2, only the left dot, "1 hit". [4] row "q = 1", open circle at 1; two bars from 0 on the a-line: "up: 1", "down: 1/3".
- **sol1-answer**: [0] green wedge between the limiting lines, a slope-1/3 sample with both dots; small check "above (3, 0)". [1] "q − p = 1 − (−1/3) = 1 + 1/3". [2] "= 4/3", badge B, chime at the end of the line.
- **sol2** (equations left, two bars on one a-axis from −3 to 2 on the right; small V thumbnail with the active arm lit):
  [0] two headers "x ≥ 3" / "x < 3". [1] "x − 3 = ax + 1". [2] "x − ax = 4", "(1 − a)x = 4", "x = 4/(1 − a)"; side note "a = 1: 0 = 4, no solution". [3] "4/(1 − a) ≥ 3". [4] "0 < 1 − a ≤ 4/3", with "4 ÷ 4/3 = 3" as the reason. [5] "−1/3 ≤ a < 1"; bar 1, closed at −1/3, open at 1. [6] "|x − 3| = 3 − x". [7] "3 − x = ax + 1", "2 = (1 + a)x", "x = 2/(1 + a)"; side note "a = −1: 2 = 0, no solution". [8] "1 + a > 0: 2/(1 + a) < 3, so 1 + a > 2/3", with "2 ÷ 2/3 = 3". [9] "a > −1/3"; bar 2, open at −1/3, arrow right. [10] "1 + a < 0: x < 0 < 3 ✓", "a < −1"; second piece of bar 2, open at −1, arrow left. [11] overlap shaded green, open at −1/3 and 1, "1 − (−1/3) = 4/3 ✓". [12] two pills "can draw it → tilt" / "want proof → cases".
- **traps** (figure left, one card at a time on the right):
  [0] A: "1 − 1/3 = 2/3", the missing minus sign in red. [1] a-line with 0 marked: p left of 0, bracket 0…1 = 1, "gap > 1". [2] C: "1 − (−2/3) = 5/3", slope −2/3 line, "0 hits". [3] D: "2 − (−1/3) = 7/3", slope-2 line, "1 hit". [4] E: "7/3 − (−1/3) = 8/3", slope-7/3 line, "1 hit".
- **variant**: card "|2x − 8| = ax + 2 has exactly two real solutions when p < a < q. q − p = ?" plus bare axes. No V, pin or slopes yet (they are the method).
- **try2**: pause card with the card.
- **variant-sol**: [0] "2x − 8 = 0, x = 4", corner (4, 0), draw the V. [1] pin (0, 2), triangle "4 right", "2 down", "p = −2/4 = −1/2". [2] step mark "1 right, 2 up" on the right arm, slope-2 line with "∥" marks, "q = 2". [3] "2 − (−1/2) = 5/2", answer badge, chime at the end of the line.
- **recap**: first figure, green wedge between slopes −1/3 and 1. [0] pulse the corner line, then the parallel line with "∥". [1] chips "x ≥ 3 ?" and "x < 3 ?" with ticks. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Tilt Which **Way?**" (96 px, last word red). Big figure: thick green V, flat purple line with its two dots and the gold pin, big curved arrows up and down at the line's right end. No limiting lines, no slopes, no choices, no 4/3.

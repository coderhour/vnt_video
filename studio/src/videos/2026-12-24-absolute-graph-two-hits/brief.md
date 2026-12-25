# Builder brief: 2026-12-24-absolute-graph-two-hits

Question `amc_practice_amc10_algebra_template:c6-074` (AMC 10, level 4): y = mx meets y = |x−1| + |x−3| + |x−5| in exactly two points exactly when a < m < b. b − a = ?
Choices: A 4/5, B 3/2, C 5/3, **D 9/5** (correct: a = 6/5, b = 3), E 9/4. `verify.py` asserts every number below, incl. the variant (4/3).
Line refs = `scene[i]`, 0-based. Hook pattern: **guess first** (more hits or fewer?), paid off at `sol1-top[3]`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

Title + thumb pairs considered:
1. **"Absolute Value Graph: Hit It Twice! | AMC 10 Algebra" + "Too Steep?"** (chosen)
2. "Which Slopes Hit Exactly Twice? | AMC 10 Algebra" + "Too Steep?"
3. "Spin the Line: Two Hits or One? | AMC 10 Algebra" + "Guess First!"
4. "Three Absolute Values, One Line | AMC 10 Algebra" + "Two Hits?"
5. "The Lowest Point Is a Trap | AMC 10 Algebra" + "Think It's 5/3?"
Chosen over #2 because it opens with the searched words "absolute value graph"; the thumb asks the hook's question without repeating a title word.

## Global rules
- Before `sol1-spin[4]`: never show slope 6/5. Before `sol1-top[2]`: never show 3 as the high end (the arm's "+3 per step" in `sol1-graph[1]` is fine).
- Never show 9/5 as the answer or highlight D before `sol1-answer[0]`. No choice values on the figure before `traps`, except slope 3/2 on the first line (label it only "y = mx" until `traps[3]`).
- In `intro`, do NOT show the hit count or dots for the slope-4 line: "?" only. The count comes at `sol1-top[3]`.
- No sliding slope readout. Spin the line in discrete steps between the listed slopes, leaving a faint ghost; label each slope as `\dfrac`.
- Endpoints a and b are open (excluded): open circles wherever the interval is drawn.
- Hit dots: filled, r ≈ 10 px, plus a chip "0 hits" / "1 hit" / "2 hits".
- Colours: graph primary `#0cc281`; spinning line secondary `#7b61ff`; traps `#ef4343`; final range / answer `#21c45d`.
- Maths in KaTeX, `\dfrac`, ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figure (y up; ONE helper P(x, y) in every scene)
- P(x, y) = (150 + 100x, 800 − 56y). The axes use different scales: label ticks x = 1…7 and y = 2, 4, …, 12. Parallel lines stay parallel; do not put angle marks or claim equal scales.
- Plot box x −0.6…7.2, y −0.6…12; clip lines to it (screen x 90–870, y 128–834). Right panel x 920–1880.
- Graph pieces: 9 − 3x (x ≤ 1), 7 − x (1…3), x + 1 (3…5), 3x − 9 (x ≥ 5). Draw through (−0.6, 10.8), (1, 6), (3, 4), (5, 6), (7, 12). Symmetric about x = 3.
- Lines from the origin and their hits:
  | slope | hits | exits the box at |
  |---|---|---|
  | 0, 1/2, 3/4 | none | right edge: (7.2, 0), (7.2, 3.6), (7.2, 5.4) |
  | 6/5 | (5, 6) only | (7.2, 8.64) |
  | 5/4 | (4, 5) and (36/7, 45/7) ≈ (5.14, 6.43) | (7.2, 9) |
  | 4/3 | (3, 4) and (27/5, 36/5) | (7.2, 9.6) |
  | 3/2 | (2.8, 4.2) and (6, 9) | (7.2, 10.8) |
  | 2 | (7/3, 14/3) and (9, 18), the second OFF the plot | (6, 12) |
  | 3 | (1.75, 5.25) only | (4, 12) |
  | 4 | (1.4, 5.6) only | (3, 12) |
  Draw every line a little past the origin (to x = −0.2) so it visibly goes through it.

## Scenes
- **intro**: frame 0 has axes, graph, and the slope-3/2 line. [0] dots pop at (2.8, 4.2) and (6, 9), chip "2 hits". [1] the line steps to slope 4 (ghost the old one), label "slope 4", chips "more?" / "fewer?"; no dots on it.
- **question**: figure left with the slope-3/2 line; full question card + choices row A–E on the right from the scene's first frame. [0] name line, no wordmark. [1] sweep the formula; [2] sweep "exactly two points" and "a < m < b"; [3] sweep "b − a".
- **asked**: [0] chip "m = slope"; [1] an m number line with two blank ends "low end ?" and "high end ?", and "high − low".
- **try1**: pause card, question and figure still visible.
- **sol1-graph**: start with empty axes, draw the pieces on their lines. [0] under the x-axis mark points 1, 3, 5 and a sample x with three distance bars. [1] sample x = 6: bars 5, 3, 1, all with "grows"; draw the right arm, step mark "1 right, 3 up". [2] sample x = 4: bars 3 and 1 grow, 1 shrinks, "+1 +1 −1 = +1"; draw (3,4)–(5,6). [3] draw the two left pieces, dashed mirror line x = 3, slopes "−3" and "−1". [4] (1, 6): "0 + 2 + 4 = 6". [5] (3, 4): "2 + 0 + 2 = 4"; (5, 6): "4 + 2 + 0 = 6". The pieces may be drawn at correct height from the start; corner labels appear only on [4]–[5].
- **sol1-spin**: [0] origin dot pulses, line at slope 3/2 swings about it. [1] slope 0 then 1/2, "0 hits". [2] panel "first touch = smallest y/x" with a rise/run triangle to a sample graph point (1, 6), "y/x = 6/1". [3] dashed O→(3, 4), "4/3". [4] dashed O→(5, 6), "6/5"; panel "6/5 < 4/3" (18/15 < 20/15). [5] zoom inset at (5, 6): left arrow "graph drops 1, line drops 6/5", right arrow "graph climbs 3, line climbs 6/5". [6] solid slope-6/5 line, one dot, "1 hit".
- **sol1-two**: [0] slope-5/4 line in a zoom inset around (5, 6), arrow "corner is below the line". [1] step to slope 3/2 for a clear view; tag the graph "above" / "below" / "above" left to right; dots on the two crossings, "2 hits". [2] caption-side note "bends upward: at most 2 hits", with slopes −3, −1, 1, 3 lit along the pieces.
- **sol1-top**: [0] right arm glows, "+3 per step". [1] slope-2 line; arrow off the top of the plot, note "they meet at x = 9" (9, 18 is outside the plot: say so, don't draw it inside). [2] slope-3 line and the arm: panel rows "line: 3x", "arm: 3x − 9", "gap: 9 always"; "∥" marks on both. (A vertical gap arrow would not fit: at x = 5 the line is already at y = 15.) [3] slope 3 with its one dot (1.75, 5.25), then slope 4 with (1.4, 5.6), "1 hit", chip "fewer!". [4] dashed downhill lines slope −2 ("0 hits") and slope −4 ("1 hit, far left", it meets the arm at x = −9, off the plot). [5] number line with open circles at 6/5 and 3, green between them.
- **sol1-answer**: "3 − 6/5 = 15/5 − 6/5 = 9/5", badge D, chime at the end of the line.
- **sol2** (panel left, bars right; replace the big figure with a thumbnail of the graph whose active piece lights up):
  [0] four pieces listed with x-ranges. [1] "3x − 9 = mx". [2] "(3 − m)x = 9", "x = 9/(3 − m) ≥ 5" (x is positive so 3 − m > 0). [3] "9 ≥ 15 − 5m", "m ≥ 6/5", and "m < 3"; bar 1 on the m-axis: closed at 6/5, open at 3. [4] "x + 1 = mx, x = 1/(m − 1)", 3 ≤ x ≤ 5, bar 6/5…4/3. [5] "7 − x = mx, x = 7/(m + 1)", 1 ≤ x ≤ 3, bar 4/3…6. [6] "9 − 3x = mx, x = 9/(m + 3)", x ≤ 1, bar 6 → right arrow, and a separate grey bar m < −3 "1 hit". The last three bars sit end to end on ONE second row (where they join, it is one shared corner, not two hits). [7] overlap of row 1 and row 2 shaded green, 6/5…3. [8] open circle at 6/5 with "both hits = (5, 6)"; "3 − 6/5 = 9/5 ✓". [9] two pills: "good sketch → spin" / "want proof → pieces". m-axis from −4 to 7.
- **traps** (figure left, one card at a time on the right, in this order):
  [1] C: low end 4/3 from (3, 4): "3 − 4/3 = 5/3". [2] slope-5/4 line, dots (4, 5) and (5.14, 6.43), "2 hits", "5/4 < 4/3". [3] B: "3 − 3/2 = 3/2", the slope-3/2 line from the intro, "already 2 hits, so slopes below it work too". [4] E: "3/4 = run/rise, flipped", "3 − 3/4 = 9/4", slope-3/4 line, "0 hits". [5] A: high end 2: "2 − 6/5 = 4/5", slope-2 line, "hits at x = 7/3 and x = 9".
- **variant**: card "y = |x − 2| + |x − 6|, y = mx meets it in exactly two points exactly when a < m < b. b − a = ?" plus the graph: (−0.6, 9.2), (2, 4), (6, 4), (7.2, 6.4). No origin line, no corner labels yet.
- **try2**: pause card, card + graph visible.
- **variant-sol**: [0] label (2, 4) and (6, 4), "0 + 4 = 4", "4 + 0 = 4". [1] O→(6, 4), "4/6 = 2/3" (O→(2, 4) in grey, "4/2 = 2", steeper). [2] right arm "2x − 8", "+2 per step"; slope-2 line parallel to it. [3] "2 − 2/3 = 4/3", answer badge, chime at the end of the line.
- **recap**: first graph with the slope-6/5 and slope-3 lines, green wedge between them. [0] "low end = smallest y/x"; [1] "high end = slope of the last arm"; [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Too **Steep**?" (96 px, "Steep" in red). Big figure on the right: the green graph, faint purple slope-3/2 line with two dots, bold red slope-4 line from the origin with a "?" beside it. No 6/5, no 9/5, no choices.

# Builder brief: 2026-12-22-three-valleys-one-point

Question `amc_practice_amc10_mock_test_template:c2-098` (AMC 10, level 5). Answer **336 (choice B)**, at x = y = 7.
F(x, y) = Σ_{k=1}^{20} (|x − k| + |y − k| + |x + y − k|). Choices: A 330, B 336, C 338, D 342, E 390.
`verify.py` asserts every number below. 60 lines, hook pattern: **surprise** (assigned; fits).
Write G(s) = Σ_{k=1}^{20} |s − k| on screen as "distance sum" (words), or as the KaTeX sum; never invent other notation in narration.

## Global rules
- Never show 7, 14, 112 or 336 as the best spot/value before `sol1-forty` line 3 (counting to the middle). 336 itself not before `sol1-value` line 2 (the reveal; chime at the END of that line).
- The number-line scale: one shared NumberLine component, x from 0 to 21, ticks at every whole number, labels at 0, 5, 10, 15, 20 (plus the label being discussed). Keep it above y ≈ 860.
- Houses = green dots (`#0cc281`) at 1..20. Halves (k/2) = purple dots (`#7b61ff`) on a second row at the SAME x scale, at 0.5, 1, …, 10.
- Walker pins: x = green pin, y = teal/green outline pin, x + y = purple pin. Labels in their own slots (≥ 48 px).
- Trap red `#ef4343`, success `#21c45d`. All KaTeX ≥ 48 px; use `\dfrac` if any fraction.
- In sol1-forty, don't animate t sliding through values with a live total readout (it would pass through 336).

## Scenes
**intro** (figure on screen from frame 0): the number line 1..20 with houses. L0: a gold marker at 10.5 labelled "middle = 10.5". L1: three pins x, y, x + y drop toward it; a red "NOT here" cross over the 10.5 marker. No value of F shown.

**question**: question card top: "For real x, y: F(x, y) = Σ_{k=1}^{20} ( |x − k| + |y − k| + |x + y − k| ). Smallest F?" (full question by ~8 s). L1: the three terms highlight one by one (green, green-outline, purple) matching the pins. L4–5: choice chips A–E light up as read (A 330, B 336, C 338, D 342, E 390). Keep the number line small under the card.

**asked**: L0: on the number line, x pin at some neutral spot (e.g. x = 4) and k = 9: a bracket "|x − k| = distance". L1: "60 distances" chip: "20 + 20 + 20 = 60"; goal pill "make the total as small as possible".

**try1**: PauseCard, Countdown seconds = 5, question + choices visible.

**sol1-street**: L0: houses 1..20 (house icons or dots) on the line, a walker pin. L1: the pin wanders (step dot to dot, no total readout). L2: arcs pairing 1–20, 2–19, 3–18 … 10–11 drawn outside-in (nested brackets). L3: with the pin between 3 and 18, the 3–18 bracket glows "cost = 15 = the gap"; move the pin outside (to 2) and that pair shows "more than 15" in red. L4: pin sits between 10 and 11 (shade [10, 11] gold); show "9 + 8 + … + 1 = 45" left and "1 + 2 + … + 10 = 55" right (at pin = 10) → "45 + 55 = 100".

**sol1-clash**: three small mini number lines stacked (x, y, x + y), each with its "best: 100" band at [10, 11]. L0: three "100" chips, then a red "not all at once!". L1: put x = 10 and y = 10 → the x + y pin flies to 20, far right of the third line's band; chip "19 + 18 + … + 1 = 190" in red. Totals row: "100 + 100 + 190 = 390" can appear (390 is a trap value, allowed here, red).

**sol1-sym**: L0: "F(x, y) = F(y, x)" with x and y swapping places (arrow swap). L1: plot the valley G(s) for s in [0, 21]: piecewise-linear convex graph (compute exactly, corners at whole numbers; G(10)=G(11)=100, G(0)=G(21)=210). L2: two points on the graph at a = 4 and b = 16 (G(4)=142, G(16)=130): chord between them, midpoint m = 10 on the graph (G(10)=100) sits BELOW the chord midpoint (136). Label "midpoint height ≤ average height". L3: a pair (x, y) = (4, 16) → both become 10 (arrows meeting); "x + y = 20 stays" chip; "F can't go up". (These example numbers only illustrate convexity; don't claim they are optimal.) L4: big "x = y = t".

**sol1-forty**: L0: KaTeX "|2t − k| = 2 · |t − k/2|". L1: KaTeX "F = 2 × (distance from t to 40 points)"; green row 1..20 and purple row 0.5, 1, …, 10 appear (two rows, same scale). L2: "middle of 40 points" label. L3: count up from the left, numbering points 1, 2, 3 … through all points below 7 (six green: 1–6, thirteen purple: 0.5–6.5) with a counter "6 + 13 = 19". L4: the two points at 7 (green 7, purple 14/2) glow gold, numbered 20 and 21. L5: t = 7 marker; "x = y = 7, x + y = 14".

**sol1-value**: L0: from 7 on the green row: left brace "6 + 5 + … + 1 = 21", right brace "1 + 2 + … + 13 = 91", total "112". L1: second line for x + y = 14: left "13 + … + 1 = 91", right "1 + … + 6 = 21", "112". L2: "112 + 112 + 112 = 3 × 112 = 336", Answer badge B 336 (chime at line end).

**sol2-corners**: L0: the 2D idea, kept simple: a small square xy-grid (0..20) with faint lines x = whole, y = whole, x + y = whole (the corner lines); dots where they cross. L1: "lowest point at whole-number x, y". L2: shade the region x ≥ 0, y ≥ 0, x + y ≤ 20 (triangle) — "past it never helps". L3–4: number line with s, two braces: "1 + 2 + … + (s − 1)" left, "1 + 2 + … + (20 − s)" right. L5: "(s − 1)s/2 + (20 − s)(21 − s)/2 = s² − 21s + 210" (two rows: the halves sum row, then the tidy result).

**sol2-square**: right panel algebra rows, one idea per row:
- L0: "F = x² + y² + (x + y)² − 42(x + y) + 630": small notes "−21x − 21y − 21(x + y) = −42(x + y)" and "3 × 210 = 630".
- L1: "fixed sum: 7² + 7² = 98 < 6² + 8² = 100".
- L2: "x = y = t: F = 6t² − 84t + 630" (show "t² + t² + 4t² = 6t²", "−42 · 2t = −84t").
- L3: "F = 6(t − 7)² + 336" (show "6 · 49 = 294, 630 − 294 = 336").
- L4: "(t − 7)² ≥ 0 ⇒ F ≥ 336", t = 7 highlight green.
- L5: two small pills "formulas → Solution 2", "see the middle → Solution 1".

**traps** (one red card per choice, sums on the card):
- L0–1: E 390: mini line with x = y = 10, x + y = 20; card "100 + 100 + 190 = 390".
- L2: D 342: card "x = y = 6: 120 + 120 + 102 = 342" and "x = y = 8: 106 + 106 + 130 = 342".
- L3: C 338: card "x = 7, y = 6: 112 + 120 + 106 = 338".
- L4: A 330: card "below the floor: 6(t − 7)² + 336 ≥ 336".

**variant**: card "Same F, k = 1 to 14. Smallest F?" No choices.
**try2**: PauseCard, seconds = 5.
**variant-answer**: L0: green row 1..14, purple row 0.5..7 (28 points). L1: count "4 + 9 = 13" below 5, points 14 and 15 gold at 5 (green 5, purple 10/2). L2: "x = y = 5, x + y = 10". L3: "from 5: 10 + 45 = 55", "from 10: 45 + 10 = 55". L4: "3 × 55 = 165", Answer badge (chime at line end).

**recap**: L0: "symmetry → x = y"; L1: "stand at the middle of the combined list"; L2: `<SignOff text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`)
Chip "AMC 10 Practice". Hook (96 px): "Think It's 390?" with "390" in red. Figure: the number line 1..20 (green house dots) with the three pins at the TRAP spots: x and y at 10 (stacked pins), x + y at 20, all tinted red, and the F formula "Σ |x−k| + |y−k| + |x+y−k|" big above the line. Never 7, 14 or 336.
Title: "60 Distances, One Best Spot | AMC 10 Absolute Value" (shares no key word with the thumb hook).
Pairs considered: (1) "60 Distances, One Best Spot | AMC 10 Absolute Value" / "Think It's 390?"; (2) "Not the Middle?! Minimize F(x, y) | AMC 10 Algebra" / "Where's the Bottom?"; (3) "Why x = 10 Is a Trap | AMC 10 Absolute Value" / "Smallest F?"; (4) "Three Sums of |x − k|: The Minimum | AMC 10 Algebra" / "Not 10.5?"; (5) "Minimize 60 Absolute Values | AMC 10 Algebra" / "Middle? Nope."
Chosen (1): a number from the problem plus a concrete promise, "Absolute Value" carries the search words (query test: "AMC 10 absolute value minimum", "minimize sum of absolute values two variables", "sum of distances median"), and the thumb names the real trap; (3) gave away that the middle fails.

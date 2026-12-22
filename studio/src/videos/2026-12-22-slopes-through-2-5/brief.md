# Builder brief: 2026-12-22-slopes-through-2-5

Question `amc_practice_amc10_mixed_template:c1-571` (AMC 10, level 4). Answer **14 (choice B)**. Choices: A 13, B 14, C 15, D 16, E 28.
`verify.py` asserts every number below (incl. the variant, answer 30). 60 narration lines.
Hook pattern: real-world setup (two crossing roads = the axes, a fence through a tree = the line). Sign-off "Happy solving!".
Title: "Lines Through (2, 5): Triangle Area ≤ 20? | AMC 10 Geometry". Thumb hook: **"How Many Slopes?"**
(runner-up "Think It's 16? Lines Through (2, 5)" + thumb "Slopes vs Area": trap-first needs the near-miss story to land; the chosen pair states the puzzle with its numbers and shares no word between title and thumb).
Line refs = `scene[line index]`, 0-based, as in narration.json.

## Key maths (all exact, from verify.py)
- Line through (2, 5), slope m: y − 5 = m(x − 2); y-intercept 5 − 2m; x-intercept 2 − 5/m.
- Area = (2m − 5)² / (2|m|). Uphill (m > 0): 2m − 10 + 25/(2m). Downhill (slope −k): 2k + 10 + 25/(2k) = uphill(k) + 20 exactly.
- Table (uphill): 1 → 9/2, 2 → 1/4, 3 → 1/6, 4 → 9/8, 5 → 5/2, 6 → 49/12, 7 → 81/14, 8 → 121/16, 9 → 169/18, 10 → 45/4,
  11 → 289/22, 12 → 361/24, 13 → 441/26, 14 → 529/28 (≈ 18.89), 15 → 125/6 (≈ 20.83), 16 → 729/32 (≈ 22.78).
- Downhill: −1 → 49/2, −2 → 81/4, −3 → 121/6, −4 → 169/8 (all > 20; −3 is the closest).
- Sol 2: f(m) = 4m² − 60m + 25; f(0) = f(15) = 25, f(1) = f(14) = −31, axis m = 15/2, vertex value −200. Downhill: (2k − 5)² ≤ 0, zero only at k = 5/2.
- Variant: point (1, 3), area ≤ 8. Uphill m² − 22m + 9 ≤ 0: g(0) = g(22) = 9, g(1) = g(21) = −12 → m = 1..21. Downhill (k − 1)(k − 9) ≤ 0 → k = 1..9;
  slope −1: intercepts 4 and 4, area 8; slope −9: intercepts 4/3 and 12, area 8. Total 21 + 9 = 30.

## Global rules
- Never show "14" as the answer, a running count of good lines, or choice B highlighted before `sol1-answer[1]`. `sol1-beyond[3]` may say "slopes 1 through 14" (derivation) but no answer chip.
- Never show 30 (variant) before `var-solve[5]`; never show 21 or 9 as counts before `var-solve[2]` / `var-solve[4]`.
- No sliding/continuous slope animation with a live area readout (it would pass through values like 20 and the answer). Lines change in discrete steps between the listed slopes.
- No decimals on screen except where noted (≈ 18.9 is allowed under 529/28 only as a small grey "just under 19" aid; prefer the words). Unspoken numbers (roots 0.43 / 14.57) are NOT shown.
- Colours: the line = purple `#7b61ff`, the point (2, 5) = filled dark dot labelled "(2, 5)", triangle fill = primary green `#0cc281` at ~25% when area ≤ 20, error red `#ef4343` at ~20% when > 20. The bound 20 = dashed red line in charts. Correct = `#21c45d`.
- KaTeX ≥ 48 px, `\dfrac` for every fraction (25/(2m) is `\dfrac{25}{2m}`), captions from narration.json `captions`.

## Main figure (coordinate plane, left panel, y up)
Window x ∈ [−4, 10], y ∈ [−6, 11], 40 px per unit. Origin at screen (280, 550). So screen = (280 + 40x, 550 − 40y). Bottom y = −6 → 790 (above the caption zone).
Axes with arrowheads; ticks every unit, numbers only at the values used. P = (2, 5) → screen (360, 350).
Lines used (all pass through P; extend each to the window edge):
- Lhook, slope −2: intercepts (4.5, 0) → (460, 550) and (0, 9) → (280, 190). Triangle in quadrant I, contains P. Area 81/4.
- L1, slope 1: intercepts (−3, 0) → (160, 550) and (0, 3) → (280, 430). Triangle in quadrant II. Area 9/2.
- L2, slope 2: intercepts (−1/2, 0) → (260, 550) and (0, 1) → (280, 510). Tiny triangle at the corner. Area 1/4.
- L3, slope 3: intercepts (1/3, 0) and (0, −1). Tiny triangle in quadrant IV.
- L15 (slope 15) and L14 leave the window (y-intercepts −25 / −23): do NOT draw them on the plane; they live in the bar chart only.
No line here is perpendicular to anything or passes through a lattice "coincidence" that matters; the triangles are visibly different sizes.

## Bar chart (right panel, sol1-table / sol1-beyond / sol1-downhill)
x: slopes 1..16 (bar width ~38 px, gap 10), y: area 0..25 at 24 px per unit (20 at 480 px above the baseline). Baseline at y ≈ 800, panel x ≈ 980..1860.
Dashed red line at area 20, labelled "20". Bars 1..14 green, 15 and 16 red. Exact heights from the table above (bars 2, 3 are slivers: give them a min 3 px).

## Scenes
- **intro** [0–1] (chapter "The question"): frame 0 already shows the plane styled as two grey roads crossing (the axes), a small tree icon at P,
  and Lhook drawn as a brown fence line. Line 1: shade the quadrant-I triangle green. No numbers yet (no coordinates, no area value).
- **question** [0–3]: the full question card on the right by ~8 s: "Consider every line through (2, 5) whose slope is a nonzero integer. For how many of these lines is the area of the triangle formed by the line and the two coordinate axes at most 20?" + choice row A 13 · B 14 · C 15 · D 16 · E 28. The plane morphs: roads → x/y axes, tree → dot P "(2, 5)", fence → purple Lhook. Line 3 = the shared name line.
- **asked** [0–2]: line 0 pulse P. Line 1: slope chips "1, 2, 3, …" (green) and "−1, −2, …" (purple) appear, and L1 then Lhook flash on the plane (step, no tween). Line 2: "area ≤ 20" chip highlighted (Mark sweep).
- **try1** (pause, hold 5): `<Countdown seconds={5}>`, question card still visible.
- **sol1-intercepts** [0–3]: line 1 equation row y − 5 = m(x − 2). Line 2: dot at the y-intercept (0, 9) on Lhook, label "5 − 2m". Line 3: dot at (4.5, 0), label "2 − 5/m". Keep rows on the right, one idea per row.
- **sol1-area** [0–2]: line 0: right-angle mark at the origin, the two legs highlighted. Line 1: switch to L1 (slope 1, quadrant II): x-intercept −3, show "length 3" (minus sign dropped). Line 2: big formula row Area = \dfrac{(2m-5)^2}{2m} (uphill).
- **sol1-table** [0–4]: plane shrinks left; bar chart appears. Line 0: bar 1 (9/2), L1 triangle shaded on the plane. Line 1: bar 2 (1/4), L2 tiny triangle. Line 2: bars 3..10 rise one by one (quick stagger), label 45/4 on bar 10. Line 3: bars 11..14, label 529/28 on bar 14 ("just under 19"). Line 4: bar 15 in red, label 125/6, just over the dashed 20 line.
- **sol1-beyond** [0–3]: line 0: row 2m − 10 + \dfrac{25}{2m}, colour 2m − 10 purple and the fraction green. Line 1: "m ≥ 15 → 2m − 10 ≥ 20" row; bar 16 appears red. Line 2: "+ positive piece → area > 20", red arrow over bars 15+ ("No way back"). Line 3: bracket under bars 1..14 "slopes 1 to 14" (no count number).
- **sol1-downhill** [0–5]: back to the plane. Line 0: Lhook (slope −2) labelled "slope −k". Line 1: row 2k + 10 + \dfrac{25}{2k}. Line 2: row 2k − 10 + \dfrac{25}{2k} directly under it, the matching \dfrac{25}{2k} pieces aligned. Line 3: highlight +10 vs −10, big tag "difference = 20" (the aha beat, shotcraft emphasis). Line 4: "uphill area > 0 → downhill > 20". Line 5: side by side mini figures: slope 2 tiny triangle "1/4" and slope −2 triangle "20¼"; a "+20" arrow between them.
- **sol1-answer** [0–1]: line 0 tally card "uphill: slopes 1–14 · downhill: none". Line 1: answer reveal **14**, choice B lights up green, chime at the END of the line.
- **sol2-setup** [0–2] (chapter "Solution 2: One inequality"): rows (2m − 5)² ≤ 40m, then 4m² − 60m + 25 ≤ 0 (show the expanded 4m² − 20m + 25 ≤ 40m as the in-between row on line 2, then the moved row).
- **sol2-mirror** [0–5]: graph of f(m) = 4m² − 60m + 25 for m ∈ [−1, 16], vertex −200 (scale it so the graph fits ~600 px tall). Line 0: dashed mirror axis at m = 7½. Line 1: dots at m = 1 and 14 labelled −31, a mirror arc between them. Line 2: dots at 0 and 15 labelled +25 (red), integer dots 1..14 on the m-axis turn green. Line 3: row (2k − 5)² ≤ 0. Line 4: "square ≥ 0", "= 0 only at k = 5/2" (red cross: not a whole number). Line 5: small "14 ✓" tag.
- **traps** [0–4] (chapter "Common traps"): one red card per choice. A: "14 − 1 = 13 ✗ count 1, 2, …, 14". C: bar 15 with 125/6 > 20. D/line 2–3: "20¼ and 20⅙ → rounded to 20? ✗" with "14 + 2 = 16". E: "14 uphill + 14 downhill = 28 ✗", "downhill = uphill + 20".
- **variant** [0–1] (chapter "Your turn: a variant"): new plane, point (1, 3), bound 8 highlighted; choice-free card.
- **try2** (pause, hold 5): `<Countdown seconds={5}>`, variant card visible.
- **var-solve** [0–5]: line 0 row m² − 22m + 9 ≤ 0. Line 1: mini parabola with dots g(1) = g(21) = −12 and g(0) = g(22) = 9, mirror axis at m = 11. Line 2: "21 uphill". Line 3: row (k − 1)(k − 9) ≤ 0. Line 4: number line k = 1..9 green; tiny figures for slope −1 (intercepts 4, 4) and slope −9 (intercepts 4/3, 12), both "area 8". Line 5: 21 + 9 = 30 reveal, chime at the end.
- **recap** [0–2] (chapter "Recap"): card "Area from the slope → quadratic inequality → count"; line 1 "check uphill AND downhill"; line 2 `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "How Many Slopes?" at 96 px. Figure: the main plane (big), dot P "(2, 5)", a fan of 4 lines through P (slopes 1, 3, −1, −2, purple, no labels), the slope −2 triangle shaded green with "≤ 20?" inside. No answer, no choice row, no captions.

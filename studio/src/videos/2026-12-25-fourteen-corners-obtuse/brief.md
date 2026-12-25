# Builder brief: 2026-12-25-fourteen-corners-obtuse

Question id: `amc_practice_amc10_geometry_template:c2-007` (AMC 10, level 4). Answer **C, 210** (index 2). Variant (15 sides): **315**.
Prompt: The vertices of a regular polygon with \(14\) sides are used to make triangles: a triangle is made by choosing \(3\) of the \(14\) vertices. How many of these triangles are obtuse?
Choices: A 70, B 84, C 210, D 294, E 364. No bank figure.
Core trick: obtuse = all three corners fit in less than half the circle, so pick the first corner (14 ways), then 2 of the next 6: 14 × 15 = 210.
Hook pattern: trap-first (294 lets right triangles in). `narration.json` and `verify.py` are the contract. Lines below are 1-indexed (L1 = first line of the scene).
Related, not duplicates: `2026-11-18-octagon-acute-triangle` (has `Oct`, `Tri`, `GapArc`, `Ang`, `RightMark` helpers to reuse), `2026-12-22-twelve-gon-acute-scalene`, `2026-10-30-polygon-center` (4 corners, holds the center).

## Figure
Regular 14-gon in a thin grey circle, center O = (560, 450), R = 300, screen coordinates (y down). Corner k is k steps clockwise from the top:
0 (560, 150) · 1 (690.2, 179.7) · 2 (794.5, 263) · 3 (852.5, 383.2) · 4 (852.5, 516.8) · 5 (794.5, 637) · 6 (690.2, 720.3) · 7 (560, 750) · 8 (429.8, 720.3) · 9 (325.5, 637) · 10 (267.5, 516.8) · 11 (267.5, 383.2) · 12 (325.5, 263) · 13 (429.8, 179.7).
Compute them: x = 560 + 300 sin(2πk/14), y = 450 − 300 cos(2πk/14). Never label the corner numbers on screen.
Right panel (x 1000–1860) for sums and cards; nothing below y ≈ 860. Step numbers go outside the circle, at R + 48.
Colours: neutral triangle violet, obtuse/correct green, right triangle and traps red, first corner amber.
Triangles are always drawn to scale on the real dots, and jump from dot to dot, never through in-between positions.

Proof triangles (A left, B = corner 0 on top, C right). Angles are for checking the drawing; show only x, y, z on screen, no decimals:
| view | A, B, C | steps A–B, B–C | center angle over the A-B-C stretch | x | y | angle B |
|---|---|---|---|---|---|---|
| center outside | 12, 0, 3 | 2, 3 | 128.57° | 64.29° | 51.43° | 115.71° |
| diameter | 11, 0, 4 | 3, 4 | 180° | 51.43° | 38.57° | 90° |
| center inside | 11, 0, 5 | 3, 5 | 205.71° (do not draw as an angle) | 51.43° | 25.71° | 77.14° |
In the third view z = 12.86° (at A and C, between the radius and side AC). It is thin: draw a long arc and put each "z" outside with a leader line.

## Scenes
- **intro**: 14-gon from frame 0 with triangle 0, 2, 6 (obtuse). L1 big "294?" on the right, red cross on "wrong". L2 three more triangles pass one at a time in the same neutral violet; no right-angle mark, no hint which kind is meant.
- **question**: L1 small name beat. L2 full question card beside the figure (up by about 8–10 s), three dots light. L3 join them; "obtuse" underlined. L4 the five choices, each as it is spoken.
- **asked**: L1 two corner icons: wider than 90° ticked "obtuse", exactly 90° with a square, crossed. L2 circle draws through all 14 dots, center dot appears. L3 triangle 0, 2, 5 and the same shape at 3, 5, 8: "2 triangles".
- **try1**: `<Countdown seconds={5}>`, question visible.
- **sol1-outside**: view "center outside". L1 triangle A B C, then radii OA, OB, OC. L2 equal ticks on the three radii; tint triangles OAB and OBC. L3 x at A and at B (in OAB), then y at B and at C (in OBC). L4 at B "x + y"; then x at A and y at C pulse. L5 outline the four-sided shape O-A-B-C, "sum = 360°". L6 row: center angle + 2 × (x + y) = 360°; the center angle is AOC on B's side. L7 row: "center angle < 180° → x + y > 90°", tag "obtuse". Letters A, B, C are not on screen (the voice says "middle corner", "end corners").
- **sol1-cases**: L1 A and C hop to 11 and 4: AC runs through O, "180° + 2 × 90° = 360°", square at B. L2 hop to 11, 0, 5: O inside, three radii, pairs x, y, z marked. L3 rows "x + x + y + y + z + z = 180°", then "x + y + z = 90°". L4 corner by corner: x + y, y + z, x + z, each "< 90°". L5 three small pictures side by side: stretch less than half (arc from A through B to C green, "obtuse"), exactly half ("right"), more than half ("acute"); rule card "Obtuse: all 3 corners fit in less than half the circle". The green arc is the same stretch the center angle opened onto. The card stays small at the top until sol1-count ends.
- **sol1-first**: L1 step counter 1 … 14 around the circle, then a diameter 0–7 with "7 steps = half". L2 green arc over 6 steps, from 0 to 6, triangle 0, 2, 6 inside it. L3 a walker moves clockwise from 0 to 6; corner 0 amber, tag "first corner". L4 the amber dot visits all 14 dots, "14 ways". L5 back at 0: dots 1–6 green; dot 7 red with the dashed diameter 0–7 and triangle 0, 3, 7 with its square at 3.
- **sol1-count**: L1 "(6 × 5) / 2 = 15" (as a `\dfrac`), pairs among dots 1–6 flicker as single triangles, one at a time. L2 triangle 0, 2, 6: starting from 2, then from 6, the walker has to cross the empty stretch 6 → 0, shaded red. L3 that gap "8 steps > 7". L4 "14 × 15 = ?". L5 "= 210", Answer badge "C 210", chime at the end of the line, confetti.
- **sol2**: L1 triangle 0, 2, 6, long side 0–6 thick, big angle at 2. L2 the short arc 0 → 6 lights. L3 side 0–2, dot 1. L4 sides 0–3, 0–4, 0–5, 0–6 one after another, in-between dots light; table "steps 2 3 4 5 6 / dots 1 2 3 4 5" fills. L5 side 0–7 dashed red with a square at 3. L6 "1 + 2 + 3 + 4 + 5 = 15". L7 one long side turns through its 14 spots, step by step, ×14 counter, "14 × 15 = 210", tick. L8 two chips: "first corner: fast", "long side: check".
- **traps** (red cards, spoken order):
  - D 294: L1 dots 1–7 lit, 7 in red, "(7 × 6) / 2 = 21"; L2 "14 × 21 = 294", triangle 0, 3, 7 with a square, "right, not obtuse".
  - B 84: L3 the 7 diameters draw one by one, "7 × 12 = 84", 12 other dots pulse.
  - E 364: L4 "(14 × 13 × 12) / 6 = 364", "every triangle".
  - A 70: L5 "364 − 84 − 210 = 70"; L6 triangle 11, 0, 5 tagged "acute"; bar "70 acute + 84 right + 210 obtuse = 364".
- **variant**: 15-gon (same center and R, corner k at 360k/15° clockwise from the top), question text. **try2**: Countdown 5, figure and question visible.
- **variant-answer**: L1 15 steps counted, "half = 7½ steps"; a dashed line from corner 0 through O lands between corners 7 and 8. L2 corner 0 amber, dots 1–7 green, "7 < 7½". L3 keep the dashed line, "no right triangles". L4 "(7 × 6) / 2 = 21", "15 × 21 = ?". L5 "= 315", badge, chime.
- **recap**: L1 rule card with the 14-gon and the green 6-step arc. L2 amber first corner, then two of the next six. L3 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Never on screen too early
- Right-angle marks, diameters or the word "right": not before asked L1; the link to 294 not before traps L2.
- The rule card: not before sol1-cases L5. 15 pairs: not before sol1-count L1.
- 210 as the answer: not before sol1-count L5 (only as a plain choice before). No counter may tick through 70, 84 or 210.
- 21 pairs and 315 in the variant: not before variant-answer L4 / L5.

## Thumb
Title: "14 Corners: How Many Obtuse Triangles? | AMC 10 Geometry". Chip "AMC 10 Practice". Hook **"Wide or Not?"** ("Not?" in red).
Figure: the 14-gon with dots and triangle 0, 2, 6, big, corner 2 circled with "?" (102.86°, so it looks close to square). No circle, center, arc, degree value or count.
Pairs considered: 1. the chosen one; 2. "Can You Count the Obtuse Triangles in a 14-Gon?" + "Spot Them All"; 3. "It Looks Easy: Obtuse Triangles in a 14-Gon" + "Count Again?"; 4. "210 or 294? Triangles in a 14-Gon" + "Too Wide?"; 5. "The Half-Circle Trick for Obtuse Triangles" + "14 Dots, 3 Picks".
Why 1 beats 2: it leads with the puzzle's object, reads in 38 characters on a phone, and the thumb asks a second question the title doesn't.

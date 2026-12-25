# Builder brief: 2026-12-25-three-tiles-one-spot

Question: `amc_practice_amc10_mixed_template:c1-903` (AMC 10, level 4).
Prompt: Three regular polygons, with \(a\), \(b\) and \(c\) sides where \(a \le b \le c\), fit together around a point with no gaps or overlaps. How many such triples \((a, b, c)\) are there?
Choices: A 8, B 9, C 10, D 11, E 12. Answer **10, choice C** (index 2).
Core trick: angles as parts of a full turn give 1/a + 1/b + 1/c = 1/2; list from the smallest number (a ≤ 6).
Variant: four regular polygons around a point, side numbers listed smallest to largest → **4** lists. `verify.py` asserts every number below.
Hook pattern: **real-world setup** (a bathroom floor of squares and octagons). Sign-off: `<SignOff text="See you at the next one!" />`.

Title: "3 Polygons, 1 Point: How Many Trios Fit? | AMC 10 Geometry" (58). **Thumb hook: "What Goes Here?"**
Pairs considered (title hook → thumb hook):
1. "3 Polygons, 1 Point: How Many Trios Fit?" → "What Goes Here?" (chosen)
2. "3 Floor Tiles, 1 Spot: How Many Trios?" → "Zero Gaps"
3. "Which 3 Regular Polygons Close a Circle?" → "Mind the Gap"
4. "The Near-Miss Trap: 3, 11 and 13 Sides" → "Perfect Fit?"
5. "Can You List Every Trio of Polygons?" → "Square + ? + ?"
Why 1 beats 2: "polygons" and "point" are the words people search, and the thumb adds a small puzzle of its own.

Related, checked, not a duplicate: `2026-11-15-polygons-around-point` (AMC 8) FIXES one polygon as a triangle and counts pairs with b < c, so it is only our case a = 3 (and without 12, 12).
Here all three are free: the new steps are the bound on the smallest number, the four cases and the repeats trap. Don't copy its scenes (no strip-cutting rectangle for the factor trick).
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- Line numbers count from 0 (L0 = the first line of the scene).
- Colours everywhere: a = green `#0cc281`, b = purple `#7b61ff`, c = amber. Fails and traps red `#ef4343`, correct answer `#21c45d`.
- Never before their line: no total 10 and no highlight on C before `sol1-rest` L3 (the plain choices row is fine; 10 as a side number in (3, 10, 15) and (5, 5, 10) is fine as a plain chip). No running total such as "5 + 3 = 8" before that line either.
  No "= 1/2" before `sol1-fit` L2. No triple except (4, 8, 8) before `sol1-three`. Variant: no sum of 1, no list and no count before `variant-answer`.
- Never tween a polygon through a non-regular shape, or a side number through fractions. Swap whole polygons.
- Every polygon is regular, to scale, all three with the SAME side length, one corner at the point P. A 42-gon looks like a circle: keep its "42 sides" label on it.
- KaTeX `\dfrac`, digits ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. Captions with fractions are set in `captions` of narration.json; if a line is reworded, change its key there too.

## Figure helper and sizes
`poly(n, start, s)` in `verify.py` (y up; flip y on screen): begins at P = (0, 0), n steps of length s, direction `start + 360·i/n`. It fills the angles from `start` to `start + 180 − 360/n` at P.
Place the first polygon at start 0, the next at the end angle of the one before. `verify.py` asserts that neighbours share a whole edge and that the ring closes at 360°.
Bounding box for s = 1 as [xmin, xmax, ymin, ymax] (y up); P is at 0, 0. Scale with `s = min(boxW / (xmax − xmin), boxH / (ymax − ymin))`:
- (3,7,42) [−6.19, 7.19, −13.34, 2.09] | (3,8,24) [−3.30, 4.30, −7.60, 2.33] | (3,9,18) [−2.38, 3.38, −5.67, 2.49] | (3,10,15) [−2.67, 2.89, −4.76, 2.81] | (3,12,12) [−3.23, 2.37, −3.73, 3.23]
- (4,5,20) [−2.66, 3.66, −6.31, 1.31] | (4,6,12) [−1.73, 2.37, −3.73, 1.50] | (4,8,8) [−2.41, 1.71, −2.41, 1.71] | (5,5,10) [−1.62, 2.12, −3.08, 1.54] | (6,6,6) [−2.00, 1.50, −1.73, 1.73]
- Variant: (3,3,4,12) [−1.37, 2.37, −3.73, 0.87] | (3,3,6,6) [−2.00, 1.50, −1.73, 0.87] | (3,4,4,6) [−1.37, 1.50, −1.73, 1.37] | (4,4,4,4) [−1, 1, −1, 1]
- Near miss (3,11,13), gap 0.42°: [−3.00, 2.56, −4.12, 3.05]
(3,7,42) gets a tiny triangle at any size (s ≈ 41 px in a 640 px high box): add a round zoom inset of the area around P.
Bathroom floor (4.8.8 tiling, octagon side s): octagon centres on a square lattice with pitch s(1 + √2), octagon edges at 0°, 45°, 90°…; the holes are squares of side s turned 45°, centred between four octagons.

## Scenes
1. **intro**. From frame 0: the bathroom floor fills the stage (s ≈ 130 px, soft grey octagons, green squares), light grout lines. L0: one meeting point P near the centre gets a dot; its square glows green, then its two octagons purple and amber.
   L1: the rest of the floor fades, the trio stays with a "?" beside it. No list and no numbers.
2. **question**. Full prompt card (word for word) from L0, the (4,8,8) trio small beside it, no side numbers on it. L0 marks "a, b and c sides" and "no gaps or overlaps". L1 marks "a ≤ b ≤ c", then the last sentence. L2 choices A to E pop on their words. L3 name line, no wordmark.
3. **asked**. L0: on the trio, tick marks for equal sides, then one corner arc per shape at P. L1: chip `(4, 8, 8)` with `4 ≤ 8 ≤ 8`; greyed `(8, 4, 8)` "same trio, not a new one". Goal chip "how many triples?".
4. **try1**. Pause card, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-corner** (chapter "Solution 1: Share the turn"). Left: a regular hexagon, centre (560, 430), R 280. Right panel for rows.
   L0: inside corner arc with "?"; a dot starts walking counterclockwise. L1: at each corner the side is extended as a dashed ray and the turn wedge is marked; the six wedges slide to one point and close into a full circle; `\text{turn} = \dfrac{1}{6}\text{ of a full turn}`.
   L2: `\text{turn} = \dfrac{1}{n}`. L3: zoom on one corner: turn wedge + inside angle on the straight extended side, `= \dfrac{1}{2}` full turn. L4: `\text{corner} = \dfrac{1}{2} - \dfrac{1}{n}` boxed, small note "in full turns".
6. **sol1-fit**. Left: the (4,8,8) trio, but labelled a, b, c until L3. L0: `\left(\dfrac12-\dfrac1a\right)+\left(\dfrac12-\dfrac1b\right)+\left(\dfrac12-\dfrac1c\right)`, then regrouped as `\dfrac32-\dfrac1a-\dfrac1b-\dfrac1c`. L1: the arcs at P join into a full circle, `= 1` lands on the row.
   L2: `\dfrac32 - 1 = \dfrac12`, then the key row in a box: `\dfrac1a+\dfrac1b+\dfrac1c=\dfrac12`. L3: labels become 4, 8, 8; `\dfrac14+\dfrac18+\dfrac18=\dfrac12` with a check.
7. **sol1-limit**. Key row on top. L0: a bar of length 1/2 in three pieces, green piece (1/a) longest or tied, note "a ≤ b ≤ c". L1: three pieces of 1/7 laid on the 1/2 bar, a red shortfall at the end: `\dfrac37 < \dfrac12`. L2: chips 3, 4, 5, 6 in green; 7 and up struck out; 1, 2 greyed "not polygons".
8. **sol1-three**. Four tabs "a = 3, 4, 5, 6" along the top, the first active (tabs stay through `sol1-rest`). Table left with columns b, what's left, c; polygon figure right.
   L0: `\dfrac12-\dfrac13=\dfrac16`, `\dfrac1b+\dfrac1c=\dfrac16`. L1: `\dfrac1b<\dfrac16` → b > 6; `\dfrac1b\ge\dfrac1{12}` → b ≤ 12 (note "b ≤ c, so 1/b is the bigger half"); rows 7 to 12 appear with only b filled.
   L2: row 7: `\dfrac16-\dfrac17=\dfrac1{42}`, c = 42, the (3,7,42) figure with its zoom inset. L3: rows 8, 9, 10: `\dfrac1{24}, \dfrac1{18}, \dfrac1{15}`, c = 24, 18, 15 on their words, the figure swaps to each trio.
   L4: row 11: `\dfrac5{66}`, note `66 ÷ 5 = 13.2 sides`, red cross. L5: row 12: `\dfrac1{12}`, c = 12; the tab gets the badge "5 triples".
9. **sol1-four**. Tab a = 4. L0: `\dfrac12-\dfrac14=\dfrac14`; `\dfrac18\le\dfrac1b<\dfrac14` → b = 5, 6, 7, 8. L1: rows 5: `\dfrac1{20}` → 20; 6: `\dfrac1{12}` → 12; 8: `\dfrac18` → 8 (row 7 still open), figures swap; (4,8,8) = "our floor". L2: row 7: `\dfrac3{28}`, red cross; badge "3 triples".
10. **sol1-rest**. L0: tab a = 5, `\dfrac12-\dfrac15=\dfrac3{10}`; `\dfrac17+\dfrac17=\dfrac27<\dfrac3{10}`, so b ≤ 6 (and b ≥ a = 5). L1: row 5: `\dfrac3{10}-\dfrac15=\dfrac1{10}` → c = 10, figure (5,5,10); row 6: `\dfrac3{10}-\dfrac16=\dfrac2{15}`, red cross; badge "1 triple".
    L2: tab a = 6, `\dfrac12-\dfrac16=\dfrac13=\dfrac16+\dfrac16`, three hexagons, badge "1 triple". L3: the badges slide together, `5+3+1+1=10`, choice C turns green. Chime at the END of the line.
11. **sol2-product** ("Solution 2: Factor pairs"). One row under another. L0: `\dfrac1b+\dfrac1c=\dfrac16`. L1: "× 6bc", then `6c+6b=bc`. L2: `bc-6b-6c=0`, `bc-6b-6c+36=36`, `(b-6)(c-6)=36`; under the last row a small expand check `bc - 6b - 6c + 36`, arrows showing (−6)(−6) = 36.
    L3: `b>6,\ c>6` under the brackets. L4: five factor pairs 1×36, 2×18, 3×12, 4×9, 6×6, each "+6" → (7,42), (8,24), (9,18), (10,15), (12,12).
12. **sol2-finish**. L0: `\dfrac1b+\dfrac1c=\dfrac14 → (b-4)(c-4)=16`. L1: 1×16, 2×8, 4×4, "+4" → (5,20), (6,12), (8,8); then chips `a=5: (5,5,10)`, `a=6: (6,6,6)`; `5+3+1+1=10` with a check. L2: two small cards "short list → test each b", "long list → factor pairs".
13. **traps**. One red card per choice. L0: A `5+3=8`, tabs 5 and 6 greyed. L1: B `10-1=9`, three hexagons greyed out. L2: D `10+1=11`, the (3,11,13) figure, it looks closed.
    L3: zoom on P: the thin gap opens to view, label `\text{gap}\approx 0.42^\circ`; `\dfrac13+\dfrac1{11}+\dfrac1{13}\approx 0.501 \ne \dfrac12`. L4: E `10+2=12`, "same trio, counted twice". L5: arrows (4,5,20) → (5,4,20) and (4,6,12) → (6,4,12), "already counted".
14. **variant**. L0: a point P with four dashed corner wedges, neutral, equal label "?" in each; do NOT draw four squares. L1: `(\,?,\ ?,\ ?,\ ?\,)` with "smallest → largest", "how many lists?".
15. **try2**. Pause card, hold 5, `<Countdown seconds={5}>`, the variant text visible.
16. **variant-answer**. L0: `4\times\dfrac12-\left(\dfrac1a+\dfrac1b+\dfrac1c+\dfrac1d\right)=1`, then `\dfrac1a+\dfrac1b+\dfrac1c+\dfrac1d=2-1=1`. L1: `\dfrac45<1` so a ≤ 4; a = 4: `(4,4,4,4)` with figure.
    L2: `1-\dfrac13=\dfrac23`, `\dfrac23-\dfrac13=\dfrac13`: `(3,3,4,12)`, `(3,3,6,6)`; small greyed row "5: 2/15 left, fails"; figures. L3: `\dfrac23-\dfrac14=\dfrac5{12}=\dfrac14+\dfrac16`: `(3,4,4,6)`, note `\dfrac25<\dfrac5{12}` "two 5s are too small"; then `\dfrac35<\dfrac23` "three 5s are too small". L4: the four lists in a row, `1+2+1=4`, Answer badge, chime at the end.
17. **recap**. L0: the trio, arcs closing a full turn, then `\dfrac1a+\dfrac1b+\dfrac1c=\dfrac12`. L1: the 1/2 bar with the green piece first, chip "start small: a ≤ 6". L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"What Goes Here?"** at 96 px on two lines ("Here?" in red). Figure, big: a green square (`poly(4, 0, s)`) and a purple hexagon (`poly(6, 90, s)`) sharing an edge at P, s ≈ 190 px; the open 150° wedge from 210° to 360° is dashed with a large red "?" at angle 285°, about 0.75 s from P.
Don't draw the 12-gon that fills it, and no side numbers, no 10, no choices, no captions.

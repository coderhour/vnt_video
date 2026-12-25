# Builder brief: 2026-12-25-obtuse-sides-up-to-eight

Question id: `amc_practice_amc10_geometry_template:c1-381` (AMC 10, level 4). Answer **C, 20** (index 2). Variant (longest side exactly 9): **10**.
Prompt: How many different obtuse triangles have whole-number side lengths, each at most \(8\)?
Choices: A 18, B 19, C 20, D 21, E 24. No bank figure.
Core trick: go by longest side c; the two shorter sides must reach past c (a + b > c) while a² + b² < c².
Hook pattern: surprise (a 5-6-8 triangle looks right-angled but its corner is about 92.9°).
Related, not duplicates: `2026-12-21-perimeter-thirty-obtuse` (fixed perimeter), `2026-12-24-obtuse-5-12-x` (two fixed sides, has a hinge helper to reuse).

## Figure: the 5-6-8 hinge
Maths coordinates, y up. C = (0, 0), B = (6, 0), A = (-0.25, 4.9937). Labels: 6 under CB, 5 left of CA, 8 on AB.
Angle C = 92.866°. Draw it exactly; never exaggerate the lean and never put a right-angle square on this position.
At exactly 90° (sol1-rule L2–L3 only): A = (0, 5), far side labelled "?" and later "?² = 61", never √61 or a decimal.
Always draw triangles to scale. The flat ones (3, 5, 8 and the trap ones) are segments lying on the longest side, not thin triangles.

## Global layout for solution 1
Left panel: current longest side as a big number c with "limit c² = …". Middle: rows "a, b: a² + b² = sum" with a green tick (sum < c²) or a grey/red "too much".
Right: tally column "longest side 1…8 → count", one number added at the end of each longest side; it stays from sol1-small to sol1-total.
Row sums may be on screen with their row even when the voice says only the pair (they are the working).

| c | c² | works | too much |
|---|---|---|---|
| 1 | 1 | none | nothing shorter |
| 2 | 4 | none | 1, 1 flat (1 + 1 = 2) |
| 3 | 9 | 2,2: 8 | |
| 4 | 16 | 2,3: 13 | 3,3: 18 |
| 5 | 25 | 2,4: 20 · 3,3: 18 | 3,4: 25 (right angle); 4,4: 32 |
| 6 | 36 | 2,5: 29 · 3,4: 25 · 3,5: 34 · 4,4: 32 | 4,5: 41; 5,5: 50 |
| 7 | 49 | 2,6: 40 · 3,5: 34 · 3,6: 45 · 4,4: 32 · 4,5: 41 | 4,6: 52 · 5,5: 50; 5,6: 61; 6,6: 72 |
| 8 | 64 | 2,7: 53 · 3,6: 45 · 3,7: 58 · 4,5: 41 · 4,6: 52 · 5,5: 50 · 5,6: 61 | 4,7: 65 · 6,6: 72; 5,7: 74; 6,7: 85; 7,7: 98 |

Pairs after a semicolon are not spoken: show them as one faint "bigger pairs: too much" row at most.

## Scenes
- **intro**: 5-6-8 triangle from frame 0 with side labels, corner C glowing. L1 a dashed right-angle guide (vertical line up from C) appears. L2 zoom to C: the side leans past the guide, the thin gap is shaded, tag "about 92.9°".
- **question**: L1 small name beat. L2 full question card with the figure beside it (up by about 8–10 s). L3 the five choices.
- **asked**: L1 two corner icons: wider than 90° ticked "obtuse", exactly 90° crossed. L2 chips 1 … 8, "sides may repeat". L3 "5, 6, 8 = 8, 5, 6" → "one triangle".
- **try1**: Countdown 5, question visible, no triangle list.
- **sol1-rule**: L1 5-6-8 triangle, arrow from corner C to side 8. L2 hinge swings to exactly 90°, square mark. L3 row 5² + 6² = 25 + 36 = 61. L4 hinge opens to the real position, row 8² = 64 > 61. L5 rule card "Test 1: a² + b² < c²" (c = longest).
- **sol1-reach**: L1 card "Test 2: a + b > c". L2 segments 3 and 5 end to end on top of an 8, "3 + 5 = 8, flat". L3 "limit = c²"; "tie: b = c → a² + c² is more than c²", crossed; note "no ties for longest". L4 "a = 1: b < c < b + 1, no whole number", crossed. Both test cards shrink to the top and stay.
- **sol1-small**: L1 c = 1 → 0, then c = 2, 1 and 1 flat on a 2 → 0. L2 2² + 2² = 4 + 4 = 8 < 9 → 1, small 2-2-3 triangle. L3 rows 13 < 16 ticked, 18 > 16 too much → 1.
- **sol1-five**: L1 both rows. L2 3² + 4² = 25 = 5², small 3-4-5 with a right-angle square, "right, not obtuse" → 2.
- **sol1-six**, **sol1-seven**, **sol1-eight**: rows from the table, appearing as each pair is spoken; count to the tally on the last sentence. In sol1-eight L2 highlight 65 vs 64.
- **sol1-total**: L1 tally row 0 + 0 + 1 + 1 + 2 + 4 + 5 + 7 with "= ?". L2 = 20, Answer badge "C  20", chime, confetti.
- **sol2-window**: L1 "short, middle → longest?". L2 3² + 5² = 9 + 25 = 34. L3 number strip of possible longest sides 5 6 7 8 with squares 25 36 49 64 under it; 5 greyed (25 < 34), 6 lit. L4 "less than 3 + 5 = 8": 8 greyed; 6 and 7 green.
- **sol2-table**: grid, rows = shortest side 1–8, columns = middle side 1–8 (cells with middle < shortest blank). A cell holds its longest sides; row total at the right.
  - L1 row 1 empty, note "middle < longest < middle + 1".
  - L2 row 2: middle 2–7 → 3, 4, 5, 6, 7, 8 (one each). Total 6. Middle 8 empty.
  - L3 row 3: middle 3 → 5; 4 → 6; 5 → 6, 7; 6 → 7, 8; 7 → 8. Total 7.
  - L4 row 4: middle 4 → 6, 7; 5 → 7, 8; 6 → 8. Total 5.
  - L5 row 5: middle 5 → 8; 6 → 8. Total 2.
  - L6 rows 6–8 grey, "36 + 36 = 72 > 64".
- **sol2-total**: L1 6 + 7 + 5 + 2 = 20 beside the row totals. L2 the two tallies side by side, both 20, tick.
- **traps** (one red card per line, in spoken order):
  - D 21: 20 + 1, triangle 3-4-5 with a right-angle square, 9 + 16 = 25.
  - B 19: 20 − 1, triangle 2-2-3, 4 + 4 = 8 < 9 "obtuse, keep it!".
  - A 18: 2 + 4 + 5 + 7 = 18; skipped 2-2-3 and 2-3-4 shown faint.
  - E 24: 20 + 4; flat segments 1 + 7, 2 + 6, 3 + 5, 4 + 4, each = 8, "flat, not triangles".
- **variant**: card with the question, "longest side = 9". **try2**: Countdown 5, card visible, both test cards.
- **variant-answer**: limit 9² = 81; rows as spoken: 2,8: 68 | 3,7: 58 · 3,8: 73 | 4,6: 52 · 4,7: 65 · 4,8: 16 + 64 = 80 | 5,5: 50 · 5,6: 61 · 5,7: 74, 5,8: 89 faint "too much" | 6,6: 72, 6,7: 85 faint "too much" (both on L4). L5 1 + 2 + 3 + 3 + 1 = ?. L6 badge "10", chime.
- **recap**: L1 card "a + b > c" and "a² + b² < c²". L2 `<SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />`.

## Never on screen too early
- The tests, any other obtuse triple and any count: not before sol1-rule. 20 as the count: not before sol1-total L2 (no running total; the 20 of "2² + 4² = 20" in sol1-five is a row sum, keep it small and unboxed).
- 6, 7 lit in sol2-window only on their lines. The 10 of the variant: not before variant-answer L6 (the "1 + 2 + 3 + 3 + 1" row ends in "?").
- 61 and 64: not before sol1-rule L3 / L4.

## Thumb
Title: "Sides 1 to 8: Find Every Obtuse Triangle | AMC 10 Geometry". Chip "AMC 10 Practice". Hook **"Looks Square?"** ("Square?" in red).
Figure: the 5-6-8 triangle, big, labels 5, 6, 8, corner C circled with "?". No degree value, no guide line, no squares, no count.
Pairs considered: 1. the chosen one; 2. "How Many Obtuse Triangles Fit Under 9?" + "Count Them All"; 3. "It Looks Easy: Obtuse Triangles, Sides to 8" + "Spot Them All"; 4. "Can You Find Every Obtuse Triangle?" + "Sides Up to 8"; 5. "The Right-Angle Trap: Count to 8" + "Too Wide?".
Why 1 beats 4: it leads with the numbers from the problem, and its thumb makes a second promise the title doesn't.

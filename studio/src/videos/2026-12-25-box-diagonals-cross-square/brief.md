# Builder brief: 2026-12-25-box-diagonals-cross-square

Question: `amc_practice_amc10_geometry_template:c2-059` (AMC 10, level 4)

Prompt: A rectangular box has edge lengths \(6\), \(8\) and \(c\). Two of its four space diagonals are perpendicular to each other. What is the sum of all possible values of \(c^2\)?

Choices: A 28, B 100, **C 128 (correct)**, D 136, E 164. Variant: edges 5, 7, c → **98** (74 + 24).
Core trick: two space diagonals are the diagonals of a rectangle through the box; perpendicular only if it is a square, so one edge squared = the other two squared added. Try every edge.
59 lines. `verify.py` asserts every number and prints projected coordinates. Hook pattern: **trap-first** (as assigned).
Line numbers are 0-based (L0 = first line). Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />` in recap.

## Title and thumb
Title: "Perpendicular Diagonals in a Box: Not 100 | AMC 10 Geometry" (59). Thumb hook: **"Which c fits?"**
Pairs considered:
1. The chosen pair.
2. "Think c² = 100? Another Box Is Hiding | AMC 10 Geometry" + "Only one slice?"
3. "A 6 by 8 Box With a Mystery Edge | AMC 10 Geometry" + "Cross at 90°?"
4. "Two Diagonals Cross Inside a Box | AMC 10 Geometry" + "Think it's 100?"
5. "Slice This Box to Find Its Edge | AMC 10 Geometry" + "How tall is it?"

(1) beats (2): it holds the search words (perpendicular, diagonals, box), and (2) is a near copy of a sibling title ("A Solution Is Hiding").

**Thumb**: chip "AMC 10 Practice"; hook on two lines "Which c" / "fits?" with "c" in red. Right: the question box, big, labels 6, 8, c, the green and purple space diagonals thick, a dot at the centre. No 100, 28 or 128.

## Figure (compute from formulas, don't type rounded values)
Box coords x = 8 edge, y = 6 edge, z = c edge (up). Screen units: X = 0.848x − 0.530y, Y(up) = 0.829z + 0.296x + 0.474y.
Builder-only vertex names, NEVER shown on screen (C would clash with the edge c and with choice C):
A(0,0,0) front bottom, B(8,0,0), C(8,6,0) hidden back bottom, D(0,6,0); E, F, G, H are above A, B, C, D.
Dashed hidden edges: CB, CD, CG. All others solid.
Placement: scale 44 px per unit, A at screen (420, 790). At c = 10 the box spans x 280–718, y 196–790.
Edge labels ≥ 48 px, outside the box: 8 below AB, 6 below AD, c left of DH.
Question box: c drawn at 7, "not to scale" note in small grey text.

Diagonals: AG is **green** (#0cc281) and stays in every slice. The partner is **purple** (#7b61ff):
| slice | corners in order | true size | partner of AG |
|---|---|---|---|
| c-slice | A C G E | 10 × c (AC, GE = face diagonals; AE, CG = c) | CE |
| 8-slice | A B G H | 8 × √(36 + c²) | BH |
| 6-slice | A D G F | 6 × √(64 + c²) | DF |

The centre is the midpoint of AG. A 3D picture bends angles: perpendicular diagonals look like 64° in the c = 10 box and 85° in the c = √28 box.
So NEVER put a right-angle mark or "90°" between the diagonals on the 3D box. Put it only on the flat slice, drawn true to scale.

**Flat slice panel** (right, about x 900–1330): the slice polygon copied out of the box, turned flat, at 36 px per unit, same colours. Maths rows to its right (x 1370–1860), ≥ 48 px; if a row is wider, put it under the flat slice.
Slice fill: light amber at low opacity; only one slice on screen at a time.

## Never show X before Y
- No slice polygon in intro, question, asked or try1 (that is the method).
- "c² = 100": in the intro only as a tempting answer in red. As a result, not before sol1-first L2, when the box height grows 7 → 10.
- 28 as a result: not before sol1-others L4. The box shrinks to c = √28 only on that line; until then the 8-slice is drawn with c = 10 (8 × 11.66, clearly not square).
- 128 or a highlighted choice C: not before sol1-answer. The choice row may show all five plain chips in question and try1.
- Never a live c or c² readout while the box changes height.
- 74, 24, 98: not before their lines in variant-answer.

## Scenes
**intro**: question box (c = 7) with the green and purple (CE) diagonals from frame 0. L0 a red pill "100?". L1 strike it; beside it a dashed empty outline of a shorter box with "?". Do not label its height.
**question**: full question text on the right by about 8 s, box on the left. L0 pulse the labels 6, 8, c. L1 all four space diagonals thin grey, then two thicken in green and purple, with the text "perpendicular" marked. L2 mark "sum of all possible values of c²"; five plain choice chips.
**asked**: L0 name line, no new visual. L1 draw AG from corner to opposite corner. L2 a separate small icon of two crossing segments with a right-angle mark and "90°" (not on the box). L3 goal card: "every c² that works → add".
**try1**: question + box + `<Countdown seconds={5}>`. Text "Comment your answer!".

**sol1-slice**: L0 box plus an outline of a flat sheet passing beside it. L1 green AG and purple CE; dots on their four ends. L2 join the dots into A C G E; edges AE and CG glow, labelled c. L3 AC and EG glow: "face diagonal" on both. L4 a right-angle mark at A between AE and AC in the box; then the slice lifts out and turns flat: 10 × 7 rectangle with four right-angle marks at its corners. Label the long side "face diagonal", not 10 yet.
**sol1-square**: flat slice only, big and central (the box may stay small on the left). L0 the rectangle with its diagonals, "90°?" at the centre. L1 equal tick marks on the four arms. L2 a second, generic figure: the arms turn to 90° at the centre (right-angle mark), four triangles in soft colours. L3 the four outer sides get equal ticks; caption chip "perpendicular diagonals → SQUARE".
**sol1-first**: L0 flat slice with sides c and face diagonal, "c = face diagonal". L1 the bottom face lights up with its right angle at B and legs 8 and 6: "(face diagonal)² = 6² + 8²". L2 "36 + 64 = 100", then "c² = 100"; the box grows to c = 10 and the flat slice becomes a 10 × 10 square with a centre right-angle mark. Keep "c² = 100" as a chip at the top right for the rest of Solution 1.
**sol1-others**: L0 three empty slots: "edge c ✓", "edge 8 ?", "edge 6 ?"; red flag on "stop here = 100". L1 purple CE fades out, BH draws in, AG stays. L2 slice A B G H: AB and GH labelled 8; the BG side drawn on the 6 by c face, labelled "diagonal of the 6 × c face"; flat copy 8 × 11.66. L3 "8² = 6² + c²". L4 "64 − 36 = 28", then "c² = 28"; box shrinks to √28, flat slice becomes 8 × 8 with a centre right-angle mark; chip "c² = 28". L5 partner DF, slice A D G F, AD and FG labelled 6; flat copy 6 × 9.59. L6 "6² = 8² + c²", "36 = 64 + c²" in red with a cross, "c² can't be negative" as a small note. L7 six pairs as tiny boxes in three columns of two (edge c: AG+CE, BH+DF; edge 8: AG+BH, CE+DF; edge 6: AG+DF, CE+BH); columns marked ✓ ✓ ✗ and "4 diagonals → 6 pairs".
**sol1-answer**: two boxes side by side (c² = 100 tall, c² = 28 short, same scale), "100 + 28 = 128" on the reveal, choice C turns green, chime at the end of the line.

**sol2-triangle**: box at c = 7. L0 dot at the centre. L1 AG and BH with ends A and B joined by edge AB; then flash the other two cases, A–E with CE and A–D with DF, so "any two" is seen. L2 fill triangle centre–A–B with a "if perpendicular" chip; copy it flat on the right as a right isosceles triangle with the right angle at the centre, long side "edge". L3 AG labelled d, arms labelled d/2 (use \dfrac). L4 "(d/2)² + (d/2)² = d²/2" with the in-between row "d²/4 + d²/4". L5 "d²/2 = edge²" → "d² = 2 × edge²", boxed.
**sol2-cases**: L0 "d² = 6² + 8² + c²". L1 "d² = 100 + c²". L2–L4 a three-row table, one row per line: edge c: "100 + c² = 2c²" → "c² = 100"; edge 8: "100 + c² = 2 × 64 = 128" → "c² = 28"; edge 6: "100 + c² = 2 × 36 = 72" → red cross, "100 is already more than 72". In row 2 keep 128 plain grey: here it is d², not the answer. L5 "100 + 28 = 128" green. L6 two small cards: "Slices: see why" and "Center triangle: quick algebra".

**traps**: choice chips on the left, one card at a time on the right. L0 B: "c² = 100 only", c-slice square, "missed: edge 8". L1 A: "c² = 28 only", 8-slice square, "missed: edge c". L2 D and E: "c = 6 → c² = 36" and "c = 8 → c² = 64". L3 "100 + 36 = 136 (D)", "100 + 64 = 164 (E)" in red. L4 a 6 × 8 × 6 box with its 6 × 6 FACE lit and that face's two diagonals drawn on the face (red), next to a grey space diagonal: "face diagonals ≠ space diagonals". The D/E story is ours, not the bank's: keep the "if" wording.

**variant**: a new box, edges 5, 7, c (same projection formula, x = 7, y = 5, c drawn at 6, "not to scale"). L0 labels, two diagonals. L1 the goal line.
**try2**: variant question visible, `<Countdown seconds={5}>`.
**variant-answer**: three rows. L0 "edge c: c² = 5² + 7² = 25 + 49 = 74". L1 "edge 7: 7² = 5² + c²", "c² = 49 − 25 = 24". L2 "edge 5: 25 = 49 + c²" with a red cross. L3 "74 + 24 = 98" green, chime at the end.
**recap**: L0 a flat rectangle turns into a square, right-angle mark appears at the centre only once it is square. L1 the two boxes from sol1-answer with edge c and edge 8 glowing; three ticks "edge c, edge 8, edge 6: test all". L2 SignOff.

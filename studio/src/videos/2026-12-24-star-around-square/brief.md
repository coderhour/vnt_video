# Builder brief: 2026-12-24-star-around-square
Question `amc_practice_amc8_geometry_template:c1-529` (AMC 8, level 4). NEAR `2026-11-29-squares-hug-triangle` (no scene reused).
Prompt: Square \(ABCD\) has side length \(2\). An equilateral triangle is built outward on each side, with outer corners \(P\), \(Q\), \(R\) and \(S\), as shown. What is \(PQ\)?
Choices: A 1+√3, B 2+√2, C 2+√3, D √2+√6, E 2+2√3. Answer **D = √2 + √6** (index 3). Variant answer **17√2**.

## Figure
Maths coords, y up, center O (0,0): A (−1,−1), B (1,−1), C (1,1), D (−1,1). True tips at distance 1+√3 ≈ 2.73 from O:
P (0,−2.73) below, Q (2.73,0) right, R (0,2.73) above, S (−2.73,0) left. Lines are 0-based.
Before sol1 (intro, question, asked, try1) draw OFF scale: tips only 1.45 out from the square (2.45 from O), label "2" on AB only, tag "not to scale".
From sol1-height on: true tips. Triangles light green #0cc281, square light violet #7b61ff, PQ dashed dark.

## Scenes
- intro: a plain square, four triangles pop out, dashed PQ draws with "?".
- question: L1 square + "2"; L2 triangles, then P, Q, R, S; L3 "PQ = ?"; L4 choices A to C; L5 choices D, E.
- asked: L0 pulse P, Q, then PQ. L1 equal ticks on one triangle; "not to scale" tag. try1: pause card, 5 s.
- sol1-height: L0 bracket from AB down to P "?" (figure settles to true scale). L1 half triangle: 1 and 2. L2 height² = 2² − 1² = 3. L3 bracket becomes √3.
- sol1-center: L0 dot O, segment 1 down to AB. L1 add √3: OP = 1 + √3. L2 same to the right: OQ = 1 + √3. L3 right-angle mark at O, tint triangle POQ.
- sol1-diagonal: L0 ghost square on OP and OQ with PQ as its diagonal, "× √2". L1 √2 × (1 + √3). L2 √2 + √6 builds as two separate tiles (√2, √6) without "PQ =". L3 reveal. L4 badge D.
- sol2: zoom on B. L0 square corner and two triangle corners. L1 arcs 90, 60, 60, 150. L2 line PB runs on past B, 30° between it and BQ. L3 drop QF to F (1.87, 0.5), right angle at F.
  L4 QF = 1, BF = √3, BQ = 2 (ghost mirror image makes the equilateral triangle). L5 tint PFQ: PF = 2 + √3, FQ = 1.
  L6 PQ² = 4 + 4√3 + 3 + 1 = 8 + 4√3. L7 (√2 + √6)² = 2 + 6 + 2√12 = 8 + 4√3, tick.
- traps: L0 A: glow OP, then OQ. L1 E: path P, O, Q next to the straight line. L2 C: segment from P up to the middle of CD (2 + √3). L3 B: triangle with false height √2, struck out.
- variant / try2: square 10, slanted sides 13, tips P and Q, "PQ = ?". Draw the triangles off scale (sticking out 8, true: 12).
- variant-sol: L0 half base 5, 13² − 5² = 144. L1 5 + 12 = 17. L2 legs 17 and 17. L3 reveal 17√2.
- recap: L0 down gap, across gap. L1 "equal gaps: × √2". L2 SignOff "Keep exploring!".

## Not on screen early
The center O, OP and OQ before sol1-center; √2 + √6 outside the choice row before sol1-diagonal L2; 12, 17 before variant-sol.

## Traps
A: one gap only (bank note). E: both gaps added (bank note). C: P to side CD. B: √2 used as the triangle's height, √2 × (1 + √2) = 2 + √2.

## Thumb
Hook "Tip to tip?" Figure: the off-scale star with dashed PQ and "?", label 2; no center dot, no gap lines.

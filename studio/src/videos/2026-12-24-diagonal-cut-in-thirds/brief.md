# Builder brief: 2026-12-24-diagonal-cut-in-thirds
Question `amc_practice_amc8_geometry_template:c1-522` (AMC 8, level 4). NEAR `2026-11-18-square-two-equilateral` (grid look only; no scene reused).
Prompt: Square \(ABCD\) has side length \(6\). Points \(P\) and \(Q\) cut diagonal \(BD\) into three equal parts, with \(P\) nearer to \(B\). What is \(AP\)?
Choices: A 2√2, B 3√2, C 2√5, D 4√2, E 2√10. Answer **C = 2√5** (index 2). Variant answer **3√10**.

## Figure
Maths coords, y up: A (0,0), B (6,0), C (6,6), D (0,6), P (4,2), Q (2,4), center M (3,3). Lines are 0-based.
Before sol1 (intro, question, asked, try1) draw OFF scale: 6 wide but only 5 tall (tag "not to scale"), label "6" on AB only, one tick on each of
the three parts of BD. From sol1-walk on: a true square. Diagonal violet #7b61ff, AP green #0cc281 dashed.

## Scenes
- intro: BD draws from B, a dot stops at P, dashed AP appears with "?".
- question: L1 square + "6"; L2 BD, three equal ticks, P and Q; L3 "AP = ?"; L4 choice row.
- asked: L0 pulse AP; L1 flash a side, then BD, both greyed; "not to scale" tag. try1: pause card, 5 s.
- sol1-walk: L0 the figure stretches into a true square, 6 × 6 grid, A (0, 0). L1 B (6, 0), D (0, 6). L2 arrows from B: 6 left, 6 up.
  L3 the walk splits into three stairs of "2 left, 2 up". L4 the first stair lands on P (4, 2).
- sol1-dist: L0 drop from P to (4, 0), right-angle mark. L1 labels 4, 2. L2 AP² = 4² + 2² = 16 + 4 = 20. L3 √20 = √4 × √5. L4 reveal 2√5. L5 badge C.
- sol2: no grid. L0 AC and M. L1 right-angle mark at M, half ticks. L2 6² + 6² = 72 = 36 × 2, diagonal 6√2. L3 AM = BM = 3√2.
  L4 BP = 2√2, PM = 3√2 − 2√2 = √2. L5 tint AMP: AP² = 18 + 2 = 20. L6 "when?" tag.
- traps: one card each. L0 B: ghost P at M. L1 E: red 6-by-2 triangle next to the real 4-by-2 one. L2 A: glow BP. L3 D: glow DP.
- variant / try2: square 12, BD in four equal parts, three dots, P next to B, "AP = ?". Off scale too (draw 12 wide, 10 tall).
- variant-sol: L0 stairs of "3 left, 3 up". L1 P (9, 3). L2 AP² = 81 + 9 = 90. L3 90 = 9 × 10. L4 reveal 3√10.
- recap: L0 one third of the diagonal over one third across and one third up. L1 the 4-by-2 triangle. L2 AQ = AP flash (Q (2, 4) mirrors P), SignOff.

## Not on screen early
P's coordinates (4, 2) before sol1-walk L4; a grid before sol1; 20 or 2√5 (outside the choice row) before sol1-dist; 3√10 before variant-sol L4.

## Traps
A: BP, one piece of the diagonal. B: P taken as the midpoint of BD (bank note). D: DP, two pieces. E: 6 instead of 4 for the bottom (bank note).

## Thumb
Hook "Find the dashed line". Figure: the off-scale square with BD, its three ticks, P and dashed AP with "?"; no grid, no drop line, no lengths but 6.

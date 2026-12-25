# Builder brief: 2026-12-24-corner-off-a-cube
Question `amc_practice_amc8_geometry_template:c1-530` (AMC 8, level 4). NEAR `2026-11-30-cube-diagonal-slice` (its cube helper may help; no scene reused).
Prompt: Corner \(O\) of a cube with edge length \(6\) is joined by edges to three corners \(P\), \(Q\) and \(R\). What is the area of triangle \(PQR\)?
Choices: A 9√3, B 18√2, C 18√3, D 36√3, E 72√3. Answer **C = 18√3** (index 2). Variant answer **8√3**.

## Figure (all new; the bank has none)
Cube coords: O (0,0,0), P (6,0,0), Q (0,6,0), R (0,0,6); z is up, so O, P and Q are in the bottom face. Oblique or isometric view with O, P, Q, R all
readable, hidden edges dashed. Triangle PQR light green #0cc281, edges from O violet #7b61ff. Label "6" on one edge only until sol1. Lines are 0-based.
An equal-sided look on screen would give the shape away: use a view in which PQ, QR and RP have clearly different drawn lengths. Tag "not to scale".

## Scenes
- intro: a plane slices the corner; the cut face shows with "?".
- question: L1 cube + "6"; L2 O, then the edges to P, Q, R; L3 triangle fills, "area = ?"; L4 choice row.
- asked: L0 pulse OP, OQ, OR. L1 draw PQ, QR, RP. try1: pause card, 5 s.
- sol1-side: L0 "side 1, side 2, side 3" list. L1 the bottom face lights up with PQ on it. L2 that face flat beside the cube: 6, 6, right angle at O. L3 PQ² = 36 + 36 = 72.
- sol1-area: L0 light the other two faces with QR and PR. L1 three equal ticks, flat equilateral triangle on the right. L2 formula √3/4 × side².
  L3 72 drops into side². L4 72 ÷ 4 = 18. L5 reveal 18√3. L6 badge C.
- sol2: L0 "½ × base × height". L1 PQ = √72 = 6√2. L2 M (3,3,0), OM = 3√2. L3 tint triangle ROM, right angle at O, OR = 6. L4 RM² = 36 + 18 = 54, RM = 3√6.
  L5 RP = RQ ticks, right angle at M. L6 3√2 × 3√6 = 9√12. L7 √12 = 2√3, 9 × 2√3 = 18√3, tick.
- traps: L0 D: ½ instead of ¼ in the formula. L1 E: the 4 missing. L2 A: small triangle with side 6. L3 B: OR (6) and RM (3√6) side by side, leaning RM glows.
- variant / try2: cube 10, dots P, Q, R four from O on each edge (short of the corners), "area = ?".
- variant-sol: L0 grey out 10; 4, 4, right angle in one face. L1 16 + 16 = 32, three ticks. L2 32 ÷ 4 = 8. L3 reveal 8√3.
- recap: L0 the three faces light in turn. L1 three equal sides. L2 cheese cube loses a corner, SignOff "Bye for now!".

## Not on screen early
"Equilateral" or equal ticks before sol1-area L1; 72 as a length squared before sol1-side L3; 18√3 outside the choice row before sol1-area L5; 8√3 before variant-sol L3.

## Traps
D: ½ for ¼ (bank note). E: ¼ left out (bank note). A: edge 6 used as the side. B: edge OR used as the height, ½ × 6√2 × 6.

## Thumb
Hook "How big a cut?" Figure: cube with the corner triangle PQR shaded and "?", label 6; no face diagonal lengths, no equal ticks.

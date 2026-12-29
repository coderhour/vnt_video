# Review: 2026-12-24-midpoints-shaded-inside-abcd
Solved fresh: ABCD = 20 (shoelace), shaded 10 (A); variant 34 / 2 = 17. Agrees with bank, narration, verify.py and the scenes.

1. MUST · sol1-half:7: the "Choice A" chip covers the 2 of ½ × 20; the fraction rows above it touch. Fix: respace the rows (160 / 340 / 520, chip 715).
2. MUST · sol1-half:3: the two ¼ rows overlap in height. Fix: 160 / 340 / 520.
3. MUST · sol1-half: the ¼ of corner D sits on side DC, the ¼ of corner B on the shaded edge. Fix: at the middle of each corner.
4. MUST · sol1-box: both "2" labels sit on the sides of ABCD, letter D is crossed by the red dashed line. Fix: into the wide end of each triangle; D inside the shape.
5. MUST · try1: letter A touches the question card (the unrendered shift left). Fix: figure 20 px right, card 10 px narrower.
6. MUST · sol2:1-2: "5" and "1" cover the sides of ABCD. Fix: above and below their dots.
7. MUST · sol2: rows 5½ − ½ and ½ × 4 × 5 touch. Fix: respace.
8. NICE · sol2:2+: the "3" ruler stays without its number and reads as part of the figure. Fix: ends with the 3.
9. NICE · question: marked words change weight, so the card text jumps to other lines. Fix: highlight without a weight change.
10. NICE · all equations: "36− 16", "×6" set tight on one side (split KaTeX). Fix: empty atoms in EqSplit.
11. NICE · sol1-half, sol2: midpoint dots and the "4" tinted by the triangles drawn over them. Fix: draw them last.
12. NICE · sol1-half:1, :3: "triangle ABC" / "the other triangle" never shown. Fix: outline each while it is named.
13. NICE · traps:0: ABCD missing until "whole". Fix: outline stays through the scene.
14. NICE · traps:1: the 5 in 20 − 5 has no "where from". Fix: row "5 = ¼ of 20".
15. NICE · traps:3: the wrong width 6 isn't on the figure. Fix: red line along the grid's bottom edge.
16. NICE · variant:0: empty grid until "corner". Fix: shape on "big shape".

## Fixed
1. rows respaced, chip clear of the fraction.
2. rows respaced.
3. both ¼ labels sit inside their corners.
4. "2" labels in the wide ends; D inside the shape in this scene.
5. figure 20 px right, card 750 wide; B still ends before x 1880.
6. "5" above, "1" below the dots.
7. rows respaced.
8. ruler ends with its 3.
9. local highlight, card text no longer moves.
10. empty atoms, and no flex gap in all-KaTeX rows.
11. dots and "4" drawn after the fills.
12. ABC and ACD outlined in violet while named.
13. outline drawn through the whole scene.
14. row "5 = ¼ of 20" added.
15. red line along the bottom edge of the grid.
16. shape appears on "big shape" (grid alone before it, as the voice names the grid first).

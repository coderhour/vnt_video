# Review: 2026-12-24-nine-diagonals-crossing
Solved again: 4 of 6 corners = 15 (C); variant 4 of 9 = 126. The composition's own code gives 9 diagonals and 15 separate crossings (closest pair 51 px), and every dot is a computed crossing.

1. MUST asked: the hexagon's top corner touched choice chip C. Smaller and lower.
2. MUST try1: chips touched the question card and the hexagon touched the chips. Chips lower, hexagon to their right.
3. MUST traps line 5: "(12 + 18) ÷ 2" ran into the caption, and the equations in cards B and D sat on the border. Tighter cards, row higher.
4. MUST sol1-total: chip E ended at x = 1900. Row moved left.
5. MUST sol1-long, sol1-short, sol2: the ring on the top corner touched the chapter pill. Smaller rings, hexagon 8 px lower.
6. NICE variant: some crossings were 0.3 px apart, so they looked like three diagonals through one point, against the question. New nine-corner shape.
7. NICE traps line 5: "= 15" came 10 frames after its word and stayed just 2.0 s. Cue on "half".
8. NICE sol2 lines 2-3: empty right side. Add three tags.
9. NICE sol2 line 4: "4 corners = 1 crossing" is not an equation. Use an arrow.
10. NICE asked: the red cross hid the dented shape. Put it beside the shape.
11. NICE recap: "1 / crossing" broke over two lines. Break before "make".
12. NICE variant-answer: confetti briefly crosses the equations.

## Fixed
1. Scale 0.47, top at y 515.
2. Chips at y 475, hexagon right of them.
3. Cards 280 px high, row at y 728, clear of the caption.
4. Row ends near x 1860.
5. Rings r 22, hexagon at 848 - y (verify.py, brief.md and the thumb's viewBox follow).
6. Closest crossings now 16 px apart; verify.py asserts the shape and the gap.
7. Cue on "half", 2.3 s on screen.
8. "a four-sided shape", "diagonals cross once", "sides never cross", each on its words.
9. Arrow.
10. Cross beside the shape.
11. Line break before "make".
12. Left: brief, and 126 stays readable.
Traps line 5 against HEAD: "and then you halve" became "then cut the total in half"; same maths, voice check passed.

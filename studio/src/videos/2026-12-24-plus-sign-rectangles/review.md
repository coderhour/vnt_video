# Review: 2026-12-24-plus-sign-rectangles

Solved by brute force before opening the scenes: 29 (D), variant 33. Voice and screen both say that a square counts as a rectangle.
1. MUST, traps (A, E): the third-row chip touches the bottom border of its card. Fix: taller card, wider row spacing.
2. MUST, sol1-overlap / variant-sol: the "= ?" is on screen for 4 / 16 frames before it fades, and the equation jumps in size. Fix: one steady row, result with its word.
3. MUST, sol1-count: each count (x5, x3, x2...) vanishes after about 1 s, so the sum 5 + 4 + 3 + 2 + 1 comes from nowhere. Fix: a small table that keeps length and places.
4. MUST, recap: "Add them up." is up for 1 s. Fix: the steps stack and stay.
5. MUST, variant + try2: the screen only asks "How many rectangles?"; "of any size" and the square rule are missing. Fix: add both.
6. MUST, sol1-overlap, sol2, try1, tall cross: chips or figure end 8 to 17 px above the caption box. Fix: move them up.
7. MUST, sol1, sol1-overlap: stacked chips are about 5 px apart and touch while popping. Fix: 115 to 120 px spacing.
8. NICE, traps C: "x2" on the middle square flashes for 0.5 s, and the third row is empty. Fix: start it with "twenty-eight", add "middle: counted 0 times".
9. NICE, traps B: "25 small squares" with only a dashed outline. Fix: draw all 25 cells.
10. NICE, all equations: uneven spacing ("4+ 4", "15 +15", "length 1 : 9"). Fix: KaTeX operator spacing in EqSplit.
11. NICE, sol1:1: the four 2 by 2 tries take 0.8 s each and end before "two by two". Fix: 1.2 s each. "in the row or the column" showed 2 s before it was said.
12. NICE, thumb: the "?" touches the top line of its square. Fix: smaller, centred. The hook "Spot Them All" is fine (true, no answer, no title word).
13. NICE, verify.py never checked the drawn cells and highlights. Fix: asserts that read Composition.tsx.

## Fixed
1. Cards 380 px high, about 25 px between the chip and the border.
2. One row at one size: 30 − 1 = 29 and 34 − 1 = 33, each part with its word.
3. length / places table fills in and stays through the sum.
4. The recap steps stack and stay until the sign-off.
5. Both scenes show "How many rectangles of any size?" and "(A square counts as a rectangle.)".
6. Moved up: at least 28 px above a two-line caption.
7. Chips 115 to 120 px apart.
8. "×2" from "twenty-eight"; chip "middle: counted 0 times" added.
9. All 25 cells drawn.
10. Even spacing in every equation row.
11. 36 frames per try; the chip appears on "lies".
12. "?" smaller and centred; hook kept.
13. Asserts added: 5 + 5 squares with the middle drawn once, 7 + 3 for the variant, every highlight real, every red one not, the 30 strip places = all 29 rectangles + the middle square again.

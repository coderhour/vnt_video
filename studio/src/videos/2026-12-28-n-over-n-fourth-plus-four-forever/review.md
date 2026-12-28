# Review (fresh, 2026-12-28)

Blind re-solve: n/(n^4+4) = 1/4 (1/((n-1)^2+1) - 1/((n+1)^2+1)), so 1/4 (1 + 1/2) = 3/8 (B). Variant 2 (1/2 + 1/5) = 7/5. Matches the bank; no wrong maths on screen, no parent leftovers.

1. MUST, asked: the running-total bar was exactly to scale (first bar 1/5, limit mark 3/8), so the answer could be measured before the pause. Draw it off-scale and say so.
2. MUST, every scene with choices: the fractions stuck out of the 120 px chips, top and bottom. Taller chips.
3. MUST, intro / try1: the fractions stuck out of the 140 px cards and touched the n tags. Taller cards.
4. MUST, variant-answer: the upper arc ran through the denominator of the formula. Move the formula right.
5. MUST, sol2-finish: -1/101 and -1/122 ran into each other. Spread them, same row for 10^2+1 and 11^2+1.
6. MUST, sol1-split: two formulas cross-faded on top of each other; rows touched. Stagger the swap, more row pitch.
7. MUST, struck tiles: the strike lay exactly on the fraction bar, so nothing looked crossed out. Diagonal strike.
8. MUST, prompt, trap, variant and recap cards, sol1-list and sol2-factor formulas slid under the chapter pill. Move down.
9. MUST, sol2-factor: blank stage for the first 4 s. Show the term from the start.
10. NICE, sol1-chain: the two grey arcs met above the dots and one looked solid. One above, one below, both dashed.
11. NICE, sol2-split: "2 steps" touched the B row. sol1-list: header glued to the formula, nearly empty first line, the "?" left before 260 came.
12. NICE, sol2-finish: "shrink to 0" should be "shrink toward 0". Question: "general term" -> "each term", as spoken.
13. NICE, captions broke inside "2 x 10". Thumb: the two rows of fractions touched.

## Fixed
1. Off-scale bar, labelled "not to scale"; verify.py asserts it never reads nearest 3/8.
2. Chips 152 px high, fractions inside.
3. Cards 180 px high, tags clear.
4. Formula at x 960, clear of the arc and the tags.
5. Labels at x 1525 and 1745, no overlap.
6. Second formula starts when the first is gone; rows 180 px apart.
7. Strikes are diagonal; tiles 156 px high.
8. All tops at y >= 122.
9. The term is on screen from frame 4.
10. Arcs mirror the red ones (above / below), real dashes.
11. Spacing fixed; first line shows n/(n^4+4) -> 1/? - 1/?; "?" stays until 260.
12. Both reworded.
13. Non-breaking spaces around x in captions (voice and timing unchanged); thumb rows apart.

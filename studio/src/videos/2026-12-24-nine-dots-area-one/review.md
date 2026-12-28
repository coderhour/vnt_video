# Review: 2026-12-24-nine-dots-area-one
verify.py OK (32 = D, variant 8); every scene number, chip and figure re-checked against the question. No parent leftovers, no early answer.

1. **MUST** sol2-level L4: the four length-1 shelves join up into two long green bars, so "two each" can't be seen (it looks like a shelf of 2). Fix: a gap at each end of every short bar.
2. **MUST** sol2-level L3–L4: `3 + 3 + 3 + 3 = 12` has no label and "shelf length 1 / height 2" sits right under it, as if it belonged to that sum. Fix: "shelf length 2, height 1" above the first sum, "shelf length 1, height 2" above the second.
3. **MUST** asked L1: "tilted ones count" sits beside a triangle of area 3/2, which does NOT count (trap E). Fix: label "tilted: still a triangle".
4. **MUST** variant-answer L2: `2 × 2 = 4` is gone about 1.1 s after it is spoken. Fix: keep the row and move the rows below it down.
5. **NICE** sol1-legs L2: `= 1` stays 1.6 s. Keep the row until the ×4 count starts.
6. **NICE** all scenes with choices: the choice row touches a 2-line caption. Move it up 16 px.
7. **NICE** sol1-legs, sol1-skinny, others: uneven gaps around × and = (`½× 1  × 2= 1`).
8. **NICE** sol1-skinny L3: the 4th triangle is bold for 8 frames only. Start it earlier.
9. **NICE** question: the left "1" is 20 px above the middle of its bracket (the variant scene has it right).

## Fixed
1. Short bars now stop before each dot: four separate shelves.
2. Each sum has its own "shelf length / height" line above it.
3. Label reworded.
4. The row stays to the end of the scene; the rows below moved down, the badge 15 px right.
5. The row stays through L3; "2 diagonals" and the ×4 count moved below it (they would have touched the ½).
6. Default y 760 → 744 (pause card unchanged).
7. Same gap before every × and =, also round the recap arrow.
8. It starts just after "each".
9. Label centred on the bracket.

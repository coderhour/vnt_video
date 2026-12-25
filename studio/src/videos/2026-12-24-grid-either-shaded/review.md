# Review: 2026-12-24-grid-either-shaded
Bank answer 56 = C, variant 21: solved, verify.py recomputes both and every spoken number. No parent leftovers (falling diagonal, choices, traps and variant are this question's).

1. MUST variant: the "Your turn!" chip runs into the top-left corner of the 3 by 3 grid. Fix: move the grid right.
2. NICE sol2 L5: "two lines on one side, three on the other: six ways" has nothing on the grid. Fix: light the 2 top lines and 3 bottom lines.
3. NICE sol2 L8: "two miss both middle rows" is only said. Fix: show the top row alone and the bottom row alone in red.
4. NICE variant-answer L5: 21 floats between two rows, far from "25 - 4 =". Fix: put it on that row.
5. NICE sol1-overlap L7: 56 sits lower than "72 - 16 =". Fix: center it on the row.
6. NICE asked L2: the "one or both" pill nearly touches the choice row. Fix: move it down.
7. MUST sol2 L9: the 56 is on screen for only 47 frames (< 2 s). Fix: keep the sum 30 frames into L10.

## Fixed
1. Variant grid moved 80 px right, clear of the chip; the question note moved with it.
2. Top lines (violet) and bottom lines (blue) light up with the words.
3. Top and bottom rows turn red on "two miss", the middle rows green again on "eight work".
4. 21 sits right after "25 - 4 =" (size 120).
5. 56 centered on its row.
6. Pill moved down 20 px.
7. The sum with 56 now stays until 30 frames into L10 (77 frames, 2.6 s).

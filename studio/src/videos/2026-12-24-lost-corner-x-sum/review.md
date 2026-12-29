# Review: 2026-12-24-lost-corner-x-sum

Re-solved blind: corners (7, 8), (−1, 6), (3, −2), sum of x = 9 (C). Variant: (11, 11), (−1, 7), (5, −5), sum of y = 13. verify.py passes. The meta.json description kept all its text; only the chapter lines were added.

1. MUST, sol1-steps L2–L6: the step arrows are drawn over the dots and hide the letters P, Q, R while the voice names them. Arrows under the dots, tips stop at the dot's edge.
2. MUST, sol1-steps L1: the slanted arrows aren't parallel to the sides (and the left one crosses its side) while the voice says "parallel". Offset them along the side's normal.
3. MUST, sol1-steps, sol1-sum, sol2: stacked chips overlap or touch. Give each its own slot.
4. MUST, grid labels: (−1, 6) is cut by the y-axis and an outline, (3, 7) by an outline, the variant's (−1, 7) by the y-axis. Move them.
5. MUST, variant-answer L4: the three new corners' dots show before they are spoken (the opacity helper is always 1). Key each to its word.
6. MUST, variant-answer: the board says "P / Q / R across", but the variant's corners were never named, and the left half is empty. Show the sketch with P, Q, R, then letters on the grid.
7. MUST, captions: "minus 1. 7, just" reads as 1.7; "(7, / 8)" and "1 / up" break over two lines. Caption overrides.
8. MUST, recap L2: "1 + 5 + 3" is up for only ~1.3 s before the sign-off. Show it from "as the x's".
9. MUST, recap L1: "3 possible places" shows on "three corners", and the outlines give the places before they are said. Key both to "three possible places".
10. MUST, traps L4: the red y's of the 12 trap stay lit in the 18 trap. Switch them off.
11. NICE, traps L3: "= 12" flashes for 5 frames. Drop it (the 12 chip is up), show "− 2" on "minus".
12. NICE, sol1-steps rows: "(5, 3) + (2, 5)" adds pairs, never explained. Write the spoken step: "(5, 3) 2 right, 5 up → (7, 8)".
13. NICE, sol2 L3: "neighbor" and "across" are not marked on the figure. Label its corners.
14. NICE, sol2 L8: "only the total? add, add, subtract" names the wrong step for a total. "only the total? pick this way!"
15. NICE, all sums: "7 +(−1) +3" has lopsided plus signs. Binary spacing.
16. NICE, question: unmarked phrases of the prompt are lighter than the rest, and the "sketch" tag stands alone before any dot. Same weight; tag comes with the first dot.
17. NICE, asked L2: the "3 places" pill touches the caption. Move it up.

## Fixed

1. Arrows run from dot edge to dot edge; P, Q and R stay readable.
2. Slanted arrows are parallel to their sides and clear of them.
3. Step list is plain colored text; the other chips have gaps.
4. Labels moved clear of the axes and outlines (grids shifted 40 px right).
5. Dots fade in on "eleven", "negative one", "five".
6. Sketch with P, Q, R (y's lit) on L1–L3, letters on the grid on L4–L5.
7. "minus 1. Seven, just…", no-break spaces in "(7, 8)" and "1 up"; "one diagonal's" for "1 diagonal's". Voice unchanged.
8. Second sum shows from "as the x's", ~2.4 s.
9. Text, dots and outlines come on "three possible places".
10. The y highlight ends with the 12 trap.
11. "= 12" removed, "− 2" comes on "minus".
12. Rows read "(5, 3) 2 right, 5 up → (7, 8)".
13. Corners labelled neighbor / across / missing.
14. Now "only the total? pick this way!".
15. Even spacing in every sum.
16. Same weight; the tag comes with the first dot.
17. Pill moved up 25 px.

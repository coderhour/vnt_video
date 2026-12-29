# Review: 2026-12-24-path-covers-36-percent
Solved blind: lawn 64% of the area, 8/10 of the side, path 2/10 = 4 m, side 20 (D). Variant: lawn 36%, 6/10, path 4/10 = 6 m, side 15. Both match.
Reworded lines against HEAD: sol1-lawn:4 (8/10 of the side, 16 of 20) and traps:3 (20 - 4 = 16) keep the same claim and numbers.

1. MUST asked: neither the question nor the choices are on screen. Fix: question card, choice row, then smaller fact and goal panels.
2. MUST sol1-lawn: the "Drawn to scale" chip (y 755) ends about 7 px above a two-line caption. Fix: y 730.
3. MUST variant-answer:2: the spoken "four tenths" is never shown. Fix: row "4/10 = 3 m + 3 m = 6 m".
4. MUST variant-answer: the "lawn" chip hangs over the lawn's edge onto the path; confetti is cut by the right edge; the fifths lines cross "36%" and vanish before "5 x 3". Fix: centre the chip, move the confetti and the label, hold the lines until 15.
5. MUST sol2:3: "ring = 36%" is up for only 1.7 s. Fix: hold it through line 4.
6. MUST verify.py checked 560/90 and 560/70, but the scenes draw 360/58 and 360/45. Fix: asserts that read every size from Composition.tsx, true-scale figures included.
7. NICE intro: off-scale garden without its note. Fix: "Not to scale" chip.
8. NICE sol2:5: "1 square = 2 m" next to "1 square = 1%" mixes a length with an area. Fix: "1 square: 2 m wide".
9. NICE sol2:2: grid lines run through "8 x 8 = 64". Fix: white tags.
10. NICE traps:4-5: the left half is empty. Fix: the 25 m garden to scale, with 21 m and 25 m.
11. NICE variant: "Your turn!" almost touches the garden and the 3 m tag. Fix: move it up.
12. NICE traps: the strikes run past their text. Fix: shorter.
13. NICE variant-answer: the garden changes to true scale without saying so. Fix: "Drawn to scale" chip.
14. NICE thumb: off-scale without a note. Left: a thumb holds 3-4 words, and its 2 m label reads about 12, not 20.

## Fixed
1. Question card and choices added to asked, with the two facts and the goal below.
2. Chip at y 730: clear of the two-line caption and of the fractions.
3. Row now reads "4/10 = 3 m + 3 m = 6 m", each part on its word.
4. Lawn chip centred, 36% sits between the fifths lines, lines stay until 15, confetti moved to the empty lower right.
5. "ring = 36%" stays through line 4.
6. verify.py reads the true-scale, off-scale and thumb sizes from Composition.tsx and checks ratio, share and ruler reading.
7. "Not to scale" chip added to the intro.
8. Row reworded to "1 square: 2 m wide".
9. "8 x 8" and "= 64" are white tags.
10. 25 m garden drawn to scale for choice E, with 21 m and 25 m.
11. "Your turn!" moved up to y 138.
12. Strikes shortened.
13. "Drawn to scale" chip added to variant-answer.
14. Not changed (thumb), see above.

# Review

Re-solved by hand first: 300 - 3·8·8 = 108 (C); variant 200 - 2·7·7 = 102. verify.py agrees.
Highlighted pages checked against a computed list: 36 grid cells in each hundred (108 in all), crossings 77/78/87/88, tiles 17/280/78 lucky, 123/300 not, first lucky page 7.

1. MUST sol1-grid: the grid ends at y=840, about 8 px above a two-line caption. Fix: 56 px cells, grid from y=220 to 780.
2. MUST sol1-three: the choice row ends about 6 px above the two-line caption and its equation box sits on the chips. Fix: move grids, equation and row up.
3. MUST traps: the choice row is squeezed between the last card and the caption. Fix: tighter cards, row at y=680.
4. MUST variant-answer: "= 98" is on screen only 1.4 s. Fix: keep the equation until "still".
5. MUST sol1-grid L1 and sol2-dodge L1: 2.5 to 3 s of empty stage; the L1 tiles sit left of centre. Fix: opening chips, tiles centred.
6. NICE sol1-grid: the "20" chips touch the "columns: ones digit" label. Fix: move the chips and the rows below down.
7. NICE sol2-dodge, variant-answer: digit strikes cut the box corner, not the digit. Fix: centre them.
8. NICE sol1-three: the strike on cell 00 is half hidden by its neighbours. Fix: centre it and raise the cell.
9. NICE traps A: no source for the 12. Fix: label "3 × 4 = 12 extras, removed twice".
10. NICE sol2-ends: 108 and the green C leave after 1.9 s and 1.4 s. Fix: hold them until "when the things".
11. NICE asked: the label under 123 is off-centre and says "plain". Fix: centred "not lucky".
12. NICE thumb: hook word "Page" is also in the title. Fix: "Lucky or Not?".
13. NICE recap: "subtract." wraps alone. Fix: size 64.

## Fixed
1. Grid is 56 px cells, y 220 to 780; about 68 px clear of the caption.
2. Grids at y=225, equation at 548, choice row at 690 (ends near 796).
3. Cards 108 px high from y=150, choice row at 672 (ends near 778).
4. "2 × 7 × 7 = 98" stays until "still", when the "98 unlucky" chip takes over.
5. "start small" and "300 pages" chips from the first frame; 00 … 99 centred.
6. "20" chips at y=340, rows below spaced again.
7. Strikes cross the digits.
8. Strike on 00 centred and fully visible.
9. Label now "3 × 4 = 12 extras, removed twice".
10. 300 - 192 = 108 and the green C stay until "when the things".
11. "not lucky", centred under 123.
12. Thumb hook "Lucky or Not?".
13. Recap card on one line.
Also: asserts for the highlighted pages added to verify.py. Narration unchanged.

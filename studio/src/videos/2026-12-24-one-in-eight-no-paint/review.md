# Review: 2026-12-24-one-in-eight-no-paint
Solved blind: (n-2)/n = 1/2, n = 4, 6 x 2 x 2 = 24 (A). Variant: (n-2)/n = 4/5, n = 10, 6 x 8 x 8 = 384. Agrees with the bank and verify.py.

1. MUST, sol1 L2: pale ghosts of the shell stay round the hidden block, and the red arrows point at nothing. Fix: the shell fades out completely; a row of cubes shows an edge losing one cube at each end.
2. MUST, results on screen under 2 s: sol1 "2 shorter", "too small", "our cube!", "2 x 2 = 4"; sol2 height bar, edge 4, "= 24" (0.7 s); traps "not 3"; variant-answer 27 and edge 10. Fix: hold them into the next line.
3. MUST, traps: C and E are struck only in the last half second of their line. Fix: strike when the explanation starts, hold into the next line.
4. MUST, variant card and try2: the stacked 64/125 runs into the text lines above and below. Fix: write 64/125 inline, like the 1/8 of the main card.
5. MUST, variant-answer L3: the stacked 4/5 is jammed between the equation and the bar. Fix: inline 4/5 and more room.
6. MUST, variant-answer L6: the chime plays over the spoken 384 and the badge touches the equation. Fix: badge, confetti and chime at the end of the line, badge moved to free space.
7. MUST, recap: a 6 x 6 side and a 5-wide cube belong to neither the question nor the variant. Fix: the question's 4-wide cube and 4 x 4 side.
8. MUST, sol2 L3: white "half" labels have a white outline and blur. Fix: violet outline.
9. MUST, sol1 L1, sol2, variant-answer, recap: the hidden block is only a dashed line on blue. Fix: solid violet block in a pale shell, as in the 3- and 4-wide pictures.
10. NICE, asked L2: the green ring cuts into the neighbouring cubes. Fix: smaller ring.
11. NICE, question / asked / pause cards: key phrases look fainter than the rest. Fix: normal weight for the card, highlighted key phrases on asked and pause.
12. NICE, pause cards: the little cube almost touches the caption. Fix: move it up.
13. NICE, equations built in parts are spaced unevenly ("6 x4 =?") and jump at the reveal. Fix: real KaTeX spacing.
14. NICE, trap strikes stick out of the chips; the strike on 125 sits high; the A in the green chip is faint; recap cards leave one word alone on a line. Fix: adjust.
15. NICE, variant-answer L3: why 10? Fix: split the fifths into 2 cubes each, so 10 can be counted.
16. NICE, verify.py doesn't check the drawn cubes. Fix: assert grid sizes, hidden blocks and coloured cells read from Composition.tsx.

## Fixed
1. Shell fades out completely; arrows replaced by a row of cubes ("one edge") with both end cubes marked red.
2. All these results now stay about 2 s or longer, held into the next line where needed.
3. C is struck at "four minus two", E at "twice", B at "they"; C and E stay until the next choice's number.
4. 64/125 inline on the variant card and try2.
5. Inline 4/5 above the bar, bar moved up.
6. Badge, confetti and chime at the end of the line; badge right of the equations.
7. Recap uses the 4-wide cube and a 4 x 4 side.
8. Violet outline on the "half" labels; bars 20 px lower, clear of the equation.
9. Solid violet block in a pale shell in all these scenes.
10. Ring made smaller.
11. Card text in normal weight; key phrases highlighted on asked and try1.
12. Little cube moved up 45 px.
13. Equation parts use KaTeX spacing; no jump at the reveal.
14. Strikes, the A in the chip and the recap line breaks adjusted.
15. Each fifth splits into 2 cubes, 10 in all.
16. verify.py asserts the grids, hidden blocks and the painted-face count of every coloured cell for edges 4 and 10.

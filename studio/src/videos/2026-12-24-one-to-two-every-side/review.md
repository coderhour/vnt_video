# Review: 2026-12-24-one-to-two-every-side
Solved again with coordinates before opening the scenes: A (0,0), B (1,0), C (0,1) gives D (1/3,0), E (2/3,1/3), F (0,2/3), each corner 2/9, DEF 1/3 of 45 = 15 (choice C). Variant: each corner 3/16 of 80 = 15, DEF 35.
sol1b line 1 against `git show HEAD:`: "BE is 1/3 of BC, BD is 2/3 of AB" became "1/3 of side BC, 2/3 of side AB". Same claim, 1/3 x 2/3 x 45 = 10, and the scene lights BE and BD.

1. MUST sol2:6-7: "15" sat on the crossing of three grid lines. Fix: put it in a filled badge.
2. MUST sol2:5: 9 - 6 = 3 was not visible, corners B and C only flashed and never got a "2". Fix: tint each corner half and label it "2", badge "3" on DEF, then "15".
3. MUST sol1:4-6: "30" (area ABF) was printed inside the green DEF next to its "?", so it read as the area of DEF, and it touched a dashed line. Fix: hide DEF while ABF and ADF are sized, move the label, drop "30" when "10" comes.
4. MUST sol1:4, 6: the area rows ended at x 1880 or beyond. Fix: smaller, further left.
5. MUST try1: the countdown ring touched the caption. Fix: smaller ring.
6. MUST traps:3-4: rows ended near y 835, and the fractions nearly touched. Fix: "1/3 for both sides" in words, equations moved up with a gap.
7. MUST variant-answer:0: the corner A fill was already at 1/4 while the dots were still gliding there. Fix: the fill follows the dots.
8. NICE sol2:1-3: the outline of DEF crossed the tiles and their "5" labels while they were counted. Fix: hide it until line 5.
9. NICE sol2:3-6: "45 / 9 = 5" stood below later rows, and the screen said "tiles" where the voice says "small triangles". Fix: reorder, same word.
10. NICE sol2:3: the "5" labels left as soon as line 2 ended. Fix: hold them into line 3.
11. NICE all equations built in parts: no space after the operator. Fix: proper spacing.
12. NICE asked: coloured sides covered the dots D, E, F, and the arrow C to F started below the triangle. Fix: dots on top, shorter arrows.
13. NICE pause and variant cards: "1 : 2" alone on a line. Fix: break before "= CF : FA".
14. NICE verify.py did not look at the scenes. Fix: assert the ratios and areas of the drawn regions, and that the labels clear the lines.

## Fixed
1. "3", then "15", in a filled badge.
2. Corners A, B, C keep their tint and a "2" each, DEF shows "3".
3. DEF hidden during the ABF / ADF steps, "30" moved to clear space and gone at "10".
4. Rows at 56 px from x 1110, ending near x 1866.
5. Ring scaled to 0.53, ends near y 822.
6. Rows end near y 805 with a clear gap.
7. Corner fills use the gliding position.
8. Outline hidden in lines 1-4, back at line 5.
9. "45 / 9 = 5" moves to the top, "4 small triangles".
10. The "5" labels stay until "one part".
11. Spacing fixed in the shared equation helper of this file.
12. Dots drawn last, arrows start inside the triangle.
13. Break moved.
14. Asserts added to verify.py, all pass.

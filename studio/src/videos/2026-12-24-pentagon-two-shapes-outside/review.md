# Review: 2026-12-24-pentagon-two-shapes-outside

Re-solved with own coordinates before opening the scenes: 39 (bank key), variant 45. All shapes regular, triangle and square outside the middle shape.

1. MUST, every scene with the pentagon or hexagon: the figure is off-scale (35° drawn, 36 is a choice) with no "not drawn to scale" note. Add a 48 px note from frame 0.
2. MUST, sol1-gap, sol1-iso, traps 102 and 24: the 1.2× zoom ran the pentagon's top under the chapter pill and lost D and E. Drop the zoom.
3. MUST, trap 24: "a square corner is 90°" showed 1.6 s before "ninety"; 90° then stayed only 1.5 s. Key it to the word, longer hold.
4. MUST, trap 24: the 132° row ran past x 1880 and out of the column. Move the trap column left.
5. MUST, variant-answer: the 45° labels crossed their angles' sides and a tick; the one at I didn't fit. Keep it at G inside the angle, equal arc at I.
6. MUST, sol1-gap: the "full turn" circle never closed (dash shorter than the circumference).
7. MUST, sol1-corner: 108° stayed under 2 s. Longer hold.
8. MUST, try1 and thumb: the "?" sat on side BF.
9. MUST, variant-answer: 120, 60, 90 were on screen before they were spoken.
10. NICE, sol1-gap, sol1-iso, sol2, recap: sparse right side.
11. NICE, question and variant cards: text reflowed when a phrase was highlighted; the variant card touched the chapter pill.
12. NICE, sol1-iso: F and H still said "?" after 39° was spoken.
13. NICE, C labels sat on the turn arrows; turn arrows cluttered the variant answer.
14. NICE, asked: "Regular" row wrapped onto a second line.
15. OK, recap L3 reword ("Add some shapes to a hexagon or a square"): same meaning as the committed line, no number in it.

## Fixed
1. Note in every off-scale figure, both pause cards included. The FBH triangle in sol2 and traps 51/36 is true to scale (asserted), so no note there.
2. Zoom removed; all of A–H visible.
3. 90° appears with "ninety"; traps hold 1.4 s, so it stays 2.2 s.
4. Trap column starts at x 930; the row ends inside 1880.
5. 45° inside the angle at G, equal green arc at I.
6. Circle closes.
7. Hold 1.2 s; chapter times in meta.json updated.
8. "?" moved inside the angle in both.
9. Each term appears with its word.
10. Rows per shape, shared-side rows, "M: the middle of FH", BF = BH, an isosceles figure in the recap.
11. Highlight no longer changes weight or padding; variant card moved down.
12. Both show 39° on the reveal.
13. C labels moved; the arrows fade out fully.
14. One line.
15. Nothing to change. verify.py gained asserts for regular / outside shapes and the true-scale triangle.

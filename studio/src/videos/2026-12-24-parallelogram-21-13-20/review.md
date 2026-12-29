# Review: 2026-12-24-parallelogram-21-13-20
Solved blind with coordinates: A(0,0), B(21,0), D(5,12), so BD² = 16² + 12² = 400: 20 is diagonal BD, as worded. Area 252 = C. Variant D(7,24): BD² = 10² + 24² = 676, area 408. Both agree.
Length 9742 frames = 5:25 (not 5:10); recap starts at 9180 = 5:06 and lasts 18.7 s. All six chapter times match. No trapezoid text or numbers left.

1. MUST every figure and the thumb: diagonal BD was never drawn, "20" floated inside the shape. Fix: draw BD.
2. MUST intro, question, asked, try1, thumb: the "?" sat inside triangle BCD, so with BD drawn it asks for half (trap 126). Fix: "area = ?" above DC.
3. MUST variant, try2: drawn to scale before the pause (17 as ruler gives height 24). Fix: off-scale with a note, true scale in the answer.
4. MUST sol2 L4: the 5-12-13 chip hid the letter D while the voice says "triangle A B D". Fix: chips to the top.
5. MUST sol2 L4: "21 × 12 = 252" was gone after 0.8 s. Fix: keep it to the end, right of the triangle.
6. MUST asked L0: off-scale figure without its note. Fix: note from the start.
7. MUST try1: "20" sat on side AB, the note touched the countdown ring. Fix: bigger figure, note moved.
8. MUST variant-answer: "17 − x" is used but not on the figure; 17 almost touched the caption. Fix: label HB, raise the figure.
9. NICE sol1, variant-answer: 25 and 49 have no "where from". Fix: 13² − 5² and 25² − 7².
10. NICE sol1-solve: corner C read as part of the row ("C h² ="). Fix: figure 40 px left.
11. NICE sol2: 13 and 20 touched their lines, the shared 12 was tinted. Fix: move them, draw the 12 on top.
12. NICE question card: marked words changed weight, so "AD = 13" broke over two lines. Fix: same weight, no break.
13. NICE asked chips crowded; trap tag 14 px from its border; trap and recap chips wrapped badly. Fix: respace, shorter texts.
14. NICE variant-answer, recap: colour fills tinted the labels. Fix: fills below labels.
15. NICE question: the figure slid behind the card for half a second. Fix: no slide.
16. NICE verify.py checked other coordinates than the drawn ones. Fix: asserts read Composition.tsx. Unused helpers removed.

## Fixed
1. BD drawn everywhere, thumb too.
2. "area = ?" above DC.
3. Off-scale until the answer, then "now drawn to scale".
4. Chips at the top, D visible.
5. Row stays to the end of the scene.
6. Note shown from the first frame.
7. Figure and note moved, all labels clear.
8. "x" and "17 − x" labelled, 17 back for the area; figure raised.
9. Both squares shown.
10. Figure moved.
11. Labels moved, 12 on top.
12. No reflow.
13. Chips respaced and on one line.
14. Labels on top.
15. Figure stands still.
16. Asserts added, dead code removed.

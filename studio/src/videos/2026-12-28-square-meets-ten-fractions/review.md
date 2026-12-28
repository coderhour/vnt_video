# Review: 2026-12-28-square-meets-ten-fractions

Own answer first: x = 5 − √(25 − 10n) with n = −4 … 2, so 7 (C). Variant x² = 6{x}: 5. verify.py passes; no wrong maths and no template leftovers in the scenes.

1. MUST: every graph scene (sol1, traps, variant-answer): the tick labels under the axis are cut by two-line captions. Fix: raise the figure 22 px.
2. MUST: variant-answer: the violet squares "4" (left) and "1" (right) sit on the teeth, the dashed line and a solution dot. Fix: a clear place per label; same for "4" and "1" in sol1-count.
3. MUST: sol1-count: "10" is clipped at the right, and the zoomed views have no tick labels, so "the tooth at zero" can't be found. Fix: wider clip, zoom that keeps the tick labels.
4. MUST: sol1-last L3: the last row touches the caption. Fix: rows higher.
5. MUST: sol1-last L5: the answer chip touches the zoom circle, and nothing says what the circle magnifies. Fix: more space, matching ring on the graph.
6. MUST: try2: the equation breaks over two lines ("x² =" / "6{x}?"). Fix: size 50, one line.
7. NICE: asked: choices almost touch the question card. Fix: spacing.
8. NICE: try1: the pause screen never says what {x} is. Fix: add {x} = x − ⌊x⌋.
9. NICE: sol2-solve: the left and right equations of row 3 read as one line. Fix: move the right column.
10. NICE: sol2-test: the 7 chip touches the pill below; line 0 doesn't show the range the voice says. Fix: spacing, add −√10 < x < √10.
11. NICE: sol1-count L3: "k², for the whole number k" is unexplained and appears for under a second. Fix: a concrete example, earlier.
12. NICE: sol1-graph L4: "8 steps" stays just under 2 s. Fix: cue on "that's eight".

## Fixed
1. Both figures raised 22 px (brief.md and verify.py updated); the labels are clear of every caption.
2. sqOff() in Fig.tsx gives each square label a clear place in both figures.
3. Clip widened to x 1160; one zoom centre keeps the tick labels visible.
4. Rows moved up, the last one ends near y 790.
5. Chip and circle separated; violet ring marks the magnified spot.
6. Question on one line.
7. Choices and rows spaced.
8. Definition of {x} added to the pause screen.
9. Right column moved to x 1440.
10. Chip and pills spaced; the range shows during lines 0 and 1.
11. Now "a tooth ending at 2: the parabola is at 2² = 4", cued on "the parabola".
12. Cued on "that's eight".

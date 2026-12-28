# Review: 2026-12-24-midpoint-cuts-diagonal
Answer 16 and variant 45 confirmed by verify.py; no parent leftovers; no early 16 or 45.
1. MUST, traps L3 (32): the voice and the label say "the 2 white pieces" while DAX and DYC are filled red. Fix: leave them white, outline them in red.
2. MUST (judge), before the pause: BUILD.md forbids a labelled length that, used as a ruler, lands nearest the answer. At 2 : 1 the 12 as ruler reads 12, nearest 16.
   Fix: none exists. The shaded part is 1/6 of any rectangle with true midpoints, so for a drawn ratio r the rulers read 24/r (the 12) and 32r/3 (the 8), and their product is always 16².
   One of them is therefore ≤ 16, and 16 is the smallest choice, so that ruler lands nearest 16 at every ratio. Only a false figure (E or F off the midpoints, against the tick marks) would avoid it.
   2 : 1 stays: it reads 12 and 21⅓, never exactly 16 (a true 12 : 8 drawing reads 16 with both), and the figure is tagged "not to scale".
3. NICE, variant-answer L1–L3: the green DXY lies over the bowties, so each big triangle shows in two colours. Fix: green only from L4.
4. NICE, sol1-x L4–L6: stacked fractions nearly touch. Fix: `AB = DC` beside the first row, more space between the rest.
5. NICE, sol2 L8: the two fraction rows nearly touch. Fix: spread them.
6. NICE, sol2 L4: "1½" touches the arrow down to F. Fix: move it right.
7. NICE, thumb: 12 and 8 on a 2 : 1 figure without the "not to scale" tag. Fix: add it, or leave it out to keep the thumb clean.

## Fixed
1. Red outlines, white inside.
2. Kept at 2 : 1; the impossibility and the two readings are asserted in verify.py, reason in brief.md.
3. Green starts with "X Y is half of A C".
4. Rows moved.
5. Rows moved.
6. Label moved.
7. Left as it is (deliberate): the tag would clutter the thumb.

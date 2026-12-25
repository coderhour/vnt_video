# Script review: 2026-12-24-touch-a-shaded-square
Blind answer 56 = choice C = bank = script. Variant recomputed: 20. Counts 36, 16, 40, 72, 100, 12 + 12 + 32 all recomputed.

1. MUST sol2 L2: "Five times four, over two" never says why over two. Fix: "halved as order doesn't matter".
2. NICE sol2 L5: "Its row takes two lines on one side, times three on the other" is hard to follow by ear. Fix: plain wording.
3. NICE verify.py: the brief's example rectangles were unchecked.

## Fixed
1. Reworded (same line in grid-either-shaded); brief note added.
2. Reworded (same line in grid-either-shaded).
3. Asserts added.

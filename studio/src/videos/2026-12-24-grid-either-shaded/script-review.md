# Script review: 2026-12-24-grid-either-shaded
Blind answer 56 = choice C = bank = script. Variant recomputed: 21. Counts 36, 16, 44, 72, 100, 9, 4 all recomputed.

1. MUST sol2 L2: "Five times four, over two" never says why over two. Fix: "halved as order doesn't matter".
2. MUST traps L5: the bank has no note for 100, so the story must be worded "what you'd get if you...".
3. NICE traps: "One hundred in all" was used for 44 before the 100 was explained. Fix: order 16, 72, 100, 44.
4. NICE sol2 L5: hard to follow by ear. Fix: plain wording.
5. NICE title, brief: "Grey" is the British spelling. Fix: "Gray".
6. NICE verify.py: the brief's example rectangles were unchecked.

## Fixed
1. Reworded (same line in touch-a-shaded-square); brief note added.
2. Reworded (now traps L3).
3. Lines reordered, brief trap lines renumbered.
4. Reworded (same line in touch-a-shaded-square).
5. Title in meta.json and brief changed.
6. Asserts added.

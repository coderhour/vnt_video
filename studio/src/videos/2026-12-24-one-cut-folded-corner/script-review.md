# Script review: 2026-12-24-one-cut-folded-corner
Blind answer 3 (B, flood fill of the open sheet), variant 5: both agree with the script. Every rule, count and trap was checked line by line; every trap done as spoken gives its own choice.

1. MUST brief, question L2: "folds right-to-left, then top-to-bottom" puts the folds on the right and top; the question has them on the left and bottom. The parent's `FoldSheet` really animates it that wrong way. Fix: bottom half up, then left half to the right (so the left fold is also the first to open, as in sol1-unfold).
2. MUST variant:1: "five along the top side" says and labels the variant's answer (5) before its pause. Fix: cut from six along the top to three up the right; still 5 pieces.
3. NICE meta description: "Some snipped bits fall apart, and some are…" isn't true (every bit has a partner). Fix: ask it as a question.

## Fixed
1. Brief gives the right fold directions and warns against reusing `FoldSheet` unchanged; same for the variant.
2. variant:1, verify.py (flood fill rerun with the new cut) and brief coordinates and labels changed.
3. Description line is now a question.

# Script review: 2026-12-24-two-train-cars-six-children

1. Blind answer 60 (C), variant 64: both agree with the bank and the script. All four choice tests recomputed.
2. MUST traps L1: "Two too many" (L2) has nothing to be compared with, because the test (children must equal adults after the move) is never said in this scene.
3. NICE verify.py: the numbers in variant L3 and variant-answer L1, L4 are not checked.

## Fixed

- 2: L1 now states the test; brief header added.
- 3: asserts added.

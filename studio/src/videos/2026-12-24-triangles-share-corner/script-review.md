# Script review: 2026-12-24-triangles-share-corner

Blind solve agrees with the bank and the script: 9, choice B; variant 30.

1. MUST traps L5: "rounded the crossings" to (5, 1) and (1, 5) is untrue: 1 1/2 does not round to 1 while 4 1/2 rounds to 5. Fix: "moved the crossings to the dots" (narration + brief).
2. NICE verify.py: trap values and the variant's 6 out of 10 and 50 were not tied to the lines. Fix: asserts added.

## Fixed

1. traps L5: "moved the crossings to the dots" (narration + brief).
2. verify.py: asserts added.

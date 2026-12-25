# Script review: 2026-12-24-four-square-on-diamond

Blind solve agrees with the bank and the script: 14, choice C; variant 28.

1. MUST sol2 L2: "The bottom half is a rectangle ... eight": 8 is not half of the shaded 14. Fix: "Start at the bottom with a rectangle".
2. MUST traps L4: "three small squares that the outside piece touches": it also touches a fourth one at the dot (6, 6). Fix: "that are even partly outside" (narration + brief).
3. NICE variant-answer L1: skipped the bottom left corner although the recap says to check all four. Fix: all four named (narration + brief).
4. NICE verify.py: traps 16, 12, 18 and the variant's 36 and 8 were not tied to the lines. Fix: asserts added.

## Fixed

1. sol2 L2: "Start at the bottom with a rectangle".
2. traps L4: "that are even partly outside" (narration + brief).
3. variant-answer L1: all four named (narration + brief).
4. verify.py: asserts added.

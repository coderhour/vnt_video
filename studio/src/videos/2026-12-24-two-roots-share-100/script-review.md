# Script review: 2026-12-24-two-roots-share-100

Blind answer agrees with the bank and the script; variant recomputed from its wording. Every spoken number, trap and caption checked. 4 (C), variant 3.

1. MUST traps:0: "Six and eight hide in between" the ends 0 and 100, but 6 and 8 are roots, not values of n. Say 36 and 64.
2. NICE sol1-whole:3: "whole number or a fraction" had no reason. Say that solving for root n gives whole over whole.
3. NICE sol1-whole:4: "a fraction" now points back to that quotient; verify.py checks both steps.

## Fixed
- 1: line, caption, brief and verify.py.
- 2: line and caption; assert added.
- 3: line and caption; assert added.

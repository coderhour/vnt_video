# Script review: 2026-12-24-thirty-to-forty-runs
Blind answer 5 (C) = bank = script; variant 20 to 29 → 7 agrees.
1. MUST, sol2-splits: "runs equal odd divisors, minus one" was only argued one way (a run gives a split). Nothing said why every odd × even split builds a run. Fix: one line after L2 (gap plus one is even, half of it is the first number).
2. NICE, sol1-board L4: runs of three had no "where from", unlike the other lengths. Fix: "Nine through eleven makes thirty, then …".

## Fixed
1. new sol2-splits L3 (old L3 to L5 are now L4 to L6), caption override, assert, brief updated.
2. sol1-board L4 reworded, assert and brief updated.

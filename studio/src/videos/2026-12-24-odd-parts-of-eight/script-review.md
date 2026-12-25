# Script review: 2026-12-24-odd-parts-of-eight
Blind answer 21 (D) = bank = script; variant 11 → 89 agrees.
1. MUST, sol1-last L2: "an odd sum" is heard as "the total is odd", which is false half the time. Fix: "The rest are still odd numbers, and the total is one smaller."
2. MUST, sol2-cases L4: "on two different numbers: six ways" had no "where from". Fix: own line, 3 + 2 + 1 pairs.

## Fixed
1. sol1-last L2 and its caption reworded.
2. sol2-cases L4 split into L4 and L5 (3 + 2 + 1 pairs); verify.py and brief renumbered.

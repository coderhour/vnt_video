# Script review: divisor-sum-24
Blind answer (own code): 3, C (14, 15, 23). Agrees with correct_index and the script; variant recomputed too: 2 (21, 31).

1. NICE sol2:7 jumps from 3 times 8 to 2 times 7. Fix: say "take one off each".
2. NICE traps:4 "also counted" follows trap D, so what it adds to is unclear. Fix: "the right three, plus…".
3. NICE sol2:4 caption "1 + 2 + 4, 7". Fix: "= 7", "= 13".
4. NICE verify.py did not check the ten divisor sums the brief puts on screen. Fix: asserts.

No MUST. No leaks; the list of brackets up to 24 and 32 is complete.

## Fixed
1. Line reworded, brief sol2:7 updated.
2. Line reworded.
3. Caption override.
4. Asserts added.

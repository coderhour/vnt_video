# Script review: 2026-12-24-divisors-30-to-4

Blind answer 9 (D) agrees with correct_index, the script and verify.py. Variant recomputed from its spoken wording: 7.
Every spoken number, trap story, brief and meta checked.

1. MUST traps:2-3 (choice C): "missed one of the orders" is a random slip. Fix: 8 is exactly the number of ordered products that make 20: 20 (1), 10 x 2 (2), 5 x 4 (2), 5 x 2 x 2 (3). It ignores the slot limit and the slot of 1.

## Fixed
1. Two lines became three (50 lines in all), captions, verify.py (enumerates the 8 ordered products) and brief updated; traps line numbers after :3 moved by one.

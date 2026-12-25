# Script review: 2026-12-24-four-divisors-total-96
Blind answer 3 (62, 69, 77) = correct_index 2. Variant 120 -> 2 (87, 95), brute force. All pairs, traps and both solutions check out.
1. MUST sol1-shape L5: "add one to each prime's power, then multiply" never says what the product is. Fix: say it counts the divisors.
2. MUST variant-answer L1/L3: the pair list has no reason to stop. Fix: "Stop at ten: eleven times eleven is too big."
3. NICE verify.py: the variant's stop and its answer line were not checked against the script. Fix: assert both.

## Fixed
1. L5 reworded in one line; brief sol1-shape updated.
2. L1 reworded (also says the cubes skip from 40 to 156); brief variant-answer updated.
3. Asserts added.

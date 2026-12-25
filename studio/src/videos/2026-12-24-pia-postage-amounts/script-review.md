# Script review: 2026-12-24-pia-postage-amounts

Blind answer 19 (E) = bank and script; variant recoded: 9.

1. NICE brief, Global rules: "Not before sol1-count L4: 20" clashes with the 20 in the table (sol1-fill L1). Fix: the count 20.
2. NICE verify.py: spoken trap sums and variant arithmetic were not tied to the script. Fix: assert them.

## Fixed
- 1: brief says the count 20.
- 2: asserts added.

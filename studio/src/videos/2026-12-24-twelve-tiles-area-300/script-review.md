# Script review: 2026-12-24-twelve-tiles-area-300
Blind answer 130 (E) and variant 66 agree with the bank and the script. No MUST.
1. NICE, sol2 L1: "thinner means a longer perimeter" is stated with nothing behind it, and the whole solution rests on it. Fix: add an example line (1 by 300 goes 602 around, 15 by 20 only 70). verify.py checks the rule for every factor pair.
2. NICE, verify.py: trap D's "only three" and the variant's splits were not tied to the spoken lines.

## Fixed
1. Example line added as sol2 L2; brief line numbers shifted.
2. Asserts added.

# Script review: 2026-12-24-square-corners-six-to-six

Blind answer C, 22: agrees with the bank and the script. Variant 88: agrees. No leak before a reveal; every trap recomputed.

1. **MUST** sol2 L6: "Ten hours with two" had no where-from. Fix: "The other ten hours have two each".
2. **NICE** sol1-laps L3: caption "12 minus one is 11" mixes digits and words. Fix: caption 12 − 1 = 11.
3. **NICE** verify.py: the two groups of hours should cover all twelve. Fix: assert added.

## Fixed
1. sol2 L6: "The other ten hours have two each".
2. sol1-laps L3: caption 12 − 1 = 11.
3. verify.py: assert added.

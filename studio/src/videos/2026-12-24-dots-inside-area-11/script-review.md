# Script review: dots-inside-area-11
Blind answer 12 (6 inside), variant 20: both agree with the bank and the script.
1. MUST, verify.py: the brute-force check `<= {12}` also passes when no shape is found. Fix: `== {12}`.
2. NICE, sol2 L1: "then the area" does not say how. Fix: name Pick's rule.

## Fixed
1. verify.py assert tightened (a real shape is found).
2. sol2 L1 reworded.

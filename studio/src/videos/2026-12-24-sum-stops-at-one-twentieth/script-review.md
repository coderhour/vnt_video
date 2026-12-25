# Script review: 2026-12-24-sum-stops-at-one-twentieth

Blind answer (own code) agrees with the bank, the script and the variant answer.

1. NICE sol2 L7: the reason is given for three fractions only, then the pattern jumps to ten. Do the same subtraction for ten: 1/10 − 1/20.
2. NICE verify.py: assert the ten-fraction subtraction.

## Fixed

1. sol2 L7 now does 1/10 − 1/20 = 10/200 = 1/20; brief sol2 L7 matches.
2. verify.py asserts it.

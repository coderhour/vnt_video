# Script review: 2026-12-24-tens-inside-3600

Blind answer 24 (C), variant 8: both agree with the script.

1. NICE sol2 L1: "exactly when k goes into 360" is a jump; say 3600 = 10 × 360 first.
2. NICE sol2 L6: the list says why it stops but not why numbers in between are missing; name 7 and 16 as non-divisors.

## Fixed
1. Line rewritten from 3600 = 10 × 360.
2. Line rewritten; verify.py asserts the pairs cover every divisor of 360; brief sol2 L6 updated.

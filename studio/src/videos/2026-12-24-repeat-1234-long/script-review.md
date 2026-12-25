# Script review: 2026-12-24-repeat-1234-long

1. MUST, traps L5: "That leaves minus one" skipped how -1,013 becomes -1. Fix: add 92 elevens, then one more eleven.

Blind solve: 1, choice B. Variant (coded from the spoken wording): 6.

## Fixed
1. Line, caption and brief changed (verify.py already asserts -1,013 + 92 × 11 = -1 and -1 + 11 = 10).

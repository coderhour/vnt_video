# Script review: 2026-12-24-smallest-sum-then-gap

Blind solve (own code) agrees with the bank, the script and the variant answer.

1. MUST variant-answer L3: jumps from 5 and 8 to 75 and 120 without saying "times fifteen". Fix: say it.
2. NICE brief recap pill "share nothing" is loose (every pair shares 1). Fix: "no shared factor above 1".

## Fixed

- 1: line and caption override changed; verify.py asserts the products.
- 2: pill text changed.

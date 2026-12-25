# Script review: 2026-12-24-first-thirty-equal-steps

Blind answer 900 (D), variant 375: both agree with the script and the bank.

1. NICE · traps L1-L2: "the first twenty numbers, twenty, times thirty" is a jumble without a picture, and "bigger than that" has no clear target. Fix: say the average is twenty, then compare with twenty.
2. NICE · recap L1: the rule needs blocks that follow each other, not just any blocks of the same length. Fix: say back-to-back.

## Fixed

1. Both lines reworded; verify.py checks their numbers.
2. "back-to-back blocks of the same length grow equally".

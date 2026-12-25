# Script review: 2026-12-24-dot-triangle-corner-x

Blind solve agrees with the bank and the script: 45, choice C; variant 90.

1. NICE sol2 L5: "the two shorter squares ... the longest": squares of lengths are smaller or bigger, not shorter. Fix: "smaller ... biggest one".
2. NICE verify.py: trap lines and the 10 + 10 = 20 line were not tied to the data. Fix: asserts added.

## Fixed

1. sol2 L5: "smaller ... biggest one".
2. verify.py: asserts added.

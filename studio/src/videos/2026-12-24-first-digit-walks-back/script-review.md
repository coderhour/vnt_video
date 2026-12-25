# Script review: 2026-12-24-first-digit-walks-back

Blind solve: 7 (C), agrees. Variant 6, agrees.

1. MUST sol2 L8: the second solution stopped at first digit 7 because "one more hop" fails, which says nothing about a first digit of 9 and does not use the columns. Rule out 8 and 9 with the same columns.

## Fixed

1. Line and caption now say that first digits 8 and 9 don't fit the columns; brief shows 803 + 135 = 938 and 914 + 135 = 1049; verify.py derives both.

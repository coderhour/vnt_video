# Script review: 2026-12-24-two-digit-double-tie

Blind solve agrees with the bank, the script and the variant.

1. NICE variant-answer L2: 6 and 15 come without saying they are the cases of one and two big digits. Fix: say it.
2. NICE brief.md: "never 10 before the reveal" clashes with the digit sum 10 in `asked` and the carry in sol1-digit. Fix: only 10 as the count.

## Fixed
1. Line, caption and a verify.py assert (9b − 3 for b = 0, 1, 2).
2. brief.md reworded.

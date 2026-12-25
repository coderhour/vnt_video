# Script review: 2026-12-24-nine-cards-by-three
Blind solve (own enumeration): 30 of 84 = 5/14 = choice B; variant 42 of 120 = 7/20. Both agree with the bank and the script.
1. MUST traps:5 caption "0 + 1 + 2 has 27!" reads as 27 factorial. Fix: caption ends "has 27." (spoken line unchanged).
2. NICE verify.py trap C compared a constant. Fix: count the good last cards.

No other issue: both solutions, all four trap stories, leaks, brief and meta checked.

## Fixed
1. captions override of traps:5 now ends "has 27."
2. assert changed.

# Script review: 2026-12-24-rising-odd-even-mix

Blind solve (own brute force) agrees with the bank, the script and the variant.

1. MUST traps:3 (choice A): done as spoken, taking the five all-odd numbers away twice gives 116, not 115; 2468 must go too. Say so.
2. NICE sol2:0: the cases 1, 2, 3 odd digits come with no reason why the list stops there. Say a mix has one, two or three odd digits.
3. NICE verify.py: assert the three odd-digit cases cover everything, and that each digit set gives one rising number.

## Fixed

- traps:3 now takes away 2468 once and the all-odd five twice (126 - 1 - 10 = 115), caption added.
- sol2:0 names the three cases; brief sol2:0 updated.
- verify.py asserts added.

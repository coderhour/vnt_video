# Script review: 2026-12-24-three-cards-bet-on-even
Blind answer 11/21 (E, 44 of 84), variant 19/35: both agree with the script and the bank (own code).
1. NICE verify.py: trap lines (44 against 40, four all-even sets, 36) not checked against the spoken text. Fix: asserts.
No MUST: the flip rule, both case counts (4 + 40, 30 + 10), all trap letters and the variant are right; no leak; nothing left over from the multiple-of-3 video.

## Fixed
1. Asserts added.

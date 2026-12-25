# Script review: 2026-12-24-ten-numbers-of-twos

Blind answer 2 (B) agrees; variant 6 recomputed. Digit sums, pairs, the nine leftovers and all traps checked by code.

1. MUST sol1-why L6: the rule is about ONE number, but it is used on a SUM with no reason given. Fix: say why the total keeps its remainder.

## Fixed
1. New line L7 says the swap only takes out nines, so the total's remainder stays the same; brief and verify.py follow.

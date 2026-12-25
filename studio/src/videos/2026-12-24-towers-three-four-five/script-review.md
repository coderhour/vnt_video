# Script review: 2026-12-24-towers-three-four-five

Blind answer 0 (A) agrees; variant 5 recomputed. Cycles, the divide-by-five check and all traps checked by code.

1. MUST recap L2: "Just ask: odd or even? a multiple of four?" is not a true rule: 3^5 and 3^7 have odd exponents and end in 3 and 7. Fix: find the exponent's spot in the pattern.
2. NICE sol2 L3: no reason for exactly one extra four. Fix: say the exponent is odd.
3. NICE sol2 L2: "ones multiply to one" sounds odd without a picture.

## Fixed
1. Reworded: find its spot in the pattern; brief follows.
2. Now two lines: an odd number of fours pairs into sixteens with one extra, then the leftover; brief and verify.py follow.
3. "so the whole tower leaves one".

# Script review: 2026-12-24-two-lines-two-spacings
Blind solve (own enumeration): 20 = choice D, agrees. Variant from its spoken wording: 21, agrees.

1. MUST, sol2 L2: "Only the two pairs in the middle work" means the middle column of the table; heard alone it is the two middle dots, which is false. Fix: name the pairs by their gap.
2. NICE, sol2 L4: "the first three pairs" also needs the table. Fix: "the three pairs of neighbors".
3. NICE, verify.py: trap E used a typed 3. Fix: count the neighbor pairs, and compute the area over a top neighbor base.

## Fixed
1. sol2 L2 now "Only the pairs two apart work."
2. sol2 L4 now "Only the three pairs of neighbors work."
3. verify.py derives trap E and the area of 2.

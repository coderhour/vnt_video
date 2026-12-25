# Script review: 2026-12-24-rectangle-under-slope
Blind answer 24 (C), variant 40: agree.

1. MUST, sol2 L5: proves only "at most half", never that half is reached, so solution 2 is incomplete. Fix: "and exactly half at the middle".
2. NICE, sol1-best L4: "four minus the bit squared" can be heard as (4 - bit) squared. Fix: "four, less the bit times itself".

## Fixed
1. sol2 L4 and L5 reworded; brief updated; verify.py asserts 24 is reached only at the middle.
2. sol1-best L4 and its caption key reworded.

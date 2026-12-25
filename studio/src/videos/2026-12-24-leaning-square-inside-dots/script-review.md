# Script review: 2026-12-24-leaning-square-inside-dots
Blind solve (own enumeration): 24 = choice E, agrees. Variant from its spoken wording: 33, agrees.

1. MUST, traps L4: "minus half of eight" with no word on what the eight is. Fix: say the area is four and there are eight edge dots, then do the sum.
2. NICE, variant-answer L2: "the cut misses all eight" is only claimed. Fix: give the drop of three over five per step.
3. NICE, verify.py: assert the cut's heights (9/4, 3/2, 3/4) that the brief draws.

## Fixed
1. traps L4 split into L4 and L5; brief updated.
2. variant-answer L2 split into L2 and L3; brief line numbers moved to match.
3. Heights asserted.
4. Dropped the "When would you pick this one?" line of sol2 to stay at 46 lines after the two splits.

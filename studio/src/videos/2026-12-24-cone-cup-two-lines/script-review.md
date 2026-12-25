# Script review: 2026-12-24-cone-cup-two-lines

Blind answer: 57 (C), agrees with the bank and the script. Recomputed variant: 35 mL. No wrong number, rule or trap found.

1. NICE variant-answer L3: caption mixes "One step" and "2 steps". Add an override.
2. NICE verify.py: the 1, 8, 27, 64 parts were typed as cubes. Check them by slicing.

## Fixed
1. caption override added.
2. slicing checks added for the cup and the variant.

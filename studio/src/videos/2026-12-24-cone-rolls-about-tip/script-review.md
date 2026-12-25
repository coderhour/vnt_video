# Script review: 2026-12-24-cone-rolls-about-tip

Blind answer: 4 (C), agrees with the bank and the script. Recomputed variant: 5. No wrong number, rule or trap found.

1. NICE verify.py: the spoken values in sol1-path L3-L4, sol2 L3-L4, traps L4, variant-answer L3 and L5 weren't tied to the captions, and trap E wasn't simulated. Add them.

## Fixed
1. asserts added; the 3D simulation with a path of radius 24 gives 8 turns.

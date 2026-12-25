# Script review: 2026-12-24-four-sided-in-fan
Blind solve (own brute force on the figure): 18 (C); variant 60. Agrees with the bank and the script.

1. MUST, sol2 L1: "holds only triangles, so skip it" does not say why pieces of the top strip cannot be part of a larger four-sided shape. Add a line.
2. NICE, verify.py: assert that no four-sided shape reaches the top corner.
3. NICE, brief Thumb: "Did You Get All?" reads oddly. Use "Did You Get Them All?".

## Fixed
1. Added sol2 L2 (pieces from below give bigger triangles or shapes with more than four sides); brief sol2 line numbers shifted.
2. Assert added, passes.
3. Hook changed.

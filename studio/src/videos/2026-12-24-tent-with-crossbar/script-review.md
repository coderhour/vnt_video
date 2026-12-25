# Script review: 2026-12-24-tent-with-crossbar
Blind solve (own brute force on the figure): 12 (D); variant 15. Agrees with the bank and the script.

1. MUST, sol2 L6: 20 - 8 = 12 needs the fact that every remaining trio does make a triangle; it was never said.
2. NICE, verify.py: compare the remaining trios one to one with the brute-forced triangles.

## Fixed
1. Added sol2 L6 "Every other trio works: ..."; brief sol2 line numbers shifted.
2. Assert added, passes.

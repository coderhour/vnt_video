# Script review: 2026-12-24-checker-blocks-3-by-3

Blind solve agrees with the bank, the script and the variant.

1. NICE, overlap L1: "the two checkerboards" has no reason why there are exactly two. Fix: the corner color sets the rest.
2. NICE, brief Global: samples P, Q, K1, K2 are said to be asserted in verify.py, but were not. Fix: add asserts.

## Fixed
1. overlap L1 and its caption reworded; brief updated.
2. verify.py asserts the four samples and that only two checkerboards exist.

# Script review: 2026-12-24-three-equal-from-a

Blind answer agrees with the bank and the script; variant recomputed from its spoken wording.

1. **MUST** traps L0: 55 was called "a step on the way", but neither solution ever uses 55. Fix: say that halving the top angle does not give C.
2. **NICE** verify.py: the four-corner sum and B + D = C of solution 2 were not computed. Fix: assert both for every position of C.

## Fixed
1. line rewritten; brief unchanged (it already says "half of the top angle").
2. asserts added.

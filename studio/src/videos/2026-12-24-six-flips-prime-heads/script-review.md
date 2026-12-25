# Script review: 2026-12-24-six-flips-prime-heads

Blind answer 41/64 = C; variant recomputed: 21/32. Every pile and trap checked; no spoken line changed.

1. NICE verify.py: the piles for four, zero and six heads and the trap line's piles were not asserted one by one. Fix: asserts added.

## Fixed

1. verify.py: applied as written above; lint OK, verify.py passes.

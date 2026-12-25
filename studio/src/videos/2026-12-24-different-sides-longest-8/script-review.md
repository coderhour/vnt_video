# Script review: 2026-12-24-different-sides-longest-8

Blind answer (own brute force) = script answer = `correct_index`; variant recomputed from its spoken wording: agrees.

1. **MUST** sol1-list L5: the list stops at middle side 4 without saying why 3, 2, 1 fail too. Fix: "Lower is even worse, so we stop.".
2. **NICE** verify.py: the stop rule and the variant rows were not derived. Fix: asserted for every lower middle side, and the spoken sum is matched.

## Fixed

1. sol1-list L5: done.
2. verify.py: done.

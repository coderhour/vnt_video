# Script review: 2026-12-24-street-routes-three-turns

Blind answer 12 (C): agrees with the bank, the script and verify.py. Variant recomputed: 30. Lines kept from the parent are all true for the 4 x 3 grid.

1. **NICE** variant L1: did not say that the right-or-up rule still holds. Fix: "Same rules, but six blocks wide and four tall."
2. **NICE** verify.py: no leak check; middle corner of the sample path not checked. Fix: add asserts.

## Fixed

- 1. variant L1: done.
- 2. verify.py: done.

Nothing open.

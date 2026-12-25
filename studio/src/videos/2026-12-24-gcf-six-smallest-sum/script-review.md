# Script review: 2026-12-24-gcf-six-smallest-sum

Blind answer agrees with the bank and the script; variant recomputed from its spoken wording.

1. **MUST** sol2 L6: 30 and 36 were accepted from the product and the gap alone, without checking that they fit the clues (in the variant the closest split 6 and 6 fails exactly there). Fix: add a line: their greatest common factor is six.
2. **MUST** sol1-sums L2: "No split shares a factor" is false as said: every pair shares the factor one. Fix: "bigger than one".
3. **NICE** sol1-split L2: "had a two" can be heard as a digit. Fix: "x and y were both even".
4. **NICE** sol1-sums L1: the list of splits did not say why it stops. Fix: "Then the pairs repeat."

## Fixed
1. line split in two, brief L6 and L7 updated, assert added.
2. done, caption override too.
3. done, brief updated.
4. done.

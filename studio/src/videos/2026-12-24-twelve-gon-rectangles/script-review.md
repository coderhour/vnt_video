# Script review: 2026-12-24-twelve-gon-rectangles

Blind solve (own code, before opening the files) agrees with the bank, the script and the variant.

1. **MUST** sol1-center L5: "any two long diagonals make a rectangle" was asserted without a reason, and the count rests on it. Fix: now says they are equal and cut each other in half, then the conclusion (new L6; brief updated, assert added).
2. **MUST** sol2 L1-L2: "short, long, short, long" is not true of the square (three and three). Fix: "the steps repeat, like one, five, one, five" and "two steps in a row make six".

## Fixed
1. sol1-center L5: now says they are equal and cut each other in half, then the conclusion (new L6; brief updated, assert added).
2. sol2 L1-L2: "the steps repeat, like one, five, one, five" and "two steps in a row make six".

lint.py OK, verify.py passes.

# Script review: 2026-12-24-king-crosses-board
Blind answer 63 (own code), agrees; variant 41 agrees.

1. MUST sol1-edges L3-4: "along the bottom row, the king can only keep going right" is false as heard (it may also go up from there). Fix: speak of REACHING those squares.
2. MUST sol2 L3 and L5: "over six" and "six orders" come with no reason. Fix: say where both come from; one more line.
3. NICE verify.py: the six orders, five spots and edge ones were not derived. Fix: assert them from the trip list.

## Fixed
1. Both lines reworded (and captions).
2. L3 reworded, L5 split in two; brief line numbers updated.
3. Asserts added; pass.

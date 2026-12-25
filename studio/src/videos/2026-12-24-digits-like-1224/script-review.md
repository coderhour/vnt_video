# Script review: 2026-12-24-digits-like-1224
Blind answer 495 = choice C = script. Variant from its spoken wording: 1287 = script. Every line checked; no leftovers from the parent.
1. MUST verify.py, table-four / traps / variant-answer: several spoken sums and trap products were only compared as typed constants. Fix: read them from the narration.
2. NICE table-trick:0 caption "Take 3 digits that start with 7" mixes a count with digit names. Fix: "three digits".
3. MUST verify.py dots:2 check never ran ("A and B or C" precedence), so 8 dividers / 9 boxes / 12 spots was not enforced. Fix: drop the "or".
## Fixed
1. Added `said(...)` asserts for table-four 2-5, question 1, asked 1, forced 1, traps 0-4, variant-answer 0 and 2.
2. Caption override added; spoken line unchanged.
3. Assert rewritten without the "or"; passes.

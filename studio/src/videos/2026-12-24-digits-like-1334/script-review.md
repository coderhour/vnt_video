# Script review: 2026-12-24-digits-like-1334
Blind answer 495 = choice C = script. Variant from its spoken wording: 70 = script. Every line checked; hook, title and variant differ from the parent and the 1224 sibling.
1. MUST verify.py, table-four / traps / variant-answer: spoken sums and trap numbers were only compared as typed constants. Fix: read them from the narration.
2. NICE table-four:3 caption "make 140. 35, 20" can be read as one decimal number. Fix: "Thirty-five, 20, 10, 4 and 1".
3. NICE table-trick:0 caption "Take 3 digits that start with 7". Fix: "three digits".
4. MUST verify.py dots:2 check never ran ("A and B or C" precedence), so 8 dividers / 9 boxes / 12 spots was not enforced. Fix: drop the "or".
## Fixed
1. Added `said(...)` asserts for table-four 2-5, question 2, asked 1, forced 1, traps 1-3, variant-answer 1-3.
2. Caption override added; spoken line unchanged.
3. Caption override added; spoken line unchanged.
4. Assert rewritten without the "or"; passes.

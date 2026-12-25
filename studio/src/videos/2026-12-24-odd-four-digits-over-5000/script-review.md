# Script review: 2026-12-24-odd-four-digits-over-5000
Blind answer 1232 = choice C = script. Variant from its spoken wording: 144 = script. Every line checked; both solutions complete.
1. MUST verify.py, cases / grid / traps / variant-answer: many spoken numbers were only compared as typed constants. Fix: read them from the narration.
2. NICE captions case-odd:1 and :2, traps:5, variant-answer:1, recap:0: counts such as "The middle 2" or "cross out 2. 18 pairs" look like digits of the number. Fix: write those counts as words.
## Fixed
1. Added `said(...)` asserts for asked, case-odd 0, case-even 0/2/3, grid 2-6, traps 0-7 (except 1), variant-answer 1-2.
2. Five caption overrides; spoken lines unchanged.

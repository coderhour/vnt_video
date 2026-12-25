# Script review: 2026-12-24-coin-around-8-by-5
Blind answer: D, 52 + 4π; variant 132 + 36π. Agrees with the bank and the script.

1. MUST sol2:3: "Length times width" is used on the curved parts with no reason. Fix: one line on why the bends even out.
2. NICE captions "52 + 4π!" and "132 + 36π!" read like a factorial. Fix: end them with a period (voice unchanged).
3. NICE 46 lines plus the new one: merge the two variant lines on the corner circle.
4. NICE verify.py had no check of the bend argument.

## Fixed
1. Added sol2:4 (outer half covers more, inner half less); brief updated.
2. Both captions end with a period.
3. Merged into variant-answer:2; brief line numbers updated.
4. Added the outer/inner half asserts.

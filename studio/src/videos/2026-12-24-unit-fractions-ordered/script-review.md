# Script review: 2026-12-24-unit-fractions-ordered
Blind solve (own code, before opening the script): 9 = C, variant 7, both agree. All spoken numbers, traps and the variant re-derived.

1. MUST variant-answer L4: "Check twelve and twenty-four" appears from nowhere right after the list of divisors. Fix: start from 4 × 16 and add eight to each.
2. NICE caption sol2-rect L8: "36. 9 numbers" reads as 36.9. Fix: word instead of digit.
3. NICE captions sol1-test L2-L7 ("x = 7: 7/42") read as a ratio. Fix: "If x = 7, then 7/42 …".

## Fixed
1. Line + caption changed, assert added to verify.py (brief already showed 4 and 16, "+ 8").
2. Caption override, spoken text unchanged.
3. Six caption overrides changed, spoken text unchanged.

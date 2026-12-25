# Script review: 2026-12-24-twelve-power-times-18

Blind solve (own code) agrees with the bank and the script; variant coded from its spoken wording also agrees.
Exponents, 216, the small cases, all seven values, the variant's eight values and all four trap stories checked.

1. **MUST** sol1-count:1 only shows that a cube needs multiples of three; Solution 1 then uses the other direction (multiples of three give a cube) without saying it.
2. **MUST** traps:1 "But n starts at one" does not explain why 3, 6, 9 fail (the multiples of three are all in the range).
3. **NICE** verify.py does not check the rule in both directions or trap B.

## Fixed
1. new line sol1-count:2 states it; brief line numbers shifted.
2. "But the yeses start at one."
3. asserts added.
- NICE: one caption was over 95 characters; the line is trimmed.

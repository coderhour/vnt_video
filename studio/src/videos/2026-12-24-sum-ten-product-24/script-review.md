# Script review: 2026-12-24-sum-ten-product-24

Blind answer 24 (D) agrees; variant 4 agrees (own enumeration). The product 24 in the prompt equals the answer: unavoidable, the brief keeps the two apart by colour.

1. **MUST** sol1-sets L6: 2, 2, 2 was stated with no reason why nothing else fits. Fix: L6 now says the others multiply to 8 and none is bigger than 3; verify.py asserts it.
2. **NICE** traps L3: "right when one digit is zero" is only true if the four digits are different. Fix: now "when one of four different digits is zero".

## Fixed
1. L6 now says the others multiply to 8 and none is bigger than 3; verify.py asserts it.
2. now "when one of four different digits is zero".

# Script review: 2026-12-24-octagon-right-triangles
Blind answer agrees with the bank, the script and the variant (own code).

1. MUST sol1-angle L6: "any triangle with a diameter side has a right angle" is false unless the third corner is on the circle (kept from the parent, which has the same slip). Fix: "any triangle on the circle with a diameter side".
2. NICE verify.py: the "add the opposite point" rule was not tested as spoken. Fix: assert it for every right triangle.

## Fixed
1. Done: "any triangle on the circle with a diameter side".
2. Done: assert it for every right triangle.
